package com.comanda.api.dto;

import com.comanda.api.model.Categoria;
import com.comanda.api.model.Status;

public record CategoriaResponse(Long id, String nome, String descricao, Integer ordem, Status status) {

    public static CategoriaResponse de(Categoria c) {
        return new CategoriaResponse(c.getId(), c.getNome(), c.getDescricao(), c.getOrdem(), c.getStatus());
    }
}
