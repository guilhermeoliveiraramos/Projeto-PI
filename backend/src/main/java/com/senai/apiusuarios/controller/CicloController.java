
package com.senai.apiusuarios.controller;

import com.senai.apiusuarios.model.Cargo;
import com.senai.apiusuarios.model.Ciclo;
import com.senai.apiusuarios.repository.CicloRepository;
import com.senai.apiusuarios.repository.MedicaoRepository;
import com.senai.apiusuarios.repository.UsuarioRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ciclos")
public class CicloController {

    @Autowired
    private CicloRepository repository;

    @Autowired
    private MedicaoRepository medicaoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    private boolean podeEditar(Long idUsuarioLogado) {
        if (idUsuarioLogado == null) {
            return false;
        }

        return usuarioRepository.findById(idUsuarioLogado)
                .map(u -> u.getCargo() != null &&
                        (u.getCargo().equalsIgnoreCase(Cargo.GERENTE.name()) ||
                                u.getCargo().equalsIgnoreCase(Cargo.ENGENHEIRO.name())))
                .orElse(false);
    }

    private boolean podeExcluir(Long idUsuarioLogado) {
        return podeEditar(idUsuarioLogado);
    }

    @GetMapping
    public List<Ciclo> listar() {
        return repository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> criar(
            @RequestBody Ciclo ciclo,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        if (!podeEditar(idUsuarioLogado)) {
            return ResponseEntity.status(403)
                    .body("Sem permissão! Apenas Gerentes e Engenheiros podem cadastrar ciclos.");
        }

        return ResponseEntity.ok(repository.save(ciclo));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable Long id) {

        return repository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(
            @PathVariable Long id,
            @RequestBody Ciclo ciclo,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        if (!podeEditar(idUsuarioLogado)) {
            return ResponseEntity.status(403)
                    .body("Sem permissão! Apenas Gerentes e Engenheiros podem editar ciclos.");
        }

        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        ciclo.setIdCiclo(id);

        return ResponseEntity.ok(repository.save(ciclo));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> excluir(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        if (!podeExcluir(idUsuarioLogado)) {
            return ResponseEntity.status(403)
                    .body("Sem permissão! Apenas Gerentes e Engenheiros podem excluir ciclos.");
        }

        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        // Exclui primeiro as medições vinculadas.
        medicaoRepository.deleteByCicloIdCiclo(id);

        // Depois exclui o ciclo.
        repository.deleteById(id);

        return ResponseEntity.ok("Ciclo excluído com sucesso!");
    }
}
