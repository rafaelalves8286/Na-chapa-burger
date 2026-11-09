package com.comanda.api.dto;

import com.comanda.api.model.Perfil;
import com.comanda.api.model.Status;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Criar/editar um usuário pelo admin (RF-041).
 * A senha é opcional na edição: se vier vazia, mantém a atual. Na criação é obrigatória (validado no service).
 */
public record UsuarioAdminRequest(
        @NotBlank(message = "Informe o nome") @Size(max = 120) String nome,
        @NotBlank(message = "Informe o e-mail") @Email(message = "E-mail inválido") @Size(max = 160) String email,
        @NotNull(message = "Escolha o perfil") Perfil perfil,
        @Size(min = 6, max = 72, message = "A senha deve ter de 6 a 72 caracteres") String senha,
        @Size(max = 20) String telefone,
        @Size(max = 300) String endereco,
        @NotNull Status status) {
}
