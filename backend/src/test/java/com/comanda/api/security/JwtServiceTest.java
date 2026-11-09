package com.comanda.api.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.comanda.api.model.Perfil;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

class JwtServiceTest {

    private static final String SEGREDO = "segredo-de-teste-com-bem-mais-de-32-caracteres";

    @Test
    void geraEValidaTokenComPerfilNoPayload() {
        JwtService jwt = new JwtService(SEGREDO, 8);

        Claims claims = jwt.validar(jwt.gerar(7L, Perfil.GERENTE));

        assertEquals("7", claims.getSubject());
        assertEquals("GERENTE", claims.get("role", String.class));
    }

    @Test
    void rejeitaTokenAdulterado() {
        JwtService jwt = new JwtService(SEGREDO, 8);
        String token = jwt.gerar(1L, Perfil.CLIENTE);

        assertThrows(JwtException.class, () -> jwt.validar(token + "x"));
    }

    @Test
    void exigeSegredoComPeloMenos32Caracteres() {
        assertThrows(IllegalStateException.class, () -> new JwtService("curto", 8));
    }
}
