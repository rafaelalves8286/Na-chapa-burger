package com.comanda.api.dto;

import com.comanda.api.model.PedidoCompraItem;
import java.math.BigDecimal;

public record CompraItemResponse(Long ingredienteId, String ingredienteNome, BigDecimal quantidade,
                                 BigDecimal precoUnitario, BigDecimal subtotal) {
    public static CompraItemResponse de(PedidoCompraItem i) {
        return new CompraItemResponse(i.getIngrediente().getId(), i.getIngrediente().getNome(),
                i.getQuantidade(), i.getPrecoUnitario(), i.getSubtotal());
    }
}
