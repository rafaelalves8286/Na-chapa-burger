package com.comanda.api.dto;

import com.comanda.api.model.MotivoMovimentacao;
import com.comanda.api.model.TipoMovimentacao;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

/** Lançamento manual de estoque: ENTRADA (chegou mercadoria) ou SAIDA (perda/ajuste). */
public record MovimentacaoRequest(
        @NotNull(message = "Informe o tipo") TipoMovimentacao tipo,
        @NotNull(message = "Informe o motivo") MotivoMovimentacao motivo,
        @NotNull(message = "Informe a quantidade") @DecimalMin(value = "0.001", message = "Quantidade inválida")
        @Digits(integer = 9, fraction = 3) BigDecimal quantidade,
        @Digits(integer = 6, fraction = 4) BigDecimal custoUnitario) {
}
