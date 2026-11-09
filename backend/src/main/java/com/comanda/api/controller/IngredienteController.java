package com.comanda.api.controller;

import com.comanda.api.dto.IngredienteRequest;
import com.comanda.api.dto.IngredienteResponse;
import com.comanda.api.dto.MudarStatusIngredienteRequest;
import com.comanda.api.model.Status;
import com.comanda.api.repository.IngredienteRepository;
import com.comanda.api.service.IngredienteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Ingredientes (RF-027). Lista de ativos para a ficha técnica + CRUD completo (gerência/admin).
 */
@RestController
@RequestMapping("/api/admin/ingredientes")
@PreAuthorize("hasAnyRole('ADMIN','GERENTE')")
@Tag(name = "Admin · Ingredientes", description = "CRUD de ingredientes e lista para a ficha técnica")
public class IngredienteController {

    private final IngredienteRepository ingredientes;
    private final IngredienteService service;

    public IngredienteController(IngredienteRepository ingredientes, IngredienteService service) {
        this.ingredientes = ingredientes;
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lista ingredientes ativos (para a ficha técnica)")
    public List<IngredienteResponse> listar() {
        return ingredientes.findByStatusOrderByNomeAsc(Status.ATIVO).stream().map(IngredienteResponse::de).toList();
    }

    @GetMapping("/todos")
    @Operation(summary = "Lista todos os ingredientes (inclui inativos)")
    public List<IngredienteResponse> listarTodos() {
        return service.listarTodos();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastra um ingrediente")
    public IngredienteResponse criar(@Valid @RequestBody IngredienteRequest req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Edita um ingrediente")
    public IngredienteResponse atualizar(@PathVariable Long id, @Valid @RequestBody IngredienteRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Ativa/inativa um ingrediente (soft delete, RN06)")
    public IngredienteResponse mudarStatus(@PathVariable Long id, @Valid @RequestBody MudarStatusIngredienteRequest req) {
        return service.mudarStatus(id, req.status());
    }
}
