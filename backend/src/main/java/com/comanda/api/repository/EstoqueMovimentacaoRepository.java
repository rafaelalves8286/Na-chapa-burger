package com.comanda.api.repository;

import com.comanda.api.model.EstoqueMovimentacao;
import com.comanda.api.model.TipoMovimentacao;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EstoqueMovimentacaoRepository extends JpaRepository<EstoqueMovimentacao, Long> {

    boolean existsByPedidoIdAndTipo(Long pedidoId, TipoMovimentacao tipo);

    List<EstoqueMovimentacao> findByPedidoIdAndTipo(Long pedidoId, TipoMovimentacao tipo);

    List<EstoqueMovimentacao> findTop50ByIngredienteIdOrderByCreatedAtDesc(Long ingredienteId);

    /** Saldo de um ingrediente = soma(ENTRADA/ESTORNO) - soma(SAIDA). */
    @Query("""
            select coalesce(sum(case when m.tipo = com.comanda.api.model.TipoMovimentacao.SAIDA
                                     then -m.quantidade else m.quantidade end), 0)
            from EstoqueMovimentacao m where m.ingrediente.id = :ingredienteId
            """)
    java.math.BigDecimal saldoDoIngrediente(Long ingredienteId);

    /** Saldo de todos os ingredientes de uma vez (para a tela de estoque): [ingredienteId, saldo]. */
    @Query("""
            select m.ingrediente.id,
                   coalesce(sum(case when m.tipo = com.comanda.api.model.TipoMovimentacao.SAIDA
                                     then -m.quantidade else m.quantidade end), 0)
            from EstoqueMovimentacao m group by m.ingrediente.id
            """)
    List<Object[]> saldos();

    /** Custo da mercadoria vendida no período: soma das saídas por VENDA. */
    @Query("""
            select coalesce(sum(m.quantidade * m.custoUnitario), 0) from EstoqueMovimentacao m
            where m.tipo = com.comanda.api.model.TipoMovimentacao.SAIDA
              and m.motivo = com.comanda.api.model.MotivoMovimentacao.VENDA
              and m.createdAt >= :desde
            """)
    java.math.BigDecimal cmv(@Param("desde") LocalDateTime desde);
}
