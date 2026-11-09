package com.comanda.api.service;

import com.comanda.api.dto.IngredienteRequest;
import com.comanda.api.dto.IngredienteResponse;
import com.comanda.api.exception.ApiException;
import com.comanda.api.model.Ingrediente;
import com.comanda.api.model.Status;
import com.comanda.api.repository.IngredienteRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** CRUD de ingredientes (RF-027). SKU é único. */
@Service
public class IngredienteService {

    private final IngredienteRepository ingredientes;

    public IngredienteService(IngredienteRepository ingredientes) {
        this.ingredientes = ingredientes;
    }

    @Transactional(readOnly = true)
    public List<IngredienteResponse> listarTodos() {
        return ingredientes.findAllByOrderByNomeAsc().stream().map(IngredienteResponse::de).toList();
    }

    @Transactional
    public IngredienteResponse criar(IngredienteRequest req) {
        String sku = req.sku().trim();
        if (ingredientes.existsBySkuIgnoreCase(sku)) {
            throw ApiException.conflito("Já existe um ingrediente com o SKU \"" + sku + "\".");
        }
        Ingrediente i = new Ingrediente();
        aplicar(i, req, sku);
        return IngredienteResponse.de(ingredientes.save(i));
    }

    @Transactional
    public IngredienteResponse atualizar(Long id, IngredienteRequest req) {
        Ingrediente i = ingredientes.findById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Ingrediente não encontrado."));
        String sku = req.sku().trim();
        if (!i.getSku().equalsIgnoreCase(sku) && ingredientes.existsBySkuIgnoreCase(sku)) {
            throw ApiException.conflito("Já existe um ingrediente com o SKU \"" + sku + "\".");
        }
        aplicar(i, req, sku);
        return IngredienteResponse.de(ingredientes.save(i));
    }

    @Transactional
    public IngredienteResponse mudarStatus(Long id, Status status) {
        Ingrediente i = ingredientes.findById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Ingrediente não encontrado."));
        i.setStatus(status);
        return IngredienteResponse.de(ingredientes.save(i));
    }

    private void aplicar(Ingrediente i, IngredienteRequest req, String sku) {
        i.setNome(req.nome().trim());
        i.setSku(sku);
        i.setUnidadePadrao(req.unidadePadrao());
        i.setEstoqueMinimo(req.estoqueMinimo());
        i.setCustoUnitario(req.custoUnitario());
        i.setStatus(req.status());
    }
}
