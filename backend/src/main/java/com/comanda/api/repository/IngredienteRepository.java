package com.comanda.api.repository;

import com.comanda.api.model.Ingrediente;
import com.comanda.api.model.Status;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IngredienteRepository extends JpaRepository<Ingrediente, Long> {

    List<Ingrediente> findByStatusOrderByNomeAsc(Status status);

    List<Ingrediente> findAllByOrderByNomeAsc();

    boolean existsBySkuIgnoreCase(String sku);
}
