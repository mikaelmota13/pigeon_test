package com.pigeon.service;

import com.pigeon.dto.FichaResponse;
import com.pigeon.dto.FilaResponse;
import com.pigeon.model.Ficha;
import com.pigeon.model.TipoFila;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import com.pigeon.dto.FichaResponse;
import com.pigeon.service.EventsService;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

@Service
public class FilaService {

    private static final Logger logger = LoggerFactory.getLogger(FilaService.class);

    private final AtomicInteger contadorNormal = new AtomicInteger(0);
    private final AtomicInteger contadorPreferencial = new AtomicInteger(0);

    private final Map<String, Ficha> fichas = new ConcurrentHashMap<>();
    
    private final Queue<Ficha> filaNormal = new LinkedList<>();
    private final Queue<Ficha> filaPreferencial = new LinkedList<>();
    
    private final AtomicInteger contadorChamadas = new AtomicInteger(0);

    /** Guarda sempre a última ficha chamada (por qualquer meio). */
    private volatile FichaResponse ultimaFichaChamada = null;

    private final EventsService eventsService;

    public FilaService(EventsService eventsService) {
        this.eventsService = eventsService;
    }

    public FichaResponse gerarFicha(TipoFila tipoFila) {
        logger.info("Gerando nova ficha do tipo: {}", tipoFila.getDescricao());

        String numeroFicha = gerarNumeroFicha(tipoFila);
        Ficha ficha = new Ficha(numeroFicha, tipoFila);

        if (tipoFila == TipoFila.NORMAL) {
            filaNormal.offer(ficha);
        } else {
            filaPreferencial.offer(ficha);
        }

        fichas.put(numeroFicha, ficha);

        int posicao = calcularPosicaoNaFila(ficha);

        logger.info("Ficha {} gerada com sucesso. Posição na fila: {}", numeroFicha, posicao);

        return new FichaResponse(
            ficha.getNumero(),
            ficha.getTipo(),
            ficha.getDataHoraGeracao(),
            posicao
        );
    }

    private String gerarNumeroFicha(TipoFila tipoFila) {
        int numero;
        if (tipoFila == TipoFila.NORMAL) {
            numero = contadorNormal.incrementAndGet();
        } else {
            numero = contadorPreferencial.incrementAndGet();
        }
        
        return String.format("%s%03d", tipoFila.getPrefixo(), numero);
    }

    private int calcularPosicaoNaFila(Ficha ficha) {
        if (ficha.getTipo() == TipoFila.PREFERENCIAL) {
            return (int) filaPreferencial.stream()
                .filter(f -> !f.isChamada())
                .count();
        } else {
            int totalPreferencial = (int) filaPreferencial.stream()
                .filter(f -> !f.isChamada())
                .count();
            int posicaoNormal = (int) filaNormal.stream()
                .filter(f -> !f.isChamada())
                .count();
            return totalPreferencial + posicaoNormal;
        }
    }

    public FichaResponse chamarProximaFicha(TipoFila tipoFila) {
        logger.info("Chamando próxima ficha da fila: {}", tipoFila.getDescricao());

        Ficha proximaFicha = null;

        if (tipoFila == TipoFila.NORMAL) {
            proximaFicha = filaNormal.poll();
        } else {
            proximaFicha = filaPreferencial.poll();
        }

        if (proximaFicha == null) {
            logger.warn("Não há fichas na fila {}", tipoFila.getDescricao());
            return null;
        }

        proximaFicha.chamar();
        logger.info("Ficha {} chamada com sucesso", proximaFicha.getNumero());
        logger.info("Ficha está marcada como chamada? {}", proximaFicha.isChamada());
        logger.info("Ficha no Map: {}", fichas.get(proximaFicha.getNumero()));

        FichaResponse response = new FichaResponse(
            proximaFicha.getNumero(),
            proximaFicha.getTipo(),
            proximaFicha.getDataHoraGeracao(),
            0
        );
        response.setChamada(true);
        response.setDataHoraChamada(proximaFicha.getDataHoraChamada());
        ultimaFichaChamada = response;

        // notify SSE listeners about the call
        try {
            eventsService.sendCall(response);
        } catch (Exception ex) {
            logger.warn("Erro ao notificar eventos SSE: {}", ex.getMessage());
        }

        return response;
    }

    public FilaResponse obterStatusFilas() {
        logger.debug("Consultando status das filas");

        List<FichaResponse> fichasNormal = filaNormal.stream()
            .filter(f -> !f.isChamada())
            .map(f -> new FichaResponse(
                f.getNumero(),
                f.getTipo(),
                f.getDataHoraGeracao(),
                calcularPosicaoNaFila(f)
            ))
            .collect(Collectors.toList());

        List<FichaResponse> fichasPreferencial = filaPreferencial.stream()
            .filter(f -> !f.isChamada())
            .map(f -> new FichaResponse(
                f.getNumero(),
                f.getTipo(),
                f.getDataHoraGeracao(),
                calcularPosicaoNaFila(f)
            ))
            .collect(Collectors.toList());

        List<FichaResponse> todasFichasNormal = new ArrayList<>(fichasNormal);
        List<FichaResponse> todasFichasPreferencial = new ArrayList<>(fichasPreferencial);
        
        logger.debug("Total de fichas no Map: {}", fichas.size());
        logger.debug("Fichas chamadas no Map: {}", fichas.values().stream().filter(Ficha::isChamada).count());
        
        fichas.values().stream()
            .filter(f -> f.isChamada())
            .forEach(f -> {
                logger.debug("Ficha chamada: {} - Tipo: {} - Chamada: {}", f.getNumero(), f.getTipo(), f.isChamada());
                FichaResponse response = new FichaResponse(
                    f.getNumero(),
                    f.getTipo(),
                    f.getDataHoraGeracao(),
                    0
                );
                response.setChamada(true);
                response.setDataHoraChamada(f.getDataHoraChamada());
                
                if (f.getTipo() == TipoFila.NORMAL) {
                    todasFichasNormal.add(response);
                } else {
                    todasFichasPreferencial.add(response);
                }
            });

        return new FilaResponse(
            fichasNormal.size(),
            fichasPreferencial.size(),
            todasFichasNormal,
            todasFichasPreferencial,
            ultimaFichaChamada
        );
    }

    public void limparFilas() {
        logger.info("Limpando todas as filas");
        
        filaNormal.clear();
        filaPreferencial.clear();
        fichas.clear();
        contadorNormal.set(0);
        contadorPreferencial.set(0);
        contadorChamadas.set(0);
        ultimaFichaChamada = null;
        
        logger.info("Filas limpas com sucesso");
    }

    public FichaResponse consultarFicha(String numero) {
        logger.debug("Consultando ficha: {}", numero);
        
        Ficha ficha = fichas.get(numero);
        if (ficha == null) {
            logger.warn("Ficha {} não encontrada", numero);
            return null;
        }

        return new FichaResponse(
            ficha.getNumero(),
            ficha.getTipo(),
            ficha.getDataHoraGeracao(),
            calcularPosicaoNaFila(ficha)
        );
    }

    /**
     * Chama uma ficha específica pelo número, removendo-a da fila se estiver aguardando.
     */
    public FichaResponse chamarFichaEspecifica(String numero) {
        logger.info("Chamando ficha específica: {}", numero);

        Ficha ficha = fichas.get(numero);
        if (ficha == null) {
            logger.warn("Ficha {} não encontrada", numero);
            return null;
        }

        if (ficha.isChamada()) {
            logger.info("Ficha {} já foi chamada, rechamando no display", numero);
            FichaResponse resp = new FichaResponse(
                ficha.getNumero(),
                ficha.getTipo(),
                ficha.getDataHoraGeracao(),
                0
            );
            resp.setChamada(true);
            resp.setDataHoraChamada(ficha.getDataHoraChamada());
            ultimaFichaChamada = resp;
            // Dispara SSE mesmo sendo rechamada — para o display tocar o áudio
            try {
                eventsService.sendCall(resp);
            } catch (Exception ex) {
                logger.warn("Erro ao notificar eventos SSE (rechamada): {}", ex.getMessage());
            }
            return resp;
        }

        // Remover da fila em que estiver aguardando
        if (ficha.getTipo() == TipoFila.NORMAL) {
            Iterator<Ficha> it = filaNormal.iterator();
            while (it.hasNext()) {
                Ficha f = it.next();
                if (f.getNumero().equals(numero)) {
                    it.remove();
                    break;
                }
            }
        } else {
            Iterator<Ficha> it = filaPreferencial.iterator();
            while (it.hasNext()) {
                Ficha f = it.next();
                if (f.getNumero().equals(numero)) {
                    it.remove();
                    break;
                }
            }
        }

        // Marca como chamada
        ficha.chamar();
        logger.info("Ficha {} chamada com sucesso (específica)", ficha.getNumero());

        FichaResponse response = new FichaResponse(
            ficha.getNumero(),
            ficha.getTipo(),
            ficha.getDataHoraGeracao(),
            0
        );
        response.setChamada(true);
        response.setDataHoraChamada(ficha.getDataHoraChamada());
        ultimaFichaChamada = response;

        // notify SSE listeners about the specific call
        try {
            eventsService.sendCall(response);
        } catch (Exception ex) {
            logger.warn("Erro ao notificar eventos SSE (específica): {}", ex.getMessage());
        }

        return response;
    }
}
