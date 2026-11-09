package com.comanda.api.service;

import com.comanda.api.dto.PageResponse;
import com.comanda.api.dto.PedidoResponse;
import com.comanda.api.exception.ApiException;
import com.comanda.api.model.Pedido;
import com.comanda.api.model.StatusPedido;
import com.comanda.api.repository.PedidoRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Pedidos vistos pela cozinha/gerência (bloco 5 — RF-015, RF-016, RF-019, RF-020). */
@Service
public class PedidoAdminService {

    private static final int TAMANHO_MAXIMO = 200;

    private final PedidoRepository pedidos;
    private final EstoqueService estoque;

    public PedidoAdminService(PedidoRepository pedidos, EstoqueService estoque) {
        this.pedidos = pedidos;
        this.estoque = estoque;
    }

    /** Lista todos os pedidos (paginado), opcionalmente filtrando por status. Mais antigos primeiro (fila FIFO). */
    @Transactional(readOnly = true)
    public PageResponse<PedidoResponse> listar(StatusPedido status, int page, int size) {
        PageRequest pagina = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), TAMANHO_MAXIMO));
        var resultado = (status == null)
                ? pedidos.findAllByOrderByCreatedAtAsc(pagina)
                : pedidos.findByStatusOrderByCreatedAtAsc(status, pagina);
        return PageResponse.of(resultado.map(PedidoResponse::de));
    }

    /**
     * Avança o status do pedido seguindo o ciclo (RF-016): só é permitido ir para o PRÓXIMO status.
     * Ex.: RECEBIDO → CONFIRMADO → EM_PREPARO → PRONTO → SAIU_ENTREGA → FINALIZADO.
     */
    @Transactional
    public PedidoResponse mudarStatus(Long id, StatusPedido novo, Long usuarioId) {
        Pedido pedido = carregar(id);
        if (pedido.getStatus().encerrado()) {
            throw ApiException.naoProcessavel("Este pedido já foi encerrado e não pode mudar de status.");
        }
        StatusPedido esperado = pedido.getStatus().proximo();
        if (novo != esperado) {
            throw ApiException.naoProcessavel(
                    "Transição inválida: de " + pedido.getStatus() + " só é possível ir para " + esperado + ".");
        }
        pedido.setStatus(novo);
        Pedido salvo = pedidos.save(pedido);
        // Bloco 6: ao confirmar, dá baixa no estoque (consome os ingredientes da ficha).
        if (novo == StatusPedido.CONFIRMADO) {
            estoque.baixarPorPedido(salvo, usuarioId);
        }
        return PedidoResponse.de(salvo);
    }

    /** Cancela o pedido com um motivo (RF-016). Só admin/gerente — o controller já restringe. */
    @Transactional
    public PedidoResponse cancelar(Long id, String motivo, Long usuarioId) {
        Pedido pedido = carregar(id);
        if (pedido.getStatus().encerrado()) {
            throw ApiException.naoProcessavel("Este pedido já foi encerrado.");
        }
        pedido.setStatus(StatusPedido.CANCELADO);
        pedido.setMotivoCancelamento(motivo.trim());
        Pedido salvo = pedidos.save(pedido);
        // Bloco 6: devolve ao estoque o que já havia sido consumido (no-op se nada foi baixado).
        estoque.estornarPorPedido(salvo, usuarioId);
        return PedidoResponse.de(salvo);
    }

    private Pedido carregar(Long id) {
        return pedidos.findWithItensById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Pedido não encontrado."));
    }
}
