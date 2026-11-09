package com.comanda.api.controller;

import com.comanda.api.dto.FornecedorRequest;
import com.comanda.api.dto.FornecedorResponse;
import com.comanda.api.dto.MudarStatusIngredienteRequest;
import com.comanda.api.service.FornecedorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/** Fornecedores (RF-020). ADMIN e GERENTE. */
@Tag(name = "Admin · Fornecedores")
@RestController
@RequestMapping("/api/admin/fornecedores")
@PreAuthorize("hasAnyRole('ADMIN','GERENTE')")
public class FornecedorController {

    private final FornecedorService service;

    public FornecedorController(FornecedorService service) {
        this.service = service;
    }

    @GetMapping
    public List<FornecedorResponse> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FornecedorResponse criar(@Valid @RequestBody FornecedorRequest req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    public FornecedorResponse atualizar(@PathVariable Long id, @Valid @RequestBody FornecedorRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Ativa/inativa um fornecedor")
    public FornecedorResponse mudarStatus(@PathVariable Long id, @Valid @RequestBody MudarStatusIngredienteRequest req) {
        return service.mudarStatus(id, req.status());
    }
}
