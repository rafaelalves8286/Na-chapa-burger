package com.comanda.api.model;

/** Ciclo de uma compra. Só RECEBIDO dá entrada no estoque. */
public enum StatusCompra {
    RASCUNHO, ENVIADO, RECEBIDO, CANCELADO
}
