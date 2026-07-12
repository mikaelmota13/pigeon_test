package com.pigeon;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.TimeZone;

@SpringBootApplication
public class PigeonApplication {

    private static final Logger logger = LoggerFactory.getLogger(PigeonApplication.class);

    public static void main(String[] args) {
        // Garante que a JVM use o fuso horário correto (Brasil/São Paulo = UTC-3)
        // Isso faz com que LocalDateTime.now() retorne a hora local correta
        TimeZone.setDefault(TimeZone.getTimeZone("America/Sao_Paulo"));

        logger.info("===========================================");
        logger.info("Iniciando Pigeon - Sistema de Filas");
        logger.info("Clínica Amiga");
        logger.info("===========================================");
        
        SpringApplication.run(PigeonApplication.class, args);
        
        logger.info("===========================================");
        logger.info("Pigeon iniciado com sucesso!");
        logger.info("Acesse: http://localhost:8080");
        logger.info("===========================================");
    }

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOrigins("*")
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*");
            }
        };
    }
}
