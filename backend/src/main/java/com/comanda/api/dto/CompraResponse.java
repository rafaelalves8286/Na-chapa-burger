package com.comanda.api.dto;

import com.comanda.api.model.PedidoCompra;
import com.comanda.api.model.StatusCompra;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record CompraResponse(Long id, Long fornecedorId, String fornecedorNome, StatusCompra status,
                             BigDecimal valorTotal, LocalDateTime createdAt, List<CompraItemResponse> itens) {
    public static CompraResponse de(PedidoCompra c) {
        return new CompraResponse(c.getId(), c.getFornecedor().getId(), c.getFornecedor().getRazaoSocial(),
                c.getStatus(), c.getValorTotal(), c.getCreatedAt(),
                c.getItens().stream().map(CompraItemResponse::de).toList());
    }
}
