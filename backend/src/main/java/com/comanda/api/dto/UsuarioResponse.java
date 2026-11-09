package com.comanda.api.dto;

import com.comanda.api.model.Perfil;
import com.comanda.api.model.Status;
import com.comanda.api.model.Usuario;

/** Dados do usuário que saem da API. Repare: NÃO existe campo de senha (RNF01/RNF05). */
public record UsuarioResponse(Long id, String nome, String email, Perfil perfil, String telefone, String endereco,
                              Status status) {

    public static UsuarioResponse de(Usuario u) {
        return new UsuarioResponse(u.getId(), u.getNome(), u.getEmail(), u.getPerfil(), u.getTelefone(),
                u.getEndereco(), u.getStatus());
    }
}
