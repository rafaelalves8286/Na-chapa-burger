package com.comanda.api.service;

import com.comanda.api.dto.DashboardResponse;
import com.comanda.api.dto.ItemVendidoResponse;
import com.comanda.api.dto.VendaDiaResponse;
import com.comanda.api.repository.EstoqueMovimentacaoRepository;
import com.comanda.api.repository.PedidoItemRepository;
import com.comanda.api.repository.PedidoRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Painel financeiro do admin (bloco 9): faturamento, CMV, margem, vendas por dia e mais vendidos. */
@Service
public class DashboardService {

    private final PedidoRepository pedidos;
    private final PedidoItemRepository itens;
    private final EstoqueMovimentacaoRepository movimentacoes;

    public DashboardService(PedidoRepository pedidos, PedidoItemRepository itens,
                            EstoqueMovimentacaoRepository movimentacoes) {
        this.pedidos = pedidos;
        this.itens = itens;
        this.movimentacoes = movimentacoes;
    }

    @Transactional(readOnly = true)
    public DashboardResponse resumo(int dias) {
        int periodo = Math.min(Math.max(dias, 1), 365);
        LocalDate hoje = LocalDate.now();
        LocalDate dataInicio = hoje.minusDays(periodo - 1L);
        LocalDateTime desde = dataInicio.atStartOfDay();

        // --- Resumo: nº de pedidos + faturamento ---
        long qtdPedidos = 0;
        BigDecimal faturamento = BigDecimal.ZERO;
        List<Object[]> resumo = pedidos.resumoVendas(desde);
        if (!resumo.isEmpty() && resumo.get(0) != null) {
            Object[] r = resumo.get(0);
            qtdPedidos = numL(r[0]);
            faturamento = numBd(r[1]);
        }

        BigDecimal cmv = numBd(movimentacoes.cmv(desde));
        BigDecimal ticket = qtdPedidos > 0
                ? faturamento.divide(BigDecimal.valueOf(qtdPedidos), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal lucro = faturamento.subtract(cmv);
        BigDecimal margem = faturamento.signum() > 0
                ? lucro.multiply(BigDecimal.valueOf(100)).divide(faturamento, 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        // --- Vendas por dia (preenche os dias sem venda com zero) ---
        Map<LocalDate, VendaDiaResponse> porDia = new LinkedHashMap<>();
        for (LocalDate d = dataInicio; !d.isAfter(hoje); d = d.plusDays(1)) {
            porDia.put(d, new VendaDiaResponse(d, BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP), 0));
        }
        for (Object[] row : pedidos.vendasPorDia(desde)) {
            LocalDate dia = asDate(row[0]);
            if (dia != null && porDia.containsKey(dia)) {
                porDia.put(dia, new VendaDiaResponse(dia, numBd(row[1]).setScale(2, RoundingMode.HALF_UP), numL(row[2])));
            }
        }
        List<VendaDiaResponse> vendas = new ArrayList<>(porDia.values());

        // --- Top itens (até 8) ---
        List<ItemVendidoResponse> top = new ArrayList<>();
        for (Object[] row : itens.itensMaisVendidos(desde, PageRequest.of(0, 8))) {
            top.add(new ItemVendidoResponse(String.valueOf(row[0]), numL(row[1]),
                    numBd(row[2]).setScale(2, RoundingMode.HALF_UP)));
        }

        return new DashboardResponse(periodo, dataInicio,
                faturamento.setScale(2, RoundingMode.HALF_UP), qtdPedidos, ticket,
                cmv.setScale(2, RoundingMode.HALF_UP), lucro.setScale(2, RoundingMode.HALF_UP), margem,
                vendas, top);
    }

    // ---------- helpers de tipo (robustos ao que o Hibernate devolve) ----------
    private static long numL(Object o) {
        return o instanceof Number n ? n.longValue() : 0L;
    }

    private static BigDecimal numBd(Object o) {
        if (o == null) return BigDecimal.ZERO;
        if (o instanceof BigDecimal b) return b;
        if (o instanceof Number n) return new BigDecimal(n.toString());
        return BigDecimal.ZERO;
    }

    private static LocalDate asDate(Object o) {
        if (o instanceof LocalDate d) return d;
        if (o instanceof java.sql.Date d) return d.toLocalDate();
        if (o instanceof java.time.LocalDateTime dt) return dt.toLocalDate();
        if (o instanceof java.util.Date d) return d.toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDate();
        return null;
    }
}
