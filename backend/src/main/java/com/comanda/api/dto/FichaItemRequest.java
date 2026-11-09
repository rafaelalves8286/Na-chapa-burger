package com.comanda.api.dto;

import com.comanda.api.model.UnidadeMedida;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

/** Um ingrediente da ficha técnica (RF-011). RN08: fator de correção não pode ser menor que 1.0. */
public record FichaItemRequest(
        @NotNull(message = "Informe o ingrediente") Long ingredienteId,
        @NotNull(message = "Informe a quantidade") @DecimalMin(value = "0.001", message = "Quantidade inválida")
        @Digits(integer = 9, fraction = 3) BigDecimal quantidade,
        @NotNull(message = "Informe a unidade") UnidadeMedida unidade,
        @NotNull(message = "Informe o fator de correção") @DecimalMin(value = "1.0", message = "O fator de correção não pode ser menor que 1,0")
        @Digits(integer = 3, fraction = 2) BigDecimal fatorCorrecao) {
}
