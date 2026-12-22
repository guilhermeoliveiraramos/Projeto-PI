
package com.senai.apiusuarios.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.atomic.AtomicBoolean;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.senai.apiusuarios.model.Ciclo;
import com.senai.apiusuarios.model.Configuracao;
import com.senai.apiusuarios.model.Maquina;
import com.senai.apiusuarios.model.Medicao;
import com.senai.apiusuarios.model.Pneu;

import com.senai.apiusuarios.repository.CicloRepository;
import com.senai.apiusuarios.repository.ConfiguracaoRepository;
import com.senai.apiusuarios.repository.MaquinaRepository;
import com.senai.apiusuarios.repository.MedicaoRepository;
import com.senai.apiusuarios.repository.PneuRepository;

@Service
public class AutomacaoService {

    private final CicloRepository cicloRepository;
    private final MedicaoRepository medicaoRepository;
    private final MaquinaRepository maquinaRepository;
    private final PneuRepository pneuRepository;
    private final ConfiguracaoRepository configuracaoRepository;

    private final AtomicBoolean ativa = new AtomicBoolean(false);

    public AutomacaoService(
            CicloRepository cicloRepository,
            MedicaoRepository medicaoRepository,
            MaquinaRepository maquinaRepository,
            PneuRepository pneuRepository,
            ConfiguracaoRepository configuracaoRepository) {

        this.cicloRepository = cicloRepository;
        this.medicaoRepository = medicaoRepository;
        this.maquinaRepository = maquinaRepository;
        this.pneuRepository = pneuRepository;
        this.configuracaoRepository = configuracaoRepository;
    }

    // ==========================================
    // INICIAR AUTOMAÇÃO
    // ==========================================

    public boolean iniciar() {
        return ativa.compareAndSet(false, true);
    }

    // ==========================================
    // PARAR AUTOMAÇÃO
    // ==========================================

    public boolean parar() {
        return ativa.compareAndSet(true, false);
    }

    // ==========================================
    // CONSULTAR STATUS
    // ==========================================

    public boolean isAtiva() {
        return ativa.get();
    }

    // ==========================================
    // EXECUTAR AUTOMATICAMENTE A CADA 5 SEGUNDOS
    // ==========================================

    @Scheduled(fixedDelay = 5000)
    @Transactional
    public void executarAutomacao() {

        if (!ativa.get()) {
            return;
        }

        try {
            gerarDados();

        } catch (Exception e) {
            System.err.println("Erro na automação: " + e.getMessage());
            e.printStackTrace();
        }
    }

    // ==========================================
    // GERAR E SALVAR DADOS
    // ==========================================

    public void gerarDados() {

        // Consultar configurações do MySQL
        Configuracao configuracao = configuracaoRepository
                .findAll()
                .stream()
                .findFirst()
                .orElse(null);

        double temperaturaMaxima = configuracao != null
                && configuracao.getTempMaxima() != null
                ? configuracao.getTempMaxima().doubleValue()
                : 175.0;

        double pressaoCritica = configuracao != null
                && configuracao.getPressaoCritica() != null
                ? configuracao.getPressaoCritica().doubleValue()
                : 17.2;

        double tempoCicloMeta = configuracao != null
                && configuracao.getTempoCicloMeta() != null
                ? configuracao.getTempoCicloMeta().doubleValue()
                : 13.0;

        // Buscar máquinas ativas
        List<Maquina> maquinas = maquinaRepository.findAll()
                .stream()
                .filter(m -> "ATIVA".equalsIgnoreCase(m.getStatus()))
                .toList();

        // Buscar pneus
        List<Pneu> pneus = pneuRepository.findAll();

        if (maquinas.isEmpty()) {
            throw new IllegalStateException(
                    "Nenhuma máquina ativa cadastrada."
            );
        }

        if (pneus.isEmpty()) {
            throw new IllegalStateException(
                    "Nenhum modelo de pneu cadastrado."
            );
        }

        ThreadLocalRandom random = ThreadLocalRandom.current();

        // Selecionar máquina e pneu aleatoriamente
        Maquina maquina = maquinas.get(
                random.nextInt(maquinas.size())
        );

        Pneu pneu = pneus.get(
                random.nextInt(pneus.size())
        );

        // ==========================================
        // GERAR VALORES
        // ==========================================

        double temperatura = decimalAleatorio(150, 190);
        double pressao = decimalAleatorio(15, 25);
        double vibracao = decimalAleatorio(1, 8);
        double consumo = decimalAleatorio(2, 12);
        double tempoValvula = decimalAleatorio(20, 90);
        double tempoCiclo = decimalAleatorio(8, 20);
        double cura = decimalAleatorio(85, 100);
        double eficiencia = decimalAleatorio(70, 100);

        // ==========================================
        // DEFINIR STATUS DO CICLO
        // UTILIZANDO CONFIGURAÇÕES DO MYSQL
        // ==========================================

        String status;

        int sorteio = random.nextInt(100);

        if (
                temperatura > temperaturaMaxima
                        || pressao > pressaoCritica
                        || vibracao > 7
        ) {
            status = "Intertravado";

        } else if (
                sorteio < 15
                        || temperatura >= temperaturaMaxima * 0.90
                        || pressao >= pressaoCritica * 0.90
                        || tempoCiclo > tempoCicloMeta
                        || vibracao > 5
        ) {
            status = "Alerta";

        } else {
            status = "Normal";
        }

        // ==========================================
        // DEFINIR TURNO
        // ==========================================

        String turno = obterTurno();

        // ==========================================
        // CRIAR CICLO
        // ==========================================

        Ciclo ciclo = new Ciclo();

        ciclo.setMaquina(maquina);
        ciclo.setPneu(pneu);
        ciclo.setArquivo(null);
        ciclo.setDataHora(LocalDateTime.now());
        ciclo.setTurno(turno);
        ciclo.setStatusCiclo(status);

        ciclo.setTempoCicloMin(
                converter(tempoCiclo)
        );

        ciclo.setCuraPct(
                converter(cura)
        );

        ciclo.setEficienciaPct(
                converter(eficiencia)
        );

        // Salvar ciclo
        Ciclo cicloSalvo = cicloRepository.save(ciclo);

        // ==========================================
        // CRIAR MEDIÇÃO VINCULADA AO CICLO
        // ==========================================

        Medicao medicao = new Medicao();

        medicao.setCiclo(cicloSalvo);

        medicao.setTemperaturaC(
                converter(temperatura)
        );

        medicao.setPressaoBar(
                converter(pressao)
        );

        medicao.setVibracaoMmS(
                converter(vibracao)
        );

        medicao.setConsumoKwh(
                converter(consumo)
        );

        medicao.setTempoValvula(
                converter(tempoValvula)
        );

        // Salvar medição
        medicaoRepository.save(medicao);

        // ==========================================
        // EXIBIR RESULTADO
        // ==========================================

        System.out.println("-----------------------------------");
        System.out.println("AUTOMAÇÃO - NOVO REGISTRO");
        System.out.println("Ciclo: " + cicloSalvo.getIdCiclo());
        System.out.println("Máquina: " + maquina.getNomeMaquina());
        System.out.println("Pneu: " + pneu.getModeloPneu());
        System.out.println("Turno: " + turno);
        System.out.println("Status: " + status);
        System.out.println("Temperatura: " + temperatura + " °C");
        System.out.println("Limite de temperatura: " + temperaturaMaxima + " °C");
        System.out.println("Pressão: " + pressao + " bar");
        System.out.println("Limite de pressão: " + pressaoCritica + " bar");
        System.out.println("Tempo de ciclo: " + tempoCiclo + " min");
        System.out.println("Meta de ciclo: " + tempoCicloMeta + " min");
        System.out.println("Vibração: " + vibracao + " mm/s");
        System.out.println("Consumo: " + consumo + " kWh");
        System.out.println("-----------------------------------");
    }

    // ==========================================
    // GERAR NÚMEROS ALEATÓRIOS
    // ==========================================

    private double decimalAleatorio(double minimo, double maximo) {

        return ThreadLocalRandom.current()
                .nextDouble(minimo, maximo);
    }

    // ==========================================
    // CONVERTER PARA BIGDECIMAL
    // ==========================================

    private BigDecimal converter(double valor) {

        return BigDecimal.valueOf(valor)
                .setScale(2, RoundingMode.HALF_UP);
    }

    // ==========================================
    // IDENTIFICAR TURNO PELO HORÁRIO
    // ==========================================

    private String obterTurno() {

        LocalTime hora = LocalTime.now();

        if (
                hora.isAfter(LocalTime.of(5, 59))
                        && hora.isBefore(LocalTime.of(14, 0))
        ) {
            return "MANHÃ";
        }

        if (
                hora.isAfter(LocalTime.of(13, 59))
                        && hora.isBefore(LocalTime.of(22, 0))
        ) {
            return "TARDE";
        }

        return "NOITE";
    }
}
