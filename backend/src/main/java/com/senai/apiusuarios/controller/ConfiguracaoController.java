
package com.senai.apiusuarios.controller;

import com.senai.apiusuarios.model.Configuracao;
import com.senai.apiusuarios.repository.ConfiguracaoRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/configuracoes")
@CrossOrigin(origins = "*")
public class ConfiguracaoController {

    private final ConfiguracaoRepository repository;

    public ConfiguracaoController(ConfiguracaoRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<Configuracao> buscar() {
        return repository.findAll()
                .stream()
                .findFirst()
                .map(ResponseEntity::ok)
                .orElseGet(() -> {
                    Configuracao config = criarPadrao();
                    return ResponseEntity.ok(repository.save(config));
                });
    }

    @PutMapping
    public ResponseEntity<Configuracao> salvar(
            @RequestBody Configuracao configuracao) {

        Configuracao existente = repository.findAll()
                .stream()
                .findFirst()
                .orElseGet(Configuracao::new);

        existente.setTempMaxima(configuracao.getTempMaxima());
        existente.setPressaoCritica(configuracao.getPressaoCritica());
        existente.setTempoCicloMeta(configuracao.getTempoCicloMeta());
        existente.setTravaObrigatoria(configuracao.getTravaObrigatoria());

        return ResponseEntity.ok(repository.save(existente));
    }

    private Configuracao criarPadrao() {
        Configuracao config = new Configuracao();
        config.setTempMaxima(new BigDecimal("175"));
        config.setPressaoCritica(new BigDecimal("17.2"));
        config.setTempoCicloMeta(new BigDecimal("13.0"));
        config.setTravaObrigatoria(true);
        return config;
    }
}
