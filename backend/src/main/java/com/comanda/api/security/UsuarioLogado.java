package com.comanda.api.security;

import com.comanda.api.model.Perfil;

/** Quem está fazendo a requisição (vem do JWT). Use com @AuthenticationPrincipal nos controllers. */
public record UsuarioLogado(Long id, String email, Perfil perfil) {
}
