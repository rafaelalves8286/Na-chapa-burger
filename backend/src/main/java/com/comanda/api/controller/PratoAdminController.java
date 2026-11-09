package com.comanda.api.controller;

import com.comanda.api.dto.MudarStatusPratoRequest;
import com.comanda.api.dto.PageResponse;
import com.comanda.api.dto.PratoRequest;
import com.comanda.api.dto.PratoResponse;
import com.comanda.api.service.PratoAdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/** CRUD de pratos (RF-010). Acesso: ADMIN e GERENTE. */
@RestController
@RequestMapping("/api/admin/pratos")
@PreAuthorize("hasAnyRole('ADMIN','GERENTE')")
@Tag(name = "Admin · Pratos", description = "Gerenciar pratos do cardápio")
public class PratoAdminController {

    private final PratoAdminService service;

    public PratoAdminController(PratoAdminService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lista pratos (paginado, todos os status)")
    public PageResponse<PratoResponse> listar(@RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "50") int size) {
        return service.listar(page, size);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cria um prato (nasce INATIVO até ter ficha técnica)")
    public PratoResponse criar(@Valid @RequestBody PratoRequest req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Edita um prato")
    public PratoResponse atualizar(@PathVariable Long id, @Valid @RequestBody PratoRequest req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Ativa/pausa/inativa um prato (ativar exige ficha técnica — RN01)")
    public PratoResponse status(@PathVariable Long id, @Valid @RequestBody MudarStatusPratoRequest req) {
        return service.alterarStatus(id, req.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Desativa um prato (exclusão lógica)")
    public void desativar(@PathVariable Long id) {
        service.desativar(id);
    }
}
