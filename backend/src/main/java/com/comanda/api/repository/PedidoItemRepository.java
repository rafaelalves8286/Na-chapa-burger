package com.comanda.api.repository;

import com.comanda.api.model.PedidoItem;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PedidoItemRepository extends JpaRepository<PedidoItem, Long> {

    /** Ranking de pratos mais vendidos no período: [nome, qtd, total]. */
    @Query("""
            select pi.prato.nome, sum(pi.quantidade), coalesce(sum(pi.precoUnitario * pi.quantidade), 0)
            from PedidoItem pi
            where pi.pedido.status <> com.comanda.api.model.StatusPedido.CANCELADO
              and pi.pedido.createdAt >= :desde
            group by pi.prato.id, pi.prato.nome
            order by sum(pi.quantidade) desc
            """)
    List<Object[]> itensMaisVendidos(@Param("desde") LocalDateTime desde, Pageable limite);
}
