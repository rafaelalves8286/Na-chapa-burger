package com.comanda.api.service;

import com.comanda.api.model.EstoqueMovimentacao;
import com.comanda.api.model.FichaTecnica;
import com.comanda.api.model.MotivoMovimentacao;
import com.comanda.api.model.Pedido;
import com.comanda.api.model.PedidoItem;
import com.comanda.api.model.TipoMovimentacao;
import com.comanda.api.dto.EstoqueItemResponse;
import com.comanda.api.dto.MovimentacaoRequest;
import com.comanda.api.exception.ApiException;
import com.comanda.api.model.Ingrediente;
import com.comanda.api.repository.EstoqueMovimentacaoRepository;
import com.comanda.api.repository.FichaTecnicaRepository;
import com.comanda.api.repository.IngredienteRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Integração pedido → estoque (bloco 6).
 * Ao CONFIRMAR o pedido, consome os ingredientes da ficha técnica (SAÍDA/VENDA).
 * Ao CANCELAR um pedido já confirmado, devolve tudo (ESTORNO).
 * Consumo por item = qtd_do_pedido × qtd_na_ficha × fator_correção / rendimento (mesma lógica do custo).
 */
@Service
public class EstoqueService {

    private final EstoqueMovimentacaoRepository movimentacoes;
    private final FichaTecnicaRepository fichas;
    private final IngredienteRepository ingredientes;

    public EstoqueService(EstoqueMovimentacaoRepository movimentacoes, FichaTecnicaRepository fichas,
                          IngredienteRepository ingredientes) {
        this.movimentacoes = movimentacoes;
        this.fichas = fichas;
        this.ingredientes = ingredientes;
    }

    /** Estoque atual de todos os ingredientes (saldo derivado dos movimentos) — base da tela de estoque. */
    @Transactional(readOnly = true)
    public List<EstoqueItemResponse> listarSaldos() {
        Map<Long, BigDecimal> mapa = new HashMap<>();
        for (Object[] linha : movimentacoes.saldos()) {
            Long ingId = ((Number) linha[0]).longValue();
            Number s = (Number) linha[1];
            BigDecimal saldo = (s instanceof BigDecimal b) ? b : new BigDecimal(s.toString());
            mapa.put(ingId, saldo);
        }
        return ingredientes.findAllByOrderByNomeAsc().stream()
                .map(i -> EstoqueItemResponse.de(i, mapa.getOrDefault(i.getId(), BigDecimal.ZERO)))
                .toList();
    }

    @Transactional(readOnly = true)
    public BigDecimal saldo(Long ingredienteId) {
        return movimentacoes.saldoDoIngrediente(ingredienteId);
    }

    /** Lançamento manual: ENTRADA (recebeu mercadoria) ou SAIDA (perda/ajuste). Não permite ESTORNO manual. */
    @Transactional
    public EstoqueItemResponse registrarMovimentacao(Long ingredienteId, MovimentacaoRequest req, Long usuarioId) {
        Ingrediente ing = ingredientes.findById(ingredienteId)
                .orElseThrow(() -> ApiException.naoEncontrado("Ingrediente não encontrado."));
        if (req.tipo() == TipoMovimentacao.ESTORNO) {
            throw ApiException.naoProcessavel("Estorno é automático (no cancelamento do pedido), não manual.");
        }
        if (req.tipo() == TipoMovimentacao.SAIDA) {
            BigDecimal saldo = movimentacoes.saldoDoIngrediente(ingredienteId);
            if (saldo.compareTo(req.quantidade()) < 0) {
                throw ApiException.naoProcessavel("Saldo insuficiente: há " + saldo.stripTrailingZeros().toPlainString()
                        + " e você tentou dar baixa de " + req.quantidade().stripTrailingZeros().toPlainString() + ".");
            }
        }
        EstoqueMovimentacao m = new EstoqueMovimentacao();
        m.setIngrediente(ing);
        m.setTipo(req.tipo());
        m.setMotivo(req.motivo());
        m.setQuantidade(req.quantidade());
        m.setCustoUnitario(req.custoUnitario() != null ? req.custoUnitario() : ing.getCustoUnitario());
        m.setUsuarioId(usuarioId);
        movimentacoes.save(m);
        return EstoqueItemResponse.de(ing, movimentacoes.saldoDoIngrediente(ingredienteId));
    }

    /** Dá baixa no estoque para um pedido confirmado. Idempotente: não repete se já houve baixa. */
    @Transactional
    public void baixarPorPedido(Pedido pedido, Long usuarioId) {
        if (movimentacoes.existsByPedidoIdAndTipo(pedido.getId(), TipoMovimentacao.SAIDA)) {
            return; // já foi baixado antes
        }
        for (PedidoItem item : pedido.getItens()) {
            FichaTecnica ficha = fichas.findByPratoId(item.getPrato().getId()).orElse(null);
            if (ficha == null || ficha.getItens().isEmpty()) {
                continue; // prato sem ficha não movimenta estoque
            }
            int rendimento = ficha.getRendimento() == null || ficha.getRendimento() < 1 ? 1 : ficha.getRendimento();
            BigDecimal qtdPedido = BigDecimal.valueOf(item.getQuantidade());
            ficha.getItens().forEach(fi -> {
                BigDecimal consumo = qtdPedido
                        .multiply(fi.getQuantidade())
                        .multiply(fi.getFatorCorrecao())
                        .divide(BigDecimal.valueOf(rendimento), 3, RoundingMode.HALF_UP);
                if (consumo.signum() <= 0) return;
                EstoqueMovimentacao m = new EstoqueMovimentacao();
                m.setIngrediente(fi.getIngrediente());
                m.setTipo(TipoMovimentacao.SAIDA);
                m.setMotivo(MotivoMovimentacao.VENDA);
                m.setQuantidade(consumo);
                m.setCustoUnitario(fi.getIngrediente().getCustoUnitario());
                m.setPedidoId(pedido.getId());
                m.setUsuarioId(usuarioId);
                movimentacoes.save(m);
            });
        }
    }

    /** Estorna o estoque de um pedido cancelado. Só age se houve baixa e ainda não houve estorno. */
    @Transactional
    public void estornarPorPedido(Pedido pedido, Long usuarioId) {
        List<EstoqueMovimentacao> saidas = movimentacoes.findByPedidoIdAndTipo(pedido.getId(), TipoMovimentacao.SAIDA);
        if (saidas.isEmpty() || movimentacoes.existsByPedidoIdAndTipo(pedido.getId(), TipoMovimentacao.ESTORNO)) {
            return;
        }
        for (EstoqueMovimentacao s : saidas) {
            EstoqueMovimentacao e = new EstoqueMovimentacao();
            e.setIngrediente(s.getIngrediente());
            e.setTipo(TipoMovimentacao.ESTORNO);
            e.setMotivo(MotivoMovimentacao.ESTORNO);
            e.setQuantidade(s.getQuantidade());
            e.setCustoUnitario(s.getCustoUnitario());
            e.setPedidoId(pedido.getId());
            e.setUsuarioId(usuarioId);
            movimentacoes.save(e);
        }
    }
}
