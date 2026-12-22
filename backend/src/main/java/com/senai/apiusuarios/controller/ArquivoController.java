
package com.senai.apiusuarios.controller;

import com.senai.apiusuarios.model.*;
import com.senai.apiusuarios.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.interceptor.TransactionAspectSupport;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.math.BigDecimal;

@RestController
@RequestMapping("/api/arquivos")
public class ArquivoController {

    @Autowired
    private ArquivoRepository repository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PneuRepository pneuRepository;

    @Autowired
    private CicloRepository cicloRepository;

    @Autowired
    private MedicaoRepository medicaoRepository;

    private boolean ehGerente(Long idUsuarioLogado) {
        if (idUsuarioLogado == null) {
            return false;
        }

        return usuarioRepository.findById(idUsuarioLogado)
                .map(u -> u.getCargo() != null &&
                        u.getCargo().equalsIgnoreCase(Cargo.GERENTE.name()))
                .orElse(false);
    }

    @GetMapping
    public List<Arquivo> listar() {
        return repository.findAll();
    }

    @PostMapping("/importar")
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<?> importarCsv(
            @RequestParam("file") MultipartFile file,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        if (!ehGerente(idUsuarioLogado)) {
            return ResponseEntity.status(403)
                    .body("Sem permissão! Apenas Gerentes podem importar arquivos CSV.");
        }

        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body("Selecione um arquivo CSV válido!");
        }

        try {
            Usuario usuario = usuarioRepository.findById(idUsuarioLogado)
                    .orElseThrow(() -> new RuntimeException("Usuário não encontrado."));

            // Salva o registro do arquivo.
            Arquivo arquivo = new Arquivo();
            arquivo.setNomeArquivo(file.getOriginalFilename());
            arquivo.setUsuario(usuario);
            arquivo = repository.save(arquivo);

            // Carrega os pneus existentes.
            Map<String, Pneu> mapaPneus = new HashMap<>();

            for (Pneu p : pneuRepository.findAll()) {
                mapaPneus.put(
                        p.getModeloPneu().trim().toLowerCase(),
                        p
                );
            }

            List<Ciclo> listaCiclos = new ArrayList<>();
            List<Medicao> listaMedicoes = new ArrayList<>();

            DateTimeFormatter formatter =
                    DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(
                            file.getInputStream(),
                            StandardCharsets.UTF_8))) {

                // Pula o cabeçalho.
                String linha = reader.readLine();

                while ((linha = reader.readLine()) != null) {

                    if (linha.isBlank()) {
                        continue;
                    }

                    String[] col = linha.split(",");

                    if (col.length < 13) {
                        throw new RuntimeException(
                                "Linha inválida no CSV: " + linha
                        );
                    }

                    String modeloBruto = col[2].trim();
                    String chavePneu = modeloBruto.toLowerCase();

                    // Busca ou cadastra o pneu.
                    Pneu pneu = mapaPneus.get(chavePneu);

                    if (pneu == null) {
                        pneu = new Pneu();
                        pneu.setModeloPneu(modeloBruto);
                        pneu.setQuantidade(1);

                        pneu = pneuRepository.save(pneu);
                        mapaPneus.put(chavePneu, pneu);

                    } else {
                        pneu.setQuantidade(
                                (pneu.getQuantidade() != null
                                        ? pneu.getQuantidade()
                                        : 0) + 1
                        );
                    }

                    // Cria o ciclo.
                    Ciclo ciclo = new Ciclo();

                    ciclo.setDataHora(
                            LocalDateTime.parse(col[1].trim(), formatter)
                    );

                    ciclo.setPneu(pneu);
                    ciclo.setArquivo(arquivo);
                    ciclo.setTurno(col[3].trim());

                    String status = col[4].trim();

                    ciclo.setStatusCiclo(
                            status.substring(0, 1).toUpperCase()
                                    + status.substring(1).toLowerCase()
                    );

                    ciclo.setTempoCicloMin(
                            new BigDecimal(col[7].trim())
                    );

                    ciclo.setCuraPct(
                            new BigDecimal(col[11].trim())
                    );

                    ciclo.setEficienciaPct(
                            new BigDecimal(col[12].trim())
                    );

                    // Cria a medição vinculada ao ciclo.
                    Medicao medicao = new Medicao();

                    medicao.setCiclo(ciclo);

                    medicao.setTemperaturaC(
                            new BigDecimal(col[5].trim())
                    );

                    medicao.setPressaoBar(
                            new BigDecimal(col[6].trim())
                    );

                    medicao.setTempoValvula(
                            new BigDecimal(col[8].trim())
                    );

                    medicao.setVibracaoMmS(
                            new BigDecimal(col[9].trim())
                    );

                    medicao.setConsumoKwh(
                            new BigDecimal(col[10].trim())
                    );

                    listaCiclos.add(ciclo);
                    listaMedicoes.add(medicao);
                }
            }

            // Salva os dados em lote.
            pneuRepository.saveAll(mapaPneus.values());
            cicloRepository.saveAll(listaCiclos);
            medicaoRepository.saveAll(listaMedicoes);

            return ResponseEntity.ok(
                    "Importação concluída com sucesso! "
                            + listaCiclos.size()
                            + " ciclos e medições importados."
            );

        } catch (Exception e) {

            // Garante que toda a transação seja desfeita.
            TransactionAspectSupport.currentTransactionStatus()
                    .setRollbackOnly();

            e.printStackTrace();

            return ResponseEntity.badRequest()
                    .body("Erro ao importar CSV: " + e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<?> criar(
            @RequestBody Arquivo arquivo,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        if (!ehGerente(idUsuarioLogado)) {
            return ResponseEntity.status(403)
                    .body("Sem permissão! Apenas Gerentes podem cadastrar arquivos.");
        }

        return ResponseEntity.ok(repository.save(arquivo));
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
            @RequestBody Arquivo arquivo,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        if (!ehGerente(idUsuarioLogado)) {
            return ResponseEntity.status(403)
                    .body("Sem permissão! Apenas Gerentes podem editar arquivos.");
        }

        // Verifica se o arquivo existe.
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        arquivo.setIdArquivo(id);

        return ResponseEntity.ok(repository.save(arquivo));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> excluir(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false)
            Long idUsuarioLogado) {

        if (!ehGerente(idUsuarioLogado)) {
            return ResponseEntity.status(403)
                    .body("Sem permissão! Apenas Gerentes podem excluir arquivos.");
        }

        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        // Primeiro exclui as medições.
        medicaoRepository.excluirPorArquivo(id);

        // Depois exclui os ciclos.
        cicloRepository.excluirPorArquivo(id);

        // Por último, exclui o arquivo.
        repository.deleteById(id);

        return ResponseEntity.ok("Arquivo excluído com sucesso!");
    }
}
