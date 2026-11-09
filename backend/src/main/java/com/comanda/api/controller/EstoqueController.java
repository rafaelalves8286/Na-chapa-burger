package com.comanda.api.controller;

import com.comanda.api.dto.EstoqueItemResponse;
import com.comanda.api.dto.MovimentacaoRequest;
import com.comanda.api.security.UsuarioLogado;
import com.comanda.api.service.EstoqueService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Consulta de estoque (bloco 6/8). Apenas ADMIN e GERENTE. */
@Tag(name = "Estoque (admin)")
@RestController
@RequestMapping("/api/admin/estoque")
@PreAuthorize("hasAnyRole('ADMIN','GERENTE')")
public class EstoqueController {

    private final EstoqueService service;

    public EstoqueController(EstoqueService service) {
        this.service = service;
    }

    @Operation(summary = "Saldo atual de todos os ingredientes")
    @GetMapping
    public List<EstoqueItemResponse> listar() {
        return service.listarSaldos();
    }

    @Operation(summary = "Lança uma movimentação manual (entrada de mercadoria ou baixa/ajuste)")
    @PostMapping("/{ingredienteId}/movimentacoes")
    public EstoqueItemResponse movimentar(@AuthenticationPrincipal UsuarioLogado usuario,
                                          @PathVariable Long ingredienteId,
                                          @Valid @RequestBody MovimentacaoRequest req) {
        return service.registrarMovimentacao(ingredienteId, req, usuario.id());
    }
}
