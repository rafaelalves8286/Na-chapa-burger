package com.comanda.api.repository;

import com.comanda.api.model.PedidoCompra;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoCompraRepository extends JpaRepository<PedidoCompra, Long> {

    @EntityGraph(attributePaths = {"fornecedor", "itens", "itens.ingrediente"})
    List<PedidoCompra> findByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"fornecedor", "itens", "itens.ingrediente"})
    Optional<PedidoCompra> findWithItensById(Long id);
}
