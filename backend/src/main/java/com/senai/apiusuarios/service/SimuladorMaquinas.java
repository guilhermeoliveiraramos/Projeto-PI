package com.senai.apiusuarios.service;

import com.senai.apiusuarios.model.Maquina;
import com.senai.apiusuarios.repository.MaquinaRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class SimuladorMaquinas implements CommandLineRunner {

    private final MaquinaRepository maquinaRepository;

    public SimuladorMaquinas(MaquinaRepository maquinaRepository) {
        this.maquinaRepository = maquinaRepository;
    }

    @Override
    public void run(String... args) {

        if (maquinaRepository.count() == 0) {

            Maquina maquina1 = new Maquina(
                null,
                "Prensa 01",
                "ATIVA"
            );

            Maquina maquina2 = new Maquina(
                null,
                "Prensa 02",
                "ATIVA"
            );

            Maquina maquina3 = new Maquina(
                null,
                "Prensa 03",
                "ATIVA"
            );

            maquinaRepository.save(maquina1);
            maquinaRepository.save(maquina2);
            maquinaRepository.save(maquina3);

            System.out.println("Máquinas cadastradas com sucesso!");

        } else {
            System.out.println("As máquinas já estão cadastradas.");
        }
    }
}