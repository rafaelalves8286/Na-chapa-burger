package com.comanda.api.repository;

import com.comanda.api.model.FichaTecnica;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FichaTecnicaRepository extends JpaRepository<FichaTecnica, Long> {

    @EntityGraph(attributePaths = {"itens", "itens.ingrediente", "prato"})
    Optional<FichaTecnica> findByPratoId(Long pratoId);

    boolean existsByPratoId(Long pratoId);
}
