package com.comanda.api.dto;

import com.comanda.api.model.Prato;
import com.comanda.api.model.StatusPrato;
import java.math.BigDecimal;

/** Prato como o cliente vê no cardápio público. */
public record PratoResponse(Long id, Long categoriaId, String categoriaNome, String nome, String descricao,
                            String fotoUrl, String sabores, BigDecimal precoVenda, Integer tempoPreparoMin,
                            StatusPrato status) {

    public static PratoResponse de(Prato p) {
        return new PratoResponse(p.getId(), p.getCategoria().getId(), p.getCategoria().getNome(), p.getNome(),
                p.getDescricao(), p.getFotoUrl(), p.getSabores(), p.getPrecoVenda(), p.getTempoPreparoMin(),
                p.getStatus());
    }
}
