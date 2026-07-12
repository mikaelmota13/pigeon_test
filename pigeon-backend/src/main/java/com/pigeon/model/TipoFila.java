package com.pigeon.model;

public enum TipoFila {
    NORMAL("C", "Comum"),
    PREFERENCIAL("P", "Preferencial");

    private final String prefixo;
    private final String descricao;

    TipoFila(String prefixo, String descricao) {
        this.prefixo = prefixo;
        this.descricao = descricao;
    }

    public String getPrefixo() {
        return prefixo;
    }

    public String getDescricao() {
        return descricao;
    }
}
