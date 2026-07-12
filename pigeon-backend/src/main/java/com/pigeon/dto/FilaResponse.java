package com.pigeon.dto;

import java.util.List;

public class FilaResponse {
    
    private int totalNormal;
    private int totalPreferencial;
    private int totalGeral;
    private List<FichaResponse> filaNormal;
    private List<FichaResponse> filaPreferencial;
    /** Última ficha efetivamente chamada (por qualquer meio). Nunca nula se já houve chamada. */
    private FichaResponse ultimaFichaChamada;

    public FilaResponse() {
    }

    public FilaResponse(int totalNormal, int totalPreferencial,
                       List<FichaResponse> filaNormal, List<FichaResponse> filaPreferencial,
                       FichaResponse ultimaFichaChamada) {
        this.totalNormal = totalNormal;
        this.totalPreferencial = totalPreferencial;
        this.totalGeral = totalNormal + totalPreferencial;
        this.filaNormal = filaNormal;
        this.filaPreferencial = filaPreferencial;
        this.ultimaFichaChamada = ultimaFichaChamada;
    }

    public int getTotalNormal() {
        return totalNormal;
    }

    public void setTotalNormal(int totalNormal) {
        this.totalNormal = totalNormal;
    }

    public int getTotalPreferencial() {
        return totalPreferencial;
    }

    public void setTotalPreferencial(int totalPreferencial) {
        this.totalPreferencial = totalPreferencial;
    }

    public int getTotalGeral() {
        return totalGeral;
    }

    public void setTotalGeral(int totalGeral) {
        this.totalGeral = totalGeral;
    }

    public List<FichaResponse> getFilaNormal() {
        return filaNormal;
    }

    public void setFilaNormal(List<FichaResponse> filaNormal) {
        this.filaNormal = filaNormal;
    }

    public List<FichaResponse> getFilaPreferencial() {
        return filaPreferencial;
    }

    public void setFilaPreferencial(List<FichaResponse> filaPreferencial) {
        this.filaPreferencial = filaPreferencial;
    }

    public FichaResponse getUltimaFichaChamada() {
        return ultimaFichaChamada;
    }

    public void setUltimaFichaChamada(FichaResponse ultimaFichaChamada) {
        this.ultimaFichaChamada = ultimaFichaChamada;
    }
}
