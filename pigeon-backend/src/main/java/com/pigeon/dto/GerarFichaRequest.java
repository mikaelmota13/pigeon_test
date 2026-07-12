package com.pigeon.dto;

import com.pigeon.model.TipoFila;

import javax.validation.constraints.NotNull;

public class GerarFichaRequest {
    
    @NotNull(message = "Tipo de fila é obrigatório")
    private TipoFila tipoFila;

    public GerarFichaRequest() {
    }

    public GerarFichaRequest(TipoFila tipoFila) {
        this.tipoFila = tipoFila;
    }

    public TipoFila getTipoFila() {
        return tipoFila;
    }

    public void setTipoFila(TipoFila tipoFila) {
        this.tipoFila = tipoFila;
    }
}
