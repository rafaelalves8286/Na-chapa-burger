package com.comanda.api.repository;

import com.comanda.api.model.Prato;
import com.comanda.api.model.Status;
import com.comanda.api.model.StatusPrato;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PratoRepository extends JpaRepository<Prato, Long> {

    // ---------- Cardápio público (RN09: só ATIVOS de categorias ATIVAS) ----------
    @Query(value = "select p from Prato p join fetch p.categoria c "
            + "where p.status = :statusPrato and c.status = :statusCategoria order by c.ordem, p.id",
            countQuery = "select count(p) from Prato p join p.categoria c "
                    + "where p.status = :statusPrato and c.status = :statusCategoria")
    Page<Prato> cardapio(@Param("statusPrato") StatusPrato statusPrato,
                         @Param("statusCategoria") Status statusCategoria, Pageable pageable);

    @Query(value = "select p from Prato p join fetch p.categoria c "
            + "where p.status = :statusPrato and c.status = :statusCategoria and c.id = :categoriaId order by c.ordem, p.id",
            countQuery = "select count(p) from Prato p join p.categoria c "
                    + "where p.status = :statusPrato and c.status = :statusCategoria and c.id = :categoriaId")
    Page<Prato> cardapioPorCategoria(@Param("statusPrato") StatusPrato statusPrato,
                                     @Param("statusCategoria") Status statusCategoria,
                                     @Param("categoriaId") Long categoriaId, Pageable pageable);

    @Query("select p from Prato p join fetch p.categoria c "
            + "where p.id = :id and p.status = :statusPrato and c.status = :statusCategoria")
    Optional<Prato> buscarAtivo(@Param("id") Long id, @Param("statusPrato") StatusPrato statusPrato,
                                @Param("statusCategoria") Status statusCategoria);

    // ---------- Painel admin (todos os status) ----------
    @Query(value = "select p from Prato p join fetch p.categoria order by p.id",
            countQuery = "select count(p) from Prato p")
    Page<Prato> listarAdmin(Pageable pageable);

    @Query("select p from Prato p join fetch p.categoria where p.id = :id")
    Optional<Prato> buscarComCategoria(@Param("id") Long id);

    boolean existsByCategoriaId(Long categoriaId);
}
