package com.comanda.api.repository;

import com.comanda.api.model.FichaTecnicaItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FichaTecnicaItemRepository extends JpaRepository<FichaTecnicaItem, Long> {

    /** Quantos ingredientes a ficha do prato tem (RN01: prato só ativa com >= 1). */
    long countByFichaTecnica_Prato_Id(Long pratoId);
}
