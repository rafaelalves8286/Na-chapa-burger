package com.comanda.api.controller;

import com.comanda.api.dto.DashboardResponse;
import com.comanda.api.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Painel financeiro (bloco 9). ADMIN e GERENTE. */
@Tag(name = "Dashboard (admin)")
@RestController
@RequestMapping("/api/admin/dashboard")
@PreAuthorize("hasAnyRole('ADMIN','GERENTE')")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @Operation(summary = "Resumo financeiro dos últimos N dias (padrão 30)")
    @GetMapping
    public DashboardResponse resumo(@RequestParam(defaultValue = "30") int dias) {
        return service.resumo(dias);
    }
}
