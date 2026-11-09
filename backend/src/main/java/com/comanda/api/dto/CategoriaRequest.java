package com.comanda.api.dto;

import com.comanda.api.model.Status;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/** Criar/editar categoria (RF-009). */
public record CategoriaRequest(
        @NotBlank(message = "Informe o nome da categoria") @Size(max = 80) String nome,
        @Size(max = 255) String descricao,
        @PositiveOrZero(message = "A ordem não pode ser negativa") Integer ordem,
        Status status) {
}
