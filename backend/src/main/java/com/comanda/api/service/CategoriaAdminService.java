package com.comanda.api.service;

import com.comanda.api.dto.CategoriaRequest;
import com.comanda.api.dto.CategoriaResponse;
import com.comanda.api.exception.ApiException;
import com.comanda.api.model.Categoria;
import com.comanda.api.model.Status;
import com.comanda.api.repository.CategoriaRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** CRUD de categorias (RF-009). Exclusão é lógica (RN06). */
@Service
public class CategoriaAdminService {

    private final CategoriaRepository categorias;

    public CategoriaAdminService(CategoriaRepository categorias) {
        this.categorias = categorias;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar() {
        return categorias.findAllByOrderByOrdemAscNomeAsc().stream().map(CategoriaResponse::de).toList();
    }

    @Transactional
    public CategoriaResponse criar(CategoriaRequest req) {
        Categoria c = new Categoria();
        aplicar(c, req);
        c.setStatus(req.status() != null ? req.status() : Status.ATIVO);
        return CategoriaResponse.de(categorias.save(c));
    }

    @Transactional
    public CategoriaResponse atualizar(Long id, CategoriaRequest req) {
        Categoria c = carregar(id);
        aplicar(c, req);
        if (req.status() != null) c.setStatus(req.status());
        return CategoriaResponse.de(categorias.save(c));
    }

    /** Desativa (soft delete, RN06). */
    @Transactional
    public void desativar(Long id) {
        Categoria c = carregar(id);
        c.setStatus(Status.INATIVO);
        categorias.save(c);
    }

    private void aplicar(Categoria c, CategoriaRequest req) {
        c.setNome(req.nome().trim());
        c.setDescricao(req.descricao() == null || req.descricao().isBlank() ? null : req.descricao().trim());
        c.setOrdem(req.ordem() != null ? req.ordem() : 0);
    }

    private Categoria carregar(Long id) {
        return categorias.findById(id).orElseThrow(() -> ApiException.naoEncontrado("Categoria não encontrada."));
    }
}
