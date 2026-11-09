package com.comanda.api.dto;

import java.math.BigDecimal;

/** Resultado do cálculo de custo (RF-012) e food cost (RF-013). */
public record CustoResponse(Long pratoId, BigDecimal precoVenda, BigDecimal custo, BigDecimal foodCostPercent,
                            String cor, boolean alerta) {
}
