# Pigeon - Sistema de Gerenciamento de Filas

Sistema de gerenciamento de filas para a **Clínica**.

## 🎯 Descrição

O Pigeon é um sistema simples para gerenciar filas de atendimento em clínicas, com suporte para filas normais e preferenciais. Os pacientes utilizam um totem de autoatendimento para gerar suas fichas.

## 🚀 Tecnologias

- Java 11
- Spring Boot 2.7.18
- Maven
- Sem banco de dados (armazenamento em memória)

## 📋 Funcionalidades

- ✅ Geração de fichas normais (formato: N001, N002, etc.)
- ✅ Geração de fichas preferenciais (formato: P001, P002, etc.)
- ✅ Consulta de status das filas
- ✅ Chamada da próxima ficha
- ✅ Consulta de ficha específica
- ✅ Sistema de logs detalhado no console

## 🏗️ Estrutura do Projeto

```
Pigeon/
└── backend/
    ├── src/
    │   ├── main/
    │   │   ├── java/com/pigeon/
    │   │   │   ├── controller/     # Controllers REST
    │   │   │   ├── service/        # Lógica de negócio
    │   │   │   ├── model/          # Modelos de domínio
    │   │   │   ├── dto/            # DTOs
    │   │   │   └── PigeonApplication.java
    │   │   └── resources/
    │   │       ├── application.properties
    │   │       └── logback-spring.xml
    │   └── test/
    └── pom.xml
```

## 🔧 Como Executar

### Pré-requisitos

- Java 11 ou superior
- Maven 3.6+

### Passos

1. Navegue até o diretório do backend:
```bash
cd Pigeon/backend
```

2. Compile o projeto:
```bash
mvn clean install
```

3. Execute a aplicação:
```bash
mvn spring-boot:run
```

A aplicação estará disponível em: `http://localhost:8080`

## 📡 Endpoints da API

### Gerar Ficha
```http
POST /api/filas/gerar
Content-Type: application/json

{
  "tipoFila": "NORMAL"  // ou "PREFERENCIAL"
}
```

### Chamar Próxima Ficha
```http
POST /api/filas/chamar
```

### Consultar Status das Filas
```http
GET /api/filas/status
```

### Consultar Ficha Específica
```http
GET /api/filas/ficha/{numero}
```

### Limpar Todas as Filas
```http
DELETE /api/filas/limpar
```

### Health Check
```http
GET /api/filas/health
```

## 📝 Exemplos de Uso

### Gerar ficha normal
```bash
curl -X POST http://localhost:8080/api/filas/gerar \
  -H "Content-Type: application/json" \
  -d '{"tipoFila": "NORMAL"}'
```

### Gerar ficha preferencial
```bash
curl -X POST http://localhost:8080/api/filas/gerar \
  -H "Content-Type: application/json" \
  -d '{"tipoFila": "PREFERENCIAL"}'
```

### Consultar status
```bash
curl http://localhost:8080/api/filas/status
```

### Chamar próxima ficha
```bash
curl -X POST http://localhost:8080/api/filas/chamar
```

## 📊 Logs

O sistema possui logs detalhados que são exibidos no console:

- **INFO**: Operações principais (geração de fichas, chamadas)
- **DEBUG**: Detalhes de consultas e operações
- **WARN**: Avisos (filas vazias, fichas não encontradas)
- **ERROR**: Erros de sistema

## 🎓 Observações

- Este é um projeto de estudo pessoal
- Não possui autenticação ou autorização
- Não persiste dados em banco de dados
- Armazenamento em memória (dados são perdidos ao reiniciar a aplicação)

## 👨‍💻 Autor

Desenvolvido para fins educacionais.

---

**Clínica Amiga** - Sistema Pigeon
