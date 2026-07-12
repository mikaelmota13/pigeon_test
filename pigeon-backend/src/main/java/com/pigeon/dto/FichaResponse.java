package com.pigeon.dto;

import com.pigeon.model.TipoFila;
import java.time.LocalDateTime;

public class FichaResponse {
    
    private String numero;
    private TipoFila tipo;
    private String tipoDescricao;
    private LocalDateTime dataHoraGeracao;
    private LocalDateTime dataHoraChamada;
    private boolean chamada;
    private int posicaoNaFila;

    public FichaResponse() {
    }

    public FichaResponse(String numero, TipoFila tipo, LocalDateTime dataHoraGeracao, int posicaoNaFila) {
        this.numero = numero;
        this.tipo = tipo;
        this.tipoDescricao = tipo.getDescricao();
        this.dataHoraGeracao = dataHoraGeracao;
        this.chamada = false;
        this.posicaoNaFila = posicaoNaFila;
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

    public String getTipoDescricao() {
        return tipoDescricao;
    }

    public void setTipoDescricao(String tipoDescricao) {
        this.tipoDescricao = tipoDescricao;
    }

    public LocalDateTime getDataHoraGeracao() {
        return dataHoraGeracao;
    }

    public void setDataHoraGeracao(LocalDateTime dataHoraGeracao) {
        this.dataHoraGeracao = dataHoraGeracao;
    }

    public LocalDateTime getDataHoraChamada() {
        return dataHoraChamada;
    }

    public void setDataHoraChamada(LocalDateTime dataHoraChamada) {
        this.dataHoraChamada = dataHoraChamada;
    }

    public boolean isChamada() {
        return chamada;
    }

    public void setChamada(boolean chamada) {
        this.chamada = chamada;
    }

    public int getPosicaoNaFila() {
        return posicaoNaFila;
    }

    public void setPosicaoNaFila(int posicaoNaFila) {
        this.posicaoNaFila = posicaoNaFila;
    }
}
