package com.comanda.api.dto;

import java.math.BigDecimal;

/** Um prato no ranking de mais vendidos. */
public record ItemVendidoResponse(String prato, long quantidade, BigDecimal total) {
}
