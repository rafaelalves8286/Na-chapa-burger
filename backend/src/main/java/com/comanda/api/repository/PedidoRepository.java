package com.comanda.api.repository;

import com.comanda.api.model.Pedido;
import com.comanda.api.model.StatusPedido;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    // ----- Cliente -----
    @EntityGraph(attributePaths = {"cliente", "itens", "itens.prato"})
    Page<Pedido> findByClienteIdOrderByCreatedAtDesc(Long clienteId, Pageable pageable);

    @EntityGraph(attributePaths = {"cliente", "itens", "itens.prato"})
    Optional<Pedido> findByIdAndClienteId(Long id, Long clienteId);

    // ----- Painel (cozinha / gerência) -----
    @EntityGraph(attributePaths = {"cliente", "itens", "itens.prato"})
    Page<Pedido> findAllByOrderByCreatedAtAsc(Pageable pageable);

    @EntityGraph(attributePaths = {"cliente", "itens", "itens.prato"})
    Page<Pedido> findByStatusOrderByCreatedAtAsc(StatusPedido status, Pageable pageable);

    @EntityGraph(attributePaths = {"cliente", "itens", "itens.prato"})
    Optional<Pedido> findWithItensById(Long id);

    // ----- Dashboard (bloco 9) -----
    @Query("""
            select count(p), coalesce(sum(p.valorTotal), 0) from Pedido p
            where p.status <> com.comanda.api.model.StatusPedido.CANCELADO and p.createdAt >= :desde
            """)
    List<Object[]> resumoVendas(@Param("desde") LocalDateTime desde);

    @Query("""
            select cast(p.createdAt as date), coalesce(sum(p.valorTotal), 0), count(p) from Pedido p
            where p.status <> com.comanda.api.model.StatusPedido.CANCELADO and p.createdAt >= :desde
            group by cast(p.createdAt as date) order by cast(p.createdAt as date)
            """)
    List<Object[]> vendasPorDia(@Param("desde") LocalDateTime desde);
}
