
package com.senai.apiusuarios.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.senai.apiusuarios.service.AutomacaoService;

@RestController
@RequestMapping("/api/automacao")
public class AutomacaoController {

    private final AutomacaoService automacaoService;

    public AutomacaoController(AutomacaoService automacaoService) {
        this.automacaoService = automacaoService;
    }

    // ==========================================
    // INICIAR
    // ==========================================

    @PostMapping("/iniciar")
    public ResponseEntity<Map<String, Object>> iniciar() {

        boolean iniciou = automacaoService.iniciar();

        Map<String, Object> resposta = new HashMap<>();

        resposta.put("ativa", automacaoService.isAtiva());

        resposta.put(
                "mensagem",
                iniciou
                        ? "Automação iniciada com sucesso!"
                        : "A automação já está em execução."
        );

        return ResponseEntity.ok(resposta);
    }

    // ==========================================
    // PARAR
    // ==========================================

    @PostMapping("/parar")
    public ResponseEntity<Map<String, Object>> parar() {

        boolean parou = automacaoService.parar();

        Map<String, Object> resposta = new HashMap<>();

        resposta.put("ativa", automacaoService.isAtiva());

        resposta.put(
                "mensagem",
                parou
                        ? "Automação parada com sucesso!"
                        : "A automação já estava parada."
        );

        return ResponseEntity.ok(resposta);
    }

    // ==========================================
    // CONSULTAR STATUS
    // ==========================================

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> status() {

        Map<String, Object> resposta = new HashMap<>();

        resposta.put("ativa", automacaoService.isAtiva());

        resposta.put(
                "mensagem",
                automacaoService.isAtiva()
                        ? "Automação em execução."
                        : "Automação parada."
        );

        return ResponseEntity.ok(resposta);
    }
}
