package com.comanda.api.repository;

import com.comanda.api.model.Fornecedor;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FornecedorRepository extends JpaRepository<Fornecedor, Long> {
    List<Fornecedor> findAllByOrderByRazaoSocialAsc();
    boolean existsByCnpj(String cnpj);
}
