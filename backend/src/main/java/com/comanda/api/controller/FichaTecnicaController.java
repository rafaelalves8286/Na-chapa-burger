package com.comanda.api.controller;

import com.comanda.api.dto.CustoResponse;
import com.comanda.api.dto.FichaRequest;
import com.comanda.api.dto.FichaResponse;
import com.comanda.api.service.FichaTecnicaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Ficha técnica e custo de um prato (bloco 4). Apenas ADMIN e GERENTE. */
@Tag(name = "Ficha técnica (admin)")
@RestController
@RequestMapping("/api/admin/pratos/{pratoId}")
@PreAuthorize("hasAnyRole('ADMIN','GERENTE')")
public class FichaTecnicaController {

    private final FichaTecnicaService service;

    public FichaTecnicaController(FichaTecnicaService service) {
        this.service = service;
    }

    @Operation(summary = "Ficha técnica do prato (com custo calculado)")
    @GetMapping("/ficha")
    public FichaResponse buscar(@PathVariable Long pratoId) {
        return service.buscar(pratoId);
    }

    @Operation(summary = "Criar/atualizar a ficha técnica do prato")
    @PutMapping("/ficha")
    public FichaResponse salvar(@PathVariable Long pratoId, @Valid @RequestBody FichaRequest req) {
        return service.salvar(pratoId, req);
    }

    @Operation(summary = "Custo e food cost do prato (RF-012/RF-013)")
    @GetMapping("/custo")
    public CustoResponse custo(@PathVariable Long pratoId) {
        return service.calcular(pratoId);
    }
}
