package com.comanda.api.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Painel financeiro do admin (RF-050+). Período = últimos `dias` dias. */
public record DashboardResponse(int dias, LocalDate desde, BigDecimal faturamento, long pedidos,
                                BigDecimal ticketMedio, BigDecimal cmv, BigDecimal lucroBruto,
                                BigDecimal margemPercent, List<VendaDiaResponse> vendasPorDia,
                                List<ItemVendidoResponse> topItens) {
}
