package com.comanda.api.dto;

import com.comanda.api.model.Status;
import com.comanda.api.model.UnidadeMedida;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/** Criar/editar um ingrediente (RF-027). */
public record IngredienteRequest(
        @NotBlank(message = "Informe o nome") @Size(max = 120) String nome,
        @NotBlank(message = "Informe o SKU/código") @Size(max = 40) String sku,
        @NotNull(message = "Informe a unidade") UnidadeMedida unidadePadrao,
        @NotNull(message = "Informe o estoque mínimo") @DecimalMin(value = "0.0", message = "Não pode ser negativo")
        @Digits(integer = 9, fraction = 3) BigDecimal estoqueMinimo,
        @NotNull(message = "Informe o custo unitário") @DecimalMin(value = "0.0", message = "Não pode ser negativo")
        @Digits(integer = 6, fraction = 4) BigDecimal custoUnitario,
        @NotNull Status status) {
}
