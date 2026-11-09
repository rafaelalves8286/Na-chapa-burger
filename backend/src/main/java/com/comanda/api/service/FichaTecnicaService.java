package com.comanda.api.service;

import com.comanda.api.dto.CustoResponse;
import com.comanda.api.dto.FichaItemRequest;
import com.comanda.api.dto.FichaItemResponse;
import com.comanda.api.dto.FichaRequest;
import com.comanda.api.dto.FichaResponse;
import com.comanda.api.exception.ApiException;
import com.comanda.api.model.FichaTecnica;
import com.comanda.api.model.FichaTecnicaItem;
import com.comanda.api.model.Ingrediente;
import com.comanda.api.model.Prato;
import com.comanda.api.model.Status;
import com.comanda.api.repository.FichaTecnicaRepository;
import com.comanda.api.repository.IngredienteRepository;
import com.comanda.api.repository.PratoRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Ficha técnica e cálculo de custo (bloco 4).
 * RF-012 custo = SUM(quantidade x fator_correcao x custo_unitario) / rendimento.
 * RF-013 food cost % = custo / preco_venda x 100 -> VERDE (<=30%), AMARELO (31-35%), VERMELHO (>35%).
 * RN02: acima de 35% gera alerta (não bloqueia). RN08: fator >= 1.0 (validado no DTO).
 */
@Service
public class FichaTecnicaService {

    private static final BigDecimal LIMITE_VERDE = new BigDecimal("30");
    private static final BigDecimal LIMITE_AMARELO = new BigDecimal("35");

    private final FichaTecnicaRepository fichaRepo;
    private final IngredienteRepository ingredienteRepo;
    private final PratoRepository pratoRepo;

    public FichaTecnicaService(FichaTecnicaRepository fichaRepo, IngredienteRepository ingredienteRepo,
                               PratoRepository pratoRepo) {
        this.fichaRepo = fichaRepo;
        this.ingredienteRepo = ingredienteRepo;
        this.pratoRepo = pratoRepo;
    }

    /** Devolve a ficha do prato; se ainda não existir, volta uma ficha vazia (para abrir o editor em branco). */
    @Transactional(readOnly = true)
    public FichaResponse buscar(Long pratoId) {
        Prato prato = pratoRepo.findById(pratoId)
                .orElseThrow(() -> ApiException.naoEncontrado("Prato não encontrado."));
        Optional<FichaTecnica> ficha = fichaRepo.findByPratoId(pratoId);
        return ficha.map(f -> montarResposta(prato, f)).orElseGet(() -> fichaVazia(prato));
    }

    /** Cria ou atualiza a ficha do prato (substitui os itens). */
    @Transactional
    public FichaResponse salvar(Long pratoId, FichaRequest req) {
        Prato prato = pratoRepo.findById(pratoId)
                .orElseThrow(() -> ApiException.naoEncontrado("Prato não encontrado."));

        FichaTecnica ficha = fichaRepo.findByPratoId(pratoId).orElseGet(() -> {
            FichaTecnica nova = new FichaTecnica();
            nova.setPrato(prato);
            return nova;
        });
        ficha.setRendimento(req.rendimento());
        ficha.setModoPreparo(req.modoPreparo() == null || req.modoPreparo().isBlank() ? null : req.modoPreparo().trim());
        ficha.limparItens();

        for (FichaItemRequest it : req.itens()) {
            Ingrediente ing = ingredienteRepo.findById(it.ingredienteId())
                    .orElseThrow(() -> ApiException.naoProcessavel("Ingrediente não encontrado (id " + it.ingredienteId() + ")."));
            if (ing.getStatus() != Status.ATIVO) {
                throw ApiException.naoProcessavel("O ingrediente \"" + ing.getNome() + "\" está inativo.");
            }
            FichaTecnicaItem item = new FichaTecnicaItem();
            item.setIngrediente(ing);
            item.setQuantidade(it.quantidade());
            item.setUnidade(it.unidade());
            item.setFatorCorrecao(it.fatorCorrecao());
            ficha.adicionarItem(item);
        }

        FichaTecnica salva = fichaRepo.save(ficha);
        return montarResposta(prato, salva);
    }

    /** Só o cálculo de custo/food cost (RF-012/RF-013). */
    @Transactional(readOnly = true)
    public CustoResponse calcular(Long pratoId) {
        Prato prato = pratoRepo.findById(pratoId)
                .orElseThrow(() -> ApiException.naoEncontrado("Prato não encontrado."));
        BigDecimal custo = fichaRepo.findByPratoId(pratoId)
                .map(this::custoDaFicha).orElse(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
        BigDecimal foodCost = foodCostPercent(custo, prato.getPrecoVenda());
        return new CustoResponse(prato.getId(), prato.getPrecoVenda(), custo, foodCost, cor(foodCost), alerta(foodCost));
    }

    // ---------- cálculo ----------

    /** custo = SUM(quantidade x fator x custo_unitario) / rendimento. */
    private BigDecimal custoDaFicha(FichaTecnica ficha) {
        BigDecimal soma = BigDecimal.ZERO;
        for (FichaTecnicaItem i : ficha.getItens()) {
            soma = soma.add(i.getQuantidade().multiply(i.getFatorCorrecao()).multiply(i.getIngrediente().getCustoUnitario()));
        }
        int rendimento = ficha.getRendimento() == null || ficha.getRendimento() < 1 ? 1 : ficha.getRendimento();
        return soma.divide(BigDecimal.valueOf(rendimento), 2, RoundingMode.HALF_UP);
    }

    private BigDecimal foodCostPercent(BigDecimal custo, BigDecimal precoVenda) {
        if (precoVenda == null || precoVenda.signum() <= 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return custo.multiply(new BigDecimal("100")).divide(precoVenda, 2, RoundingMode.HALF_UP);
    }

    private String cor(BigDecimal foodCost) {
        if (foodCost.compareTo(LIMITE_VERDE) <= 0) return "VERDE";
        if (foodCost.compareTo(LIMITE_AMARELO) <= 0) return "AMARELO";
        return "VERMELHO";
    }

    private boolean alerta(BigDecimal foodCost) {
        return foodCost.compareTo(LIMITE_AMARELO) > 0; // RN02: food cost > 35%
    }

    // ---------- montagem ----------

    private FichaResponse montarResposta(Prato prato, FichaTecnica ficha) {
        List<FichaItemResponse> itens = ficha.getItens().stream().map(FichaItemResponse::de).toList();
        BigDecimal custo = custoDaFicha(ficha);
        BigDecimal foodCost = foodCostPercent(custo, prato.getPrecoVenda());
        return new FichaResponse(prato.getId(), prato.getNome(), prato.getPrecoVenda(), ficha.getRendimento(),
                ficha.getModoPreparo(), itens, custo, foodCost, cor(foodCost), alerta(foodCost), !itens.isEmpty());
    }

    private FichaResponse fichaVazia(Prato prato) {
        BigDecimal zero = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        return new FichaResponse(prato.getId(), prato.getNome(), prato.getPrecoVenda(), 1, null, List.of(),
                zero, zero, "VERDE", false, false);
    }
}
