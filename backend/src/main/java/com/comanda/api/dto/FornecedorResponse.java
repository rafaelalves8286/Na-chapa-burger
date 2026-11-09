package com.comanda.api.dto;

import com.comanda.api.model.Fornecedor;
import com.comanda.api.model.Status;

public record FornecedorResponse(Long id, String razaoSocial, String cnpj, String telefone, String email,
                                 String categoriasProdutos, Status status) {
    public static FornecedorResponse de(Fornecedor f) {
        return new FornecedorResponse(f.getId(), f.getRazaoSocial(), f.getCnpj(), f.getTelefone(), f.getEmail(),
                f.getCategoriasProdutos(), f.getStatus());
    }
}
