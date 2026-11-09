package com.comanda.api.service;

import com.comanda.api.dto.CompraItemRequest;
import com.comanda.api.dto.CompraRequest;
import com.comanda.api.dto.CompraResponse;
import com.comanda.api.exception.ApiException;
import com.comanda.api.model.EstoqueMovimentacao;
import com.comanda.api.model.Fornecedor;
import com.comanda.api.model.Ingrediente;
import com.comanda.api.model.MotivoMovimentacao;
import com.comanda.api.model.PedidoCompra;
import com.comanda.api.model.PedidoCompraItem;
import com.comanda.api.model.StatusCompra;
import com.comanda.api.model.TipoMovimentacao;
import com.comanda.api.repository.EstoqueMovimentacaoRepository;
import com.comanda.api.repository.FornecedorRepository;
import com.comanda.api.repository.IngredienteRepository;
import com.comanda.api.repository.PedidoCompraRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Compras a fornecedores (RF-022). Ao marcar como RECEBIDA, dá entrada no estoque
 * (ENTRADA/COMPRA, ligada ao pedido_compra) e atualiza o custo unitário do ingrediente.
 */
@Service
public class CompraService {

    private final PedidoCompraRepository compras;
    private final FornecedorRepository fornecedores;
    private final IngredienteRepository ingredientes;
    private final EstoqueMovimentacaoRepository movimentacoes;

    public CompraService(PedidoCompraRepository compras, FornecedorRepository fornecedores,
                         IngredienteRepository ingredientes, EstoqueMovimentacaoRepository movimentacoes) {
        this.compras = compras;
        this.fornecedores = fornecedores;
        this.ingredientes = ingredientes;
        this.movimentacoes = movimentacoes;
    }

    @Transactional(readOnly = true)
    public List<CompraResponse> listar() {
        return compras.findByOrderByCreatedAtDesc().stream().map(CompraResponse::de).toList();
    }

    @Transactional
    public CompraResponse criar(CompraRequest req, Long usuarioId) {
        Fornecedor fornecedor = fornecedores.findById(req.fornecedorId())
                .orElseThrow(() -> ApiException.naoProcessavel("Fornecedor não encontrado."));
        PedidoCompra compra = new PedidoCompra();
        compra.setFornecedor(fornecedor);
        compra.setStatus(StatusCompra.RASCUNHO);
        compra.setUsuarioId(usuarioId);

        BigDecimal total = BigDecimal.ZERO;
        for (CompraItemRequest it : req.itens()) {
            Ingrediente ing = ingredientes.findById(it.ingredienteId())
                    .orElseThrow(() -> ApiException.naoProcessavel("Ingrediente não encontrado (id " + it.ingredienteId() + ")."));
            BigDecimal subtotal = it.quantidade().multiply(it.precoUnitario()).setScale(2, RoundingMode.HALF_UP);
            PedidoCompraItem item = new PedidoCompraItem();
            item.setIngrediente(ing);
            item.setQuantidade(it.quantidade());
            item.setPrecoUnitario(it.precoUnitario());
            item.setSubtotal(subtotal);
            compra.adicionarItem(item);
            total = total.add(subtotal);
        }
        compra.setValorTotal(total.setScale(2, RoundingMode.HALF_UP));
        return CompraResponse.de(compras.save(compra));
    }

    /** Marca como RECEBIDA e dá entrada no estoque. Idempotente pelo status. */
    @Transactional
    public CompraResponse receber(Long id, Long usuarioId) {
        PedidoCompra compra = compras.findWithItensById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Compra não encontrada."));
        if (compra.getStatus() == StatusCompra.RECEBIDO) {
            throw ApiException.naoProcessavel("Esta compra já foi recebida.");
        }
        if (compra.getStatus() == StatusCompra.CANCELADO) {
            throw ApiException.naoProcessavel("Esta compra foi cancelada.");
        }
        for (PedidoCompraItem item : compra.getItens()) {
            EstoqueMovimentacao m = new EstoqueMovimentacao();
            m.setIngrediente(item.getIngrediente());
            m.setTipo(TipoMovimentacao.ENTRADA);
            m.setMotivo(MotivoMovimentacao.COMPRA);
            m.setQuantidade(item.getQuantidade());
            m.setCustoUnitario(item.getPrecoUnitario());
            m.setPedidoCompraId(compra.getId());
            m.setUsuarioId(usuarioId);
            movimentacoes.save(m);
            // mantém o custo do ingrediente igual ao da última compra
            Ingrediente ing = item.getIngrediente();
            ing.setCustoUnitario(item.getPrecoUnitario());
            ingredientes.save(ing);
        }
        compra.setStatus(StatusCompra.RECEBIDO);
        return CompraResponse.de(compras.save(compra));
    }

    @Transactional
    public CompraResponse cancelar(Long id) {
        PedidoCompra compra = compras.findWithItensById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Compra não encontrada."));
        if (compra.getStatus() == StatusCompra.RECEBIDO) {
            throw ApiException.naoProcessavel("Uma compra já recebida não pode ser cancelada (o estoque já entrou).");
        }
        compra.setStatus(StatusCompra.CANCELADO);
        return CompraResponse.de(compras.save(compra));
    }
}
