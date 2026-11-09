package com.comanda.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

/** POST /api/pedidos (RF-006). */
public record CriarPedidoRequest(
        @Size(min = 10, max = 300, message = "Informe o endereço de entrega (mín. 10 caracteres)") String enderecoEntrega,
        @Size(max = 300, message = "Observação muito longa") String observacoes,
        @NotEmpty(message = "O pedido precisa de ao menos um item") @Valid List<ItemPedidoRequest> itens) {
}
