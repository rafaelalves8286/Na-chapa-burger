package com.comanda.api.controller;

import com.comanda.api.dto.CategoriaResponse;
import com.comanda.api.dto.PageResponse;
import com.comanda.api.dto.PratoResponse;
import com.comanda.api.service.CardapioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cardapio")
@Tag(name = "Cardápio público", description = "Pratos ativos, sem necessidade de login")
@SecurityRequirements
public class CardapioController {

    private final CardapioService cardapioService;

    public CardapioController(CardapioService cardapioService) {
        this.cardapioService = cardapioService;
    }

    @GetMapping
    @Operation(summary = "Lista pratos ativos (paginado), com filtro opcional por categoria")
    public PageResponse<PratoResponse> listar(@RequestParam(required = false) Long categoriaId,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "50") int size) {
        return cardapioService.listar(categoriaId, page, size);
    }

    @GetMapping("/categorias")
    @Operation(summary = "Categorias ativas (para montar o filtro do cardápio)")
    public List<CategoriaResponse> categorias() {
        return cardapioService.categoriasAtivas();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Detalhe de um prato ativo")
    public PratoResponse buscar(@PathVariable Long id) {
        return cardapioService.buscar(id);
    }
}
