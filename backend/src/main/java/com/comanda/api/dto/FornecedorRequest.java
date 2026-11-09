package com.comanda.api.dto;

import com.comanda.api.model.Status;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Criar/editar fornecedor (RF-020). */
public record FornecedorRequest(
        @NotBlank(message = "Informe a razão social") @Size(max = 160) String razaoSocial,
        @NotBlank(message = "Informe o CNPJ") @Size(max = 18) String cnpj,
        @Size(max = 20) String telefone,
        @Email(message = "E-mail inválido") @Size(max = 160) String email,
        @Size(max = 255) String categoriasProdutos,
        @NotNull Status status) {
}
