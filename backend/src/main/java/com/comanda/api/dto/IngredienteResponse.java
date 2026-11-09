package com.comanda.api.dto;

import com.comanda.api.model.Ingrediente;
import com.comanda.api.model.Status;
import com.comanda.api.model.UnidadeMedida;
import java.math.BigDecimal;

public record IngredienteResponse(Long id, String nome, String sku, UnidadeMedida unidadePadrao,
                                  BigDecimal estoqueMinimo, BigDecimal custoUnitario, Status status) {

    public static IngredienteResponse de(Ingrediente i) {
        return new IngredienteResponse(i.getId(), i.getNome(), i.getSku(), i.getUnidadePadrao(),
                i.getEstoqueMinimo(), i.getCustoUnitario(), i.getStatus());
    }
}
