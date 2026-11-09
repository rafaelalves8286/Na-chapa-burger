package com.comanda.api.model;

/** Ciclo de vida do pedido (RF-016). */
public enum StatusPedido {
    RECEBIDO, CONFIRMADO, EM_PREPARO, PRONTO, SAIU_ENTREGA, FINALIZADO, CANCELADO;

    /** Próximo status no fluxo normal, ou null se já é um estado final. */
    public StatusPedido proximo() {
        return switch (this) {
            case RECEBIDO -> CONFIRMADO;
            case CONFIRMADO -> EM_PREPARO;
            case EM_PREPARO -> PRONTO;
            case PRONTO -> SAIU_ENTREGA;
            case SAIU_ENTREGA -> FINALIZADO;
            default -> null;
        };
    }

    public boolean encerrado() {
        return this == FINALIZADO || this == CANCELADO;
    }
}
