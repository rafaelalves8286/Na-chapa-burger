package com.comanda.api.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Tabela `prato`. A ficha técnica (1:1) entra no bloco 4. */
@Entity
@Table(name = "prato")
public class Prato {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "categoria_id", nullable = false)
    private Categoria categoria;

    @Column(nullable = false, length = 120)
    private String nome;

    @Column(length = 600)
    private String descricao;

    @Column(name = "foto_url", columnDefinition = "LONGTEXT")
    private String fotoUrl;

    /** Sabores opcionais, separados por vírgula (ex.: "Cola,Guaraná,Limão"). Null = sem escolha de sabor. */
    @Column(length = 255)
    private String sabores;

    @Column(name = "preco_venda", nullable = false, precision = 10, scale = 2)
    private BigDecimal precoVenda;

    @Column(name = "tempo_preparo_min", nullable = false)
    private Integer tempoPreparoMin = 15;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private StatusPrato status = StatusPrato.INATIVO;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void aoCriar() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public String getFotoUrl() { return fotoUrl; }
    public void setFotoUrl(String fotoUrl) { this.fotoUrl = fotoUrl; }
    public String getSabores() { return sabores; }
    public void setSabores(String sabores) { this.sabores = sabores; }
    public BigDecimal getPrecoVenda() { return precoVenda; }
    public void setPrecoVenda(BigDecimal precoVenda) { this.precoVenda = precoVenda; }
    public Integer getTempoPreparoMin() { return tempoPreparoMin; }
    public void setTempoPreparoMin(Integer tempoPreparoMin) { this.tempoPreparoMin = tempoPreparoMin; }
    public StatusPrato getStatus() { return status; }
    public void setStatus(StatusPrato status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
