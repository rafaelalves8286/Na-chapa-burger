package com.comanda.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Um item do carrinho enviado no POST /api/pedidos. O preço NÃO vem daqui (o back busca no banco). */
public record ItemPedidoRequest(
        @NotNull(message = "pratoId é obrigatório") Long pratoId,
        @NotNull(message = "quantidade é obrigatória") @Min(value = 1, message = "Quantidade mínima é 1")
        @Max(value = 50, message = "Quantidade máxima por item é 50") Integer quantidade,
        @Size(max = 200, message = "Observação muito longa") String observacoes) {
}
