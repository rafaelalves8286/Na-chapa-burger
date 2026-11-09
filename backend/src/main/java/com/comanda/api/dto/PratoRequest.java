package com.comanda.api.dto;

import com.comanda.api.model.StatusPrato;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/** Criar/editar prato (RF-010). O status pode ser ATIVO só com ficha técnica (RN01, conferido no service). */
public record PratoRequest(
        @NotNull(message = "Informe a categoria") Long categoriaId,
        @NotBlank(message = "Informe o nome do prato") @Size(max = 120) String nome,
        @Size(max = 600) String descricao,
        @Size(max = 8000000, message = "Imagem muito grande") String fotoUrl,
        @Size(max = 255) String sabores,
        @NotNull(message = "Informe o preço de venda") @DecimalMin(value = "0.01", message = "Preço inválido")
        @Digits(integer = 8, fraction = 2) BigDecimal precoVenda,
        @NotNull(message = "Informe o tempo de preparo") @Min(value = 1, message = "Tempo mínimo é 1 minuto") Integer tempoPreparoMin,
        StatusPrato status) {
}
