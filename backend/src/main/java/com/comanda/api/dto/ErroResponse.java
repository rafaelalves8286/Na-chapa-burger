package com.comanda.api.dto;

import java.time.Instant;

/** Formato padrão de erro da API (RNF06): o front lê `message`. */
public record ErroResponse(int status, String message, String timestamp) {

    public static ErroResponse of(int status, String message) {
        return new ErroResponse(status, message, Instant.now().toString());
    }
}
