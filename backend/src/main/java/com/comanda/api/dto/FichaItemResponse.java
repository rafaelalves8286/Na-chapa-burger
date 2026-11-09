package com.comanda.api.dto;

import com.comanda.api.model.FichaTecnicaItem;
import com.comanda.api.model.UnidadeMedida;
import java.math.BigDecimal;
import java.math.RoundingMode;

public record FichaItemResponse(Long ingredienteId, String ingredienteNome, BigDecimal quantidade,
                                UnidadeMedida unidade, BigDecimal fatorCorrecao, BigDecimal custoUnitario,
                                BigDecimal subtotal) {

    public static FichaItemResponse de(FichaTecnicaItem i) {
        BigDecimal custoUnit = i.getIngrediente().getCustoUnitario();
        // subtotal = quantidade x fator de correção x custo unitário
        BigDecimal subtotal = i.getQuantidade().multiply(i.getFatorCorrecao()).multiply(custoUnit)
                .setScale(2, RoundingMode.HALF_UP);
        return new FichaItemResponse(i.getIngrediente().getId(), i.getIngrediente().getNome(), i.getQuantidade(),
                i.getUnidade(), i.getFatorCorrecao(), custoUnit, subtotal);
    }
}
