
package com.senai.apiusuarios.controller;

import com.senai.apiusuarios.model.Maquina;
import com.senai.apiusuarios.repository.MaquinaRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/maquinas")
@CrossOrigin(origins = "*")
public class MaquinasController {

    private final MaquinaRepository maquinaRepository;

    public MaquinasController(MaquinaRepository maquinaRepository) {
        this.maquinaRepository = maquinaRepository;
    }

    // LISTAR TODAS AS MAQUINAS
    @GetMapping
    public List<Maquina> listar() {
        return maquinaRepository.findAll();
    }

    // BUSCAR MAQUINA POR ID
    @GetMapping("/{id}")
    public ResponseEntity<Maquina> buscarPorId(
            @PathVariable Long id) {

        return maquinaRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // CADASTRAR MAQUINA
    @PostMapping
    public Maquina cadastrar(@RequestBody Maquina maquina) {
        maquina.setIdMaquina(null);
        return maquinaRepository.save(maquina);
    }

    // ATUALIZAR MAQUINA
    @PutMapping("/{id}")
    public ResponseEntity<Maquina> atualizar(
            @PathVariable Long id,
            @RequestBody Maquina dados) {

        return maquinaRepository.findById(id)
                .map(maquina -> {

                    maquina.setNomeMaquina(
                            dados.getNomeMaquina()
                    );

                    maquina.setStatus(
                            dados.getStatus()
                    );

                    Maquina atualizada =
                            maquinaRepository.save(maquina);

                    return ResponseEntity.ok(atualizada);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // EXCLUIR MAQUINA
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id) {

        if (!maquinaRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        maquinaRepository.deleteById(id);

        return ResponseEntity.noContent().build();
    }
}
