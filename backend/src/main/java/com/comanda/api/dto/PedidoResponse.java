package com.comanda.api.dto;

import com.comanda.api.model.Pedido;
import com.comanda.api.model.StatusPedido;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record PedidoResponse(Long id, StatusPedido status, BigDecimal valorTotal, String enderecoEntrega,
                             String observacoes, String motivoCancelamento, String clienteNome,
                             LocalDateTime createdAt, LocalDateTime updatedAt, List<ItemPedidoResponse> itens) {

    public static PedidoResponse de(Pedido p) {
        return new PedidoResponse(p.getId(), p.getStatus(), p.getValorTotal(), p.getEnderecoEntrega(),
                p.getObservacoes(), p.getMotivoCancelamento(), p.getCliente().getNome(),
                p.getCreatedAt(), p.getUpdatedAt(),
                p.getItens().stream().map(ItemPedidoResponse::de).toList());
    }
}
