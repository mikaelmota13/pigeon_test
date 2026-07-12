package com.pigeon.model;

import java.time.LocalDateTime;

public class Ficha {
    
    private String numero;
    private TipoFila tipo;
    private LocalDateTime dataHoraGeracao;
    private boolean chamada;
    private LocalDateTime dataHoraChamada;

    public Ficha() {
    }

    public Ficha(String numero, TipoFila tipo) {
        this.numero = numero;
        this.tipo = tipo;
        this.dataHoraGeracao = LocalDateTime.now();
        this.chamada = false;
    }

    public String getNumero() {
        return numero;
    }

    public void setNumero(String numero) {
        this.numero = numero;
    }

    public TipoFila getTipo() {
        return tipo;
    }

    public void setTipo(TipoFila tipo) {
        this.tipo = tipo;
    }

    public LocalDateTime getDataHoraGeracao() {
        return dataHoraGeracao;
    }

    public void setDataHoraGeracao(LocalDateTime dataHoraGeracao) {
        this.dataHoraGeracao = dataHoraGeracao;
    }

    public boolean isChamada() {
        return chamada;
    }

    public void setChamada(boolean chamada) {
        this.chamada = chamada;
    }

    public LocalDateTime getDataHoraChamada() {
        return dataHoraChamada;
    }

    public void setDataHoraChamada(LocalDateTime dataHoraChamada) {
        this.dataHoraChamada = dataHoraChamada;
    }

    public void chamar() {
        this.chamada = true;
        this.dataHoraChamada = LocalDateTime.now();
    }
}
