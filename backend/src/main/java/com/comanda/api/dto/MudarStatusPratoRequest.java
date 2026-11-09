package com.comanda.api.dto;

import com.comanda.api.model.StatusPrato;
import jakarta.validation.constraints.NotNull;

/** PATCH /api/admin/pratos/{id}/status */
public record MudarStatusPratoRequest(@NotNull(message = "Informe o status") StatusPrato status) {
}
