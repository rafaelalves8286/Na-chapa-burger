package com.comanda.api.repository;

import com.comanda.api.model.Categoria;
import com.comanda.api.model.Status;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    /** Cardápio público: só categorias ATIVAS. */
    List<Categoria> findByStatusOrderByOrdemAscNomeAsc(Status status);

    /** Painel admin: todas, inclusive inativas. */
    List<Categoria> findAllByOrderByOrdemAscNomeAsc();
}
