package com.comanda.api.controller;

import com.comanda.api.dto.CompraRequest;
import com.comanda.api.dto.CompraResponse;
import com.comanda.api.security.UsuarioLogado;
import com.comanda.api.service.CompraService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Compras a fornecedores (RF-022). ADMIN e GERENTE. */
@Tag(name = "Admin · Compras")
@RestController
@RequestMapping("/api/admin/compras")
@PreAuthorize("hasAnyRole('ADMIN','GERENTE')")
public class CompraController {

    private final CompraService service;

    public CompraController(CompraService service) {
        this.service = service;
    }

    @GetMapping
    public List<CompraResponse> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registra uma compra (rascunho)")
    public CompraResponse criar(@AuthenticationPrincipal UsuarioLogado usuario, @Valid @RequestBody CompraRequest req) {
        return service.criar(req, usuario.id());
    }

    @PatchMapping("/{id}/receber")
    @Operation(summary = "Marca a compra como recebida e dá entrada no estoque")
    public CompraResponse receber(@AuthenticationPrincipal UsuarioLogado usuario, @PathVariable Long id) {
        return service.receber(id, usuario.id());
    }

    @PatchMapping("/{id}/cancelar")
    @Operation(summary = "Cancela a compra (se ainda não recebida)")
    public CompraResponse cancelar(@PathVariable Long id) {
        return service.cancelar(id);
    }
}
