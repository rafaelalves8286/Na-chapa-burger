package com.comanda.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Salvar a ficha técnica de um prato (RF-011, RF-014). */
public record FichaRequest(
        @NotNull(message = "Informe o rendimento") @Min(value = 1, message = "Rendimento mínimo é 1 porção") Integer rendimento,
        @Size(max = 4000) String modoPreparo,
        @NotEmpty(message = "A ficha precisa de ao menos 1 ingrediente") @Valid List<FichaItemRequest> itens) {
}
