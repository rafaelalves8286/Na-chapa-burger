package com.comanda.api.controller;

import com.comanda.api.dto.CategoriaRequest;
import com.comanda.api.dto.CategoriaResponse;
import com.comanda.api.service.CategoriaAdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/** CRUD de categorias (RF-009). Acesso: ADMIN e GERENTE. */
@RestController
@RequestMapping("/api/admin/categorias")
@PreAuthorize("hasAnyRole('ADMIN','GERENTE')")
@Tag(name = "Admin · Categorias", description = "Gerenciar categorias do cardápio")
public class CategoriaAdminController {

    private final CategoriaAdminService service;

    public CategoriaAdminController(CategoriaAdminService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lista todas as categorias (inclusive inativas)")
    public List<CategoriaResponse> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cria uma categoria")
    public CategoriaResponse criar(@Valid @RequestBody CategoriaRequest req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Edita uma categoria")
    public CategoriaResponse atualizar(@PathVariable Long id, @Valid @RequestBody CategoriaRequest req) {
        return service.atualizar(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Desativa uma categoria (exclusão lógica)")
    public void desativar(@PathVariable Long id) {
        service.desativar(id);
    }
}
