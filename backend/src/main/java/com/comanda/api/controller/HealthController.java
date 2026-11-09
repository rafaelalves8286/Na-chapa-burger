package com.comanda.api.controller;

import io.swagger.v3.oas.annotations.Hidden;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Endpoint simples para conferir se o back está no ar (e para "acordar" o plano gratuito antes do vídeo). */
@RestController
@RequestMapping("/api/health")
@Hidden
public class HealthController {

    @GetMapping
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }
}
