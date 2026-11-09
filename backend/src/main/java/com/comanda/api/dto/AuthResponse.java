package com.comanda.api.dto;

/** Resposta de login e cadastro: o JWT (com o perfil no payload) e os dados do usuário. */
public record AuthResponse(String token, UsuarioResponse usuario) {
}
