
package com.senai.apiusuarios.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "configuracoes")
public class Configuracao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idConfiguracao;

    @Column(nullable = false)
    private BigDecimal tempMaxima;

    @Column(nullable = false)
    private BigDecimal pressaoCritica;

    @Column(nullable = false)
    private BigDecimal tempoCicloMeta;

    @Column(nullable = false)
    private Boolean travaObrigatoria;

    public Long getIdConfiguracao() {
        return idConfiguracao;
    }

    public void setIdConfiguracao(Long idConfiguracao) {
        this.idConfiguracao = idConfiguracao;
    }

    public BigDecimal getTempMaxima() {
        return tempMaxima;
    }

    public void setTempMaxima(BigDecimal tempMaxima) {
        this.tempMaxima = tempMaxima;
    }

    public BigDecimal getPressaoCritica() {
        return pressaoCritica;
    }

    public void setPressaoCritica(BigDecimal pressaoCritica) {
        this.pressaoCritica = pressaoCritica;
    }

    public BigDecimal getTempoCicloMeta() {
        return tempoCicloMeta;
    }

    public void setTempoCicloMeta(BigDecimal tempoCicloMeta) {
        this.tempoCicloMeta = tempoCicloMeta;
    }

    public Boolean getTravaObrigatoria() {
        return travaObrigatoria;
    }

    public void setTravaObrigatoria(Boolean travaObrigatoria) {
        this.travaObrigatoria = travaObrigatoria;
    }
}
