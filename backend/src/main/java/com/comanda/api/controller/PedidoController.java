package com.comanda.api.controller;

import com.comanda.api.dto.CriarPedidoRequest;
import com.comanda.api.dto.PageResponse;
import com.comanda.api.dto.PedidoResponse;
import com.comanda.api.dto.StatusPedidoResponse;
import com.comanda.api.security.UsuarioLogado;
import com.comanda.api.service.PedidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Pedidos do cliente logado (RF-006 a RF-008). Só o perfil CLIENTE acessa; cada um vê só os seus. */
@RestController
@RequestMapping("/api/pedidos")
@PreAuthorize("hasRole('CLIENTE')")
@Tag(name = "Pedidos do cliente", description = "Criar pedido, histórico e acompanhamento (perfil CLIENTE)")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cria um pedido a partir dos itens do carrinho")
    public PedidoResponse criar(@AuthenticationPrincipal UsuarioLogado usuario,
                                @Valid @RequestBody CriarPedidoRequest req) {
        return pedidoService.criar(usuario.id(), req);
    }

    @GetMapping("/meus")
    @Operation(summary = "Histórico de pedidos do cliente (paginado, mais recente primeiro)")
    public PageResponse<PedidoResponse> meus(@AuthenticationPrincipal UsuarioLogado usuario,
                                             @RequestParam(defaultValue = "0") int page,
                                             @RequestParam(defaultValue = "5") int size) {
        return pedidoService.meus(usuario.id(), page, size);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Detalhe de um pedido do cliente")
    public PedidoResponse buscar(@AuthenticationPrincipal UsuarioLogado usuario, @PathVariable Long id) {
        return pedidoService.buscar(usuario.id(), id);
    }

    @GetMapping("/{id}/status")
    @Operation(summary = "Status atual de um pedido do cliente")
    public StatusPedidoResponse status(@AuthenticationPrincipal UsuarioLogado usuario, @PathVariable Long id) {
        return pedidoService.status(usuario.id(), id);
    }
}
