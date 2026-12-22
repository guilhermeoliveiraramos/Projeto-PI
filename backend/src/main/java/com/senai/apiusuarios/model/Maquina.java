
package com.senai.apiusuarios.model;

import jakarta.persistence.*;

@Entity
@Table(name = "maquinas")
public class Maquina {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_maquina", nullable = false)
    private Long idMaquina;

    @Column(name = "nome_maquina", length = 100, nullable = false)
    private String nomeMaquina;

    @Column(name = "status", length = 30, nullable = false)
    private String status;

    public Maquina() {
    }

    public Maquina(Long idMaquina, String nomeMaquina, String status) {
        this.idMaquina = idMaquina;
        this.nomeMaquina = nomeMaquina;
        this.status = status;
    }

    public Long getIdMaquina() {
        return idMaquina;
    }

    public void setIdMaquina(Long idMaquina) {
        this.idMaquina = idMaquina;
    }

    public String getNomeMaquina() {
        return nomeMaquina;
    }

    public void setNomeMaquina(String nomeMaquina) {
        this.nomeMaquina = nomeMaquina;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
