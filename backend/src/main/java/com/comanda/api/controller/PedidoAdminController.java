package com.comanda.api.controller;

import com.comanda.api.dto.CancelarPedidoRequest;
import com.comanda.api.dto.MudarStatusRequest;
import com.comanda.api.dto.PageResponse;
import com.comanda.api.dto.PedidoResponse;
import com.comanda.api.model.StatusPedido;
import com.comanda.api.security.UsuarioLogado;
import com.comanda.api.service.PedidoAdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Painel de pedidos (cozinha/gerência). Matriz do SRS (seção 7):
 * - listar e mudar status: ADMIN, GERENTE, COZINHEIRO
 * - cancelar: ADMIN, GERENTE
 */
@RestController
@RequestMapping("/api/admin/pedidos")
@Tag(name = "Painel de pedidos", description = "Cozinha e gerência: listar, avançar status e cancelar")
public class PedidoAdminController {

    private final PedidoAdminService service;

    public PedidoAdminController(PedidoAdminService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','GERENTE','COZINHEIRO')")
    @Operation(summary = "Lista pedidos (paginado), opcionalmente filtrando por status")
    public PageResponse<PedidoResponse> listar(@RequestParam(required = false) StatusPedido status,
                                               @RequestParam(defaultValue = "0") int page,
                                               @RequestParam(defaultValue = "100") int size) {
        return service.listar(status, page, size);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','GERENTE','COZINHEIRO')")
    @Operation(summary = "Avança o status do pedido (segue o ciclo)")
    public PedidoResponse mudarStatus(@AuthenticationPrincipal UsuarioLogado usuario, @PathVariable Long id,
                                      @Valid @RequestBody MudarStatusRequest req) {
        return service.mudarStatus(id, req.status(), usuario.id());
    }

    @PatchMapping("/{id}/cancelar")
    @PreAuthorize("hasAnyRole('ADMIN','GERENTE')")
    @Operation(summary = "Cancela o pedido com um motivo")
    public PedidoResponse cancelar(@AuthenticationPrincipal UsuarioLogado usuario, @PathVariable Long id,
                                   @Valid @RequestBody CancelarPedidoRequest req) {
        return service.cancelar(id, req.motivo(), usuario.id());
    }
}
