package com.comanda.api.service;

import com.comanda.api.dto.PageResponse;
import com.comanda.api.dto.PratoRequest;
import com.comanda.api.dto.PratoResponse;
import com.comanda.api.exception.ApiException;
import com.comanda.api.model.Categoria;
import com.comanda.api.model.Prato;
import com.comanda.api.model.StatusPrato;
import com.comanda.api.repository.CategoriaRepository;
import com.comanda.api.repository.FichaTecnicaItemRepository;
import com.comanda.api.repository.PratoRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** CRUD de pratos (RF-010). RN01: um prato só pode ficar ATIVO se tiver ficha técnica com >= 1 ingrediente. */
@Service
public class PratoAdminService {

    private static final int TAMANHO_MAXIMO = 100;

    private final PratoRepository pratos;
    private final CategoriaRepository categorias;
    private final FichaTecnicaItemRepository fichaItens;

    public PratoAdminService(PratoRepository pratos, CategoriaRepository categorias,
                             FichaTecnicaItemRepository fichaItens) {
        this.pratos = pratos;
        this.categorias = categorias;
        this.fichaItens = fichaItens;
    }

    @Transactional(readOnly = true)
    public PageResponse<PratoResponse> listar(int page, int size) {
        PageRequest pagina = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), TAMANHO_MAXIMO));
        return PageResponse.of(pratos.listarAdmin(pagina).map(PratoResponse::de));
    }

    @Transactional
    public PratoResponse criar(PratoRequest req) {
        Prato p = new Prato();
        aplicar(p, req);
        // Prato nasce INATIVO: só pode ativar depois de ter ficha técnica (RN01).
        StatusPrato desejado = req.status() != null ? req.status() : StatusPrato.INATIVO;
        p.setStatus(StatusPrato.INATIVO);
        Prato salvo = pratos.save(p);
        if (desejado == StatusPrato.ATIVO) {
            return alterarStatus(salvo.getId(), StatusPrato.ATIVO);
        }
        return PratoResponse.de(salvo);
    }

    @Transactional
    public PratoResponse atualizar(Long id, PratoRequest req) {
        Prato p = carregar(id);
        aplicar(p, req);
        if (req.status() != null && req.status() != p.getStatus()) {
            aplicarStatus(p, req.status());
        }
        return PratoResponse.de(pratos.save(p));
    }

    /** Ativa/pausa/inativa um prato isoladamente (usado pela tela e pela ativação após criar a ficha). */
    @Transactional
    public PratoResponse alterarStatus(Long id, StatusPrato novo) {
        Prato p = carregar(id);
        aplicarStatus(p, novo);
        return PratoResponse.de(pratos.save(p));
    }

    @Transactional
    public void desativar(Long id) {
        Prato p = carregar(id);
        p.setStatus(StatusPrato.INATIVO);
        pratos.save(p);
    }

    private void aplicarStatus(Prato p, StatusPrato novo) {
        if (novo == StatusPrato.ATIVO && fichaItens.countByFichaTecnica_Prato_Id(p.getId()) < 1) {
            throw ApiException.naoProcessavel(
                    "Cadastre a ficha técnica (com pelo menos 1 ingrediente) antes de ativar este prato.");
        }
        p.setStatus(novo);
    }

    private void aplicar(Prato p, PratoRequest req) {
        Categoria categoria = categorias.findById(req.categoriaId())
                .orElseThrow(() -> ApiException.naoProcessavel("Categoria inválida."));
        p.setCategoria(categoria);
        p.setNome(req.nome().trim());
        p.setDescricao(vazioParaNulo(req.descricao()));
        p.setFotoUrl(vazioParaNulo(req.fotoUrl()));
        p.setSabores(vazioParaNulo(req.sabores()));
        p.setPrecoVenda(req.precoVenda());
        p.setTempoPreparoMin(req.tempoPreparoMin());
    }

    private String vazioParaNulo(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private Prato carregar(Long id) {
        return pratos.buscarComCategoria(id).orElseThrow(() -> ApiException.naoEncontrado("Prato não encontrado."));
    }
}
