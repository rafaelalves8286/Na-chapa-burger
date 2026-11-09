package com.comanda.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** PATCH /api/admin/pedidos/{id}/cancelar */
public record CancelarPedidoRequest(
        @NotBlank(message = "Informe o motivo do cancelamento") @Size(max = 300) String motivo) {
}
