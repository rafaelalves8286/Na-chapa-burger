package com.comanda.api.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Faturamento e nº de pedidos de um dia (para o gráfico). */
public record VendaDiaResponse(LocalDate data, BigDecimal total, long pedidos) {
}
