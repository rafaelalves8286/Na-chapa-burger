package com.comanda.api.dto;

import com.comanda.api.model.PedidoItem;
import java.math.BigDecimal;

public record ItemPedidoResponse(Long pratoId, String pratoNome, Integer quantidade, BigDecimal precoUnitario,
                                 String observacoes) {

    public static ItemPedidoResponse de(PedidoItem i) {
        return new ItemPedidoResponse(i.getPrato().getId(), i.getPrato().getNome(), i.getQuantidade(),
                i.getPrecoUnitario(), i.getObservacoes());
    }
}
