
package com.senai.apiusuarios.controller;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.time.LocalDateTime;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.senai.apiusuarios.model.Ciclo;
import com.senai.apiusuarios.model.Medicao;
import com.senai.apiusuarios.repository.ArquivoRepository;
import com.senai.apiusuarios.repository.CicloRepository;
import com.senai.apiusuarios.repository.MedicaoRepository;
import com.senai.apiusuarios.repository.PneuRepository;
import com.senai.apiusuarios.repository.UsuarioRepository;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private CicloRepository cicloRepository;

    @Autowired
    private MedicaoRepository medicaoRepository;

    @Autowired
    private PneuRepository pneuRepository;

    @Autowired
    private ArquivoRepository arquivoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @GetMapping("/resumo")
    public Map<String, Object> getResumo(
            @RequestParam(defaultValue = "TODOS") String arquivoId,
            @RequestParam(defaultValue = "TODOS") String turno) {

        // Busca todos os ciclos cadastrados.
        List<Ciclo> todosCiclos = cicloRepository.findAll();

        // Aplica os filtros de arquivo e turno.
        List<Ciclo> ciclosFiltrados = todosCiclos.stream()
                .filter(c -> {
                    boolean passaArquivo = arquivoId.equals("TODOS")
                            || (c.getArquivo() != null
                            && String.valueOf(c.getArquivo().getIdArquivo())
                            .equals(arquivoId));

                    boolean passaTurno = turno.equals("TODOS")
                            || (c.getTurno() != null
                            && c.getTurno().equalsIgnoreCase(turno));

                    return passaArquivo && passaTurno;
                })
                .sorted(
                        Comparator.comparing(
                                Ciclo::getDataHora,
                                Comparator.nullsFirst(
                                        Comparator.<LocalDateTime>naturalOrder()
                                )
                        )
                )
                .collect(Collectors.toList());

        // Identifica os ciclos filtrados.
        Set<Long> idsCiclos = ciclosFiltrados.stream()
                .map(Ciclo::getIdCiclo)
                .collect(Collectors.toSet());

        // Busca as medições relacionadas aos ciclos filtrados.
        List<Medicao> medicoesFiltradas = medicaoRepository.findAll()
                .stream()
                .filter(m -> m.getCiclo() != null
                        && idsCiclos.contains(m.getCiclo().getIdCiclo()))
                .sorted(
                        Comparator.comparing(
                                (Medicao m) -> m.getCiclo().getDataHora(),
                                Comparator.nullsFirst(
                                        Comparator.<LocalDateTime>naturalOrder()
                                )
                        )
                )
                .collect(Collectors.toList());


        // Indicadores calculados com TODOS os registros filtrados.
        double mediaEficiencia = ciclosFiltrados.stream()
                .mapToDouble(c -> c.getEficienciaPct() != null
                        ? c.getEficienciaPct().doubleValue() : 0.0)
                .average()
                .orElse(0.0);

        double mediaTemperatura = medicoesFiltradas.stream()
                .mapToDouble(m -> m.getTemperaturaC() != null
                        ? m.getTemperaturaC().doubleValue() : 0.0)
                .average()
                .orElse(0.0);

        double totalConsumoKwh = medicoesFiltradas.stream()
                .mapToDouble(m -> m.getConsumoKwh() != null
                        ? m.getConsumoKwh().doubleValue() : 0.0)
                .sum();

        int totalEstoquePneus = pneuRepository.findAll()
                .stream()
                .mapToInt(p -> p.getQuantidade() != null
                        ? p.getQuantidade() : 0)
                .sum();

        // Quantidade de ciclos por status.
        Map<String, Long> ciclosPorStatus = ciclosFiltrados.stream()
                .collect(Collectors.groupingBy(
                        c -> c.getStatusCiclo() != null
                                ? c.getStatusCiclo() : "Não informado",
                        Collectors.counting()
                ));

        // Quantidade de ciclos por modelo de pneu.
        Map<String, Long> ciclosPorModelo = ciclosFiltrados.stream()
                .collect(Collectors.groupingBy(
                        c -> c.getPneu() != null
                                && c.getPneu().getModeloPneu() != null
                                ? c.getPneu().getModeloPneu()
                                : "Não informado",
                        Collectors.counting()
                ));

        // Mantém somente os 50 registros mais recentes para os gráficos.
        int inicioCiclos = Math.max(0, ciclosFiltrados.size() - 50);
        int inicioMedicoes = Math.max(0, medicoesFiltradas.size() - 50);

        List<Ciclo> ciclosRecentes =
                ciclosFiltrados.subList(inicioCiclos, ciclosFiltrados.size());

        List<Medicao> medicoesRecentes =
                medicoesFiltradas.subList(inicioMedicoes, medicoesFiltradas.size());

        Map<String, Object> resposta = new HashMap<>();

        // Totais e médias de TODOS os registros.
        resposta.put("totalCiclos", ciclosFiltrados.size());
        resposta.put("totalMedicoes", medicoesFiltradas.size());

        resposta.put("mediaEficiencia",
                Math.round(mediaEficiencia * 10.0) / 10.0);

        resposta.put("mediaTemperatura",
                Math.round(mediaTemperatura * 10.0) / 10.0);

        resposta.put("totalConsumoKwh",
                Math.round(totalConsumoKwh * 10.0) / 10.0);

        resposta.put("totalEstoquePneus", totalEstoquePneus);
        resposta.put("totalModelosPneus", pneuRepository.count());
        resposta.put("totalArquivos", arquivoRepository.count());
        resposta.put("totalUsuarios", usuarioRepository.count());

        // Dados completos para os gráficos de distribuição.
        resposta.put("ciclosPorStatus", ciclosPorStatus);
        resposta.put("ciclosPorModelo", ciclosPorModelo);

        // Registros recentes para gráficos de acompanhamento.
        resposta.put("graficosCiclos", ciclosRecentes);
        resposta.put("graficosMedicoes", medicoesRecentes);

        resposta.put("arquivos", arquivoRepository.findAll());

        return resposta;
    }
}
