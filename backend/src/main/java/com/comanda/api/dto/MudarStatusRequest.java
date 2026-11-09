package com.comanda.api.dto;

import com.comanda.api.model.StatusPedido;
import jakarta.validation.constraints.NotNull;

/** PATCH /api/admin/pedidos/{id}/status */
public record MudarStatusRequest(@NotNull(message = "Informe o novo status") StatusPedido status) {
}
