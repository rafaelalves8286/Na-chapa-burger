package com.comanda.api.dto;

import com.comanda.api.model.Pedido;
import com.comanda.api.model.StatusPedido;
import java.time.LocalDateTime;

/** GET /api/pedidos/{id}/status (RF-007). */
public record StatusPedidoResponse(Long id, StatusPedido status, LocalDateTime updatedAt) {

    public static StatusPedidoResponse de(Pedido p) {
        return new StatusPedidoResponse(p.getId(), p.getStatus(), p.getUpdatedAt());
    }
}
