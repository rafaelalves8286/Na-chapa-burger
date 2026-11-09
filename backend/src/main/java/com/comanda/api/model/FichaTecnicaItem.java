package com.comanda.api.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

/** Tabela `ficha_tecnica_item`: um ingrediente da ficha, com quantidade e fator de correção (RN08: fator >= 1.0). */
@Entity
@Table(name = "ficha_tecnica_item")
public class FichaTecnicaItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ficha_tecnica_id", nullable = false)
    private FichaTecnica fichaTecnica;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ingrediente_id", nullable = false)
    private Ingrediente ingrediente;

    @Column(nullable = false, precision = 12, scale = 3)
    private BigDecimal quantidade;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 5)
    private UnidadeMedida unidade;

    @Column(name = "fator_correcao", nullable = false, precision = 5, scale = 2)
    private BigDecimal fatorCorrecao = BigDecimal.ONE;

    public Long getId() { return id; }
    public FichaTecnica getFichaTecnica() { return fichaTecnica; }
    public void setFichaTecnica(FichaTecnica fichaTecnica) { this.fichaTecnica = fichaTecnica; }
    public Ingrediente getIngrediente() { return ingrediente; }
    public void setIngrediente(Ingrediente ingrediente) { this.ingrediente = ingrediente; }
    public BigDecimal getQuantidade() { return quantidade; }
    public void setQuantidade(BigDecimal quantidade) { this.quantidade = quantidade; }
    public UnidadeMedida getUnidade() { return unidade; }
    public void setUnidade(UnidadeMedida unidade) { this.unidade = unidade; }
    public BigDecimal getFatorCorrecao() { return fatorCorrecao; }
    public void setFatorCorrecao(BigDecimal fatorCorrecao) { this.fatorCorrecao = fatorCorrecao; }
}
