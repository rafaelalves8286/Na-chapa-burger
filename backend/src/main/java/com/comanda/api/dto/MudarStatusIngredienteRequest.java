package com.comanda.api.dto;

import com.comanda.api.model.Status;
import jakarta.validation.constraints.NotNull;

public record MudarStatusIngredienteRequest(@NotNull Status status) {
}
