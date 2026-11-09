package com.comanda.api;

import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.junit.jupiter.api.Test;

/** Teste leve (não sobe o Spring nem precisa de banco). Os testes de regra de negócio entram nos próximos blocos. */
class ComandaDigitalApplicationTests {

    @Test
    void classePrincipalExiste() {
        assertNotNull(ComandaDigitalApplication.class);
    }
}
