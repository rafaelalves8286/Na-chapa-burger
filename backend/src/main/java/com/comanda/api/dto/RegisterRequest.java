package com.comanda.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Cadastro público de cliente (RF-004 / RF-039). */
public record RegisterRequest(
        @NotBlank(message = "Informe o nome") @Size(min = 3, max = 120, message = "O nome deve ter de 3 a 120 caracteres") String nome,
        @NotBlank(message = "Informe o e-mail") @Email(message = "E-mail inválido") @Size(max = 160) String email,
        @NotBlank(message = "Informe a senha") @Size(min = 6, max = 72, message = "A senha deve ter de 6 a 72 caracteres") String senha,
        @NotBlank(message = "Informe o telefone") @Pattern(regexp = "\\d{10,11}", message = "Telefone deve ter 10 ou 11 dígitos, só números") String telefone,
        @NotBlank(message = "Informe o endereço") @Size(min = 10, max = 300, message = "O endereço deve ter de 10 a 300 caracteres") String endereco) {
}
