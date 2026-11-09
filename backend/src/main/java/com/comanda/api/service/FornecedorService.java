package com.comanda.api.service;

import com.comanda.api.dto.FornecedorRequest;
import com.comanda.api.dto.FornecedorResponse;
import com.comanda.api.exception.ApiException;
import com.comanda.api.model.Fornecedor;
import com.comanda.api.model.Status;
import com.comanda.api.repository.FornecedorRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** CRUD de fornecedores (RF-020). CNPJ é único. Inativar = soft delete. */
@Service
public class FornecedorService {

    private final FornecedorRepository fornecedores;

    public FornecedorService(FornecedorRepository fornecedores) {
        this.fornecedores = fornecedores;
    }

    @Transactional(readOnly = true)
    public List<FornecedorResponse> listar() {
        return fornecedores.findAllByOrderByRazaoSocialAsc().stream().map(FornecedorResponse::de).toList();
    }

    @Transactional
    public FornecedorResponse criar(FornecedorRequest req) {
        String cnpj = req.cnpj().trim();
        if (fornecedores.existsByCnpj(cnpj)) {
            throw ApiException.conflito("Já existe um fornecedor com este CNPJ.");
        }
        Fornecedor f = new Fornecedor();
        f.setCnpj(cnpj);
        aplicar(f, req);
        return FornecedorResponse.de(fornecedores.save(f));
    }

    @Transactional
    public FornecedorResponse atualizar(Long id, FornecedorRequest req) {
        Fornecedor f = fornecedores.findById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Fornecedor não encontrado."));
        String cnpj = req.cnpj().trim();
        if (!f.getCnpj().equals(cnpj) && fornecedores.existsByCnpj(cnpj)) {
            throw ApiException.conflito("Já existe um fornecedor com este CNPJ.");
        }
        f.setCnpj(cnpj);
        aplicar(f, req);
        return FornecedorResponse.de(fornecedores.save(f));
    }

    @Transactional
    public FornecedorResponse mudarStatus(Long id, Status status) {
        Fornecedor f = fornecedores.findById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Fornecedor não encontrado."));
        f.setStatus(status);
        return FornecedorResponse.de(fornecedores.save(f));
    }

    private void aplicar(Fornecedor f, FornecedorRequest req) {
        f.setRazaoSocial(req.razaoSocial().trim());
        f.setTelefone(vazioNulo(req.telefone()));
        f.setEmail(vazioNulo(req.email()));
        f.setCategoriasProdutos(vazioNulo(req.categoriasProdutos()));
        f.setStatus(req.status());
    }

    private String vazioNulo(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
