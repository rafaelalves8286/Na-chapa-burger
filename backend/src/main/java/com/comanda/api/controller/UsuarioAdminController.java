package com.comanda.api.controller;

import com.comanda.api.dto.MudarStatusIngredienteRequest;
import com.comanda.api.dto.UsuarioAdminRequest;
import com.comanda.api.dto.UsuarioResponse;
import com.comanda.api.security.UsuarioLogado;
import com.comanda.api.service.UsuarioAdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Gestão de usuários/funcionários (RF-041). Exclusivo do ADMIN. */
@Tag(name = "Admin · Usuários")
@RestController
@RequestMapping("/api/admin/usuarios")
@PreAuthorize("hasRole('ADMIN')")
public class UsuarioAdminController {

    private final UsuarioAdminService service;

    public UsuarioAdminController(UsuarioAdminService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lista todos os usuários")
    public List<UsuarioResponse> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastra um usuário/funcionário")
    public UsuarioResponse criar(@Valid @RequestBody UsuarioAdminRequest req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Edita um usuário")
    public UsuarioResponse atualizar(@AuthenticationPrincipal UsuarioLogado logado, @PathVariable Long id,
                                     @Valid @RequestBody UsuarioAdminRequest req) {
        return service.atualizar(id, req, logado.id());
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Ativa/inativa um usuário (soft delete)")
    public UsuarioResponse mudarStatus(@AuthenticationPrincipal UsuarioLogado logado, @PathVariable Long id,
                                       @Valid @RequestBody MudarStatusIngredienteRequest req) {
        return service.mudarStatus(id, req.status(), logado.id());
    }
}
