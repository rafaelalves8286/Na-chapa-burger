package com.comanda.api.dto;

import java.math.BigDecimal;
import java.util.List;

/** Ficha técnica completa + custo calculado. `cor`: VERDE (<=30%), AMARELO (31-35%), VERMELHO (>35%). */
public record FichaResponse(Long pratoId, String pratoNome, BigDecimal precoVenda, Integer rendimento,
                            String modoPreparo, List<FichaItemResponse> itens, BigDecimal custo,
                            BigDecimal foodCostPercent, String cor, boolean alerta, boolean temFicha) {
}
