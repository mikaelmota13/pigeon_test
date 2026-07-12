package com.pigeon.controller;

import com.pigeon.dto.FichaResponse;
import com.pigeon.dto.FilaResponse;
import com.pigeon.dto.GerarFichaRequest;
import com.pigeon.service.FilaService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/filas")
@CrossOrigin(origins = "*")
public class FilaController {

    private static final Logger logger = LoggerFactory.getLogger(FilaController.class);

    @Autowired
    private FilaService filaService;

    @PostMapping("/gerar")
    public ResponseEntity<FichaResponse> gerarFicha(@Valid @RequestBody GerarFichaRequest request) {
        logger.info("Requisição recebida para gerar ficha do tipo: {}", request.getTipoFila());
        
        try {
            FichaResponse response = filaService.gerarFicha(request.getTipoFila());
            logger.info("Ficha {} gerada com sucesso", response.getNumero());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            logger.error("Erro ao gerar ficha", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/chamar")
    public ResponseEntity<FichaResponse> chamarProximaFicha(@Valid @RequestBody GerarFichaRequest request) {
        logger.info("Requisição recebida para chamar próxima ficha do tipo: {}", request.getTipoFila());
        
        try {
            FichaResponse response = filaService.chamarProximaFicha(request.getTipoFila());
            
            if (response == null) {
                logger.warn("Não há fichas na fila do tipo {}", request.getTipoFila());
                return ResponseEntity.noContent().build();
            }
            
            logger.info("Ficha {} chamada com sucesso", response.getNumero());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Erro ao chamar próxima ficha", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/chamar/{numero}")
    public ResponseEntity<FichaResponse> chamarFichaEspecifica(@PathVariable String numero) {
        logger.info("Requisição recebida para chamar ficha específica: {}", numero);
        try {
            FichaResponse response = filaService.chamarFichaEspecifica(numero);
            if (response == null) {
                logger.warn("Ficha {} não encontrada ou já removida", numero);
                return ResponseEntity.notFound().build();
            }
            logger.info("Ficha {} chamada via endpoint específico", numero);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Erro ao chamar ficha específica {}", numero, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/status")
    public ResponseEntity<FilaResponse> obterStatusFilas() {
        logger.debug("Requisição recebida para consultar status das filas");
        
        try {
            FilaResponse response = filaService.obterStatusFilas();
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Erro ao consultar status das filas", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/ficha/{numero}")
    public ResponseEntity<FichaResponse> consultarFicha(@PathVariable String numero) {
        logger.debug("Requisição recebida para consultar ficha: {}", numero);
        
        try {
            FichaResponse response = filaService.consultarFicha(numero);
            
            if (response == null) {
                logger.warn("Ficha {} não encontrada", numero);
                return ResponseEntity.notFound().build();
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Erro ao consultar ficha {}", numero, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/limpar")
    public ResponseEntity<Void> limparFilas() {
        logger.info("Requisição recebida para limpar todas as filas");
        
        try {
            filaService.limparFilas();
            logger.info("Filas limpas com sucesso");
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Erro ao limpar filas", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> healthCheck() {
        return ResponseEntity.ok("Pigeon - Sistema de Filas da Clínica Amiga está funcionando!");
    }
}
