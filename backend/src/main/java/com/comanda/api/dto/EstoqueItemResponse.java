package com.comanda.api.dto;

import com.comanda.api.model.Ingrediente;
import com.comanda.api.model.Status;
import com.comanda.api.model.UnidadeMedida;
import java.math.BigDecimal;

/** Linha da tela de estoque: ingrediente + saldo atual + se está abaixo do mínimo (RF-028/RN de estoque). */
public record EstoqueItemResponse(Long ingredienteId, String nome, String sku, UnidadeMedida unidade,
                                  BigDecimal saldo, BigDecimal estoqueMinimo, boolean abaixoMinimo,
                                  BigDecimal custoUnitario, Status status) {

    public static EstoqueItemResponse de(Ingrediente i, BigDecimal saldo) {
        BigDecimal s = saldo == null ? BigDecimal.ZERO : saldo;
        boolean abaixo = i.getStatus() == Status.ATIVO && s.compareTo(i.getEstoqueMinimo()) < 0;
        return new EstoqueItemResponse(i.getId(), i.getNome(), i.getSku(), i.getUnidadePadrao(),
                s, i.getEstoqueMinimo(), abaixo, i.getCustoUnitario(), i.getStatus());
    }
}
