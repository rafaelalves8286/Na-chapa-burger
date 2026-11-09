package com.comanda.api.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record CompraItemRequest(
        @NotNull(message = "Informe o ingrediente") Long ingredienteId,
        @NotNull(message = "Informe a quantidade") @DecimalMin(value = "0.001", message = "Quantidade inválida")
        @Digits(integer = 9, fraction = 3) BigDecimal quantidade,
        @NotNull(message = "Informe o preço unitário") @DecimalMin(value = "0.0", message = "Preço inválido")
        @Digits(integer = 6, fraction = 4) BigDecimal precoUnitario) {
}
