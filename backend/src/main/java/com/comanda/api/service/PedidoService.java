package com.comanda.api.service;

import com.comanda.api.dto.CriarPedidoRequest;
import com.comanda.api.dto.ItemPedidoRequest;
import com.comanda.api.dto.PageResponse;
import com.comanda.api.dto.PedidoResponse;
import com.comanda.api.dto.StatusPedidoResponse;
import com.comanda.api.exception.ApiException;
import com.comanda.api.model.Pedido;
import com.comanda.api.model.PedidoItem;
import com.comanda.api.model.Prato;
import com.comanda.api.model.StatusPedido;
import com.comanda.api.model.StatusPrato;
import com.comanda.api.model.Usuario;
import com.comanda.api.repository.PedidoRepository;
import com.comanda.api.repository.PratoRepository;
import com.comanda.api.repository.UsuarioRepository;
import java.math.BigDecimal;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Pedidos do cliente (RF-006 a RF-008). O cliente só enxerga os próprios pedidos. */
@Service
public class PedidoService {

    private static final int TAMANHO_MAXIMO = 50;

    private final PedidoRepository pedidos;
    private final PratoRepository pratos;
    private final UsuarioRepository usuarios;

    public PedidoService(PedidoRepository pedidos, PratoRepository pratos, UsuarioRepository usuarios) {
        this.pedidos = pedidos;
        this.pratos = pratos;
        this.usuarios = usuarios;
    }

    /**
     * Cria o pedido a partir dos itens do carrinho. Regras:
     * - o preço de cada item vem do banco (nunca do cliente), evitando fraude;
     * - só pratos ATIVOS podem ser pedidos (RN09);
     * - o total é a soma dos subtotais.
     * A baixa de estoque acontece depois, na confirmação pela cozinha (bloco 6), não aqui.
     */
    @Transactional
    public PedidoResponse criar(Long clienteId, CriarPedidoRequest req) {
        Usuario cliente = usuarios.findById(clienteId)
                .orElseThrow(() -> ApiException.naoAutorizado("Sessão inválida."));

        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setStatus(StatusPedido.RECEBIDO);
        pedido.setEnderecoEntrega(req.enderecoEntrega().trim());
        pedido.setObservacoes(req.observacoes() == null || req.observacoes().isBlank() ? null : req.observacoes().trim());

        BigDecimal total = BigDecimal.ZERO;
        for (ItemPedidoRequest linha : req.itens()) {
            Prato prato = pratos.findById(linha.pratoId())
                    .filter(p -> p.getStatus() == StatusPrato.ATIVO)
                    .orElseThrow(() -> ApiException.naoProcessavel(
                            "O prato de código " + linha.pratoId() + " não está disponível."));

            exigirSaborSeNecessario(prato, linha.observacoes());

            PedidoItem item = new PedidoItem();
            item.setPrato(prato);
            item.setQuantidade(linha.quantidade());
            item.setPrecoUnitario(prato.getPrecoVenda());
            item.setObservacoes(linha.observacoes() == null || linha.observacoes().isBlank()
                    ? null : linha.observacoes().trim());
            pedido.adicionarItem(item);

            total = total.add(prato.getPrecoVenda().multiply(BigDecimal.valueOf(linha.quantidade())));
        }

        pedido.setValorTotal(total);
        return PedidoResponse.de(pedidos.save(pedido));
    }

    /**
     * Se o prato tem sabores (ex.: refrigerante), o item precisa trazer o sabor escolhido na observação
     * (o front envia "Sabor: X"). Sem isso, 422 — não dá pra fechar pedido sem escolher o sabor.
     */
    private void exigirSaborSeNecessario(Prato prato, String observacoes) {
        if (prato.getSabores() == null || prato.getSabores().isBlank()) {
            return;
        }
        String obs = observacoes == null ? "" : observacoes.toLowerCase();
        boolean escolheu = java.util.Arrays.stream(prato.getSabores().split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .anyMatch(s -> obs.contains(s.toLowerCase()));
        if (!escolheu) {
            throw ApiException.naoProcessavel("Escolha o sabor de " + prato.getNome() + " antes de finalizar.");
        }
    }

    @Transactional(readOnly = true)
    public PageResponse<PedidoResponse> meus(Long clienteId, int page, int size) {
        PageRequest pagina = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), TAMANHO_MAXIMO));
        return PageResponse.of(pedidos.findByClienteIdOrderByCreatedAtDesc(clienteId, pagina).map(PedidoResponse::de));
    }

    @Transactional(readOnly = true)
    public PedidoResponse buscar(Long clienteId, Long id) {
        return pedidos.findByIdAndClienteId(id, clienteId)
                .map(PedidoResponse::de)
                .orElseThrow(() -> ApiException.naoEncontrado("Pedido não encontrado."));
    }

    @Transactional(readOnly = true)
    public StatusPedidoResponse status(Long clienteId, Long id) {
        return pedidos.findByIdAndClienteId(id, clienteId)
                .map(StatusPedidoResponse::de)
                .orElseThrow(() -> ApiException.naoEncontrado("Pedido não encontrado."));
    }
}
