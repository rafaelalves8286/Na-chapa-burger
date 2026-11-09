package com.comanda.api.service;

import com.comanda.api.dto.CategoriaResponse;
import com.comanda.api.dto.PageResponse;
import com.comanda.api.dto.PratoResponse;
import com.comanda.api.exception.ApiException;
import com.comanda.api.model.Status;
import com.comanda.api.model.StatusPrato;
import com.comanda.api.repository.CategoriaRepository;
import com.comanda.api.repository.PratoRepository;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Cardápio público (RF-001, RF-002). RN09: só pratos ATIVOS aparecem. */
@Service
public class CardapioService {

    private static final int TAMANHO_MAXIMO = 100;

    private final PratoRepository pratos;
    private final CategoriaRepository categorias;

    public CardapioService(PratoRepository pratos, CategoriaRepository categorias) {
        this.pratos = pratos;
        this.categorias = categorias;
    }

    @Transactional(readOnly = true)
    public PageResponse<PratoResponse> listar(Long categoriaId, int page, int size) {
        PageRequest pagina = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), TAMANHO_MAXIMO));
        var resultado = (categoriaId == null)
                ? pratos.cardapio(StatusPrato.ATIVO, Status.ATIVO, pagina)
                : pratos.cardapioPorCategoria(StatusPrato.ATIVO, Status.ATIVO, categoriaId, pagina);
        return PageResponse.of(resultado.map(PratoResponse::de));
    }

    @Transactional(readOnly = true)
    public PratoResponse buscar(Long id) {
        return pratos.buscarAtivo(id, StatusPrato.ATIVO, Status.ATIVO)
                .map(PratoResponse::de)
                .orElseThrow(() -> ApiException.naoEncontrado("Prato não encontrado."));
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> categoriasAtivas() {
        return categorias.findByStatusOrderByOrdemAscNomeAsc(Status.ATIVO).stream().map(CategoriaResponse::de).toList();
    }
}
