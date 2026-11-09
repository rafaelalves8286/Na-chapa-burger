package com.comanda.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

/** Registrar uma compra (RF-022). */
public record CompraRequest(
        @NotNull(message = "Escolha o fornecedor") Long fornecedorId,
        @NotEmpty(message = "Adicione ao menos 1 item") @Valid List<CompraItemRequest> itens) {
}
