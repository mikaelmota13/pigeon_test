# API — Pigeon (Resumo)

> A documentação completa da API é gerada pelo SpringDoc (OpenAPI). Em desenvolvimento local, o Swagger UI costuma estar disponível em:
> - `http://localhost:8080/swagger-ui.html` ou `http://localhost:8080/swagger-ui/index.html`
> - OpenAPI JSON: `http://localhost:8080/v3/api-docs`

## Endpoints principais
Base: `POST http://localhost:8080/api/filas`

- **POST /api/filas/gerar**
  - Descrição: gera nova ficha
  - Body: `{ "tipoFila": "NORMAL" }` ou `{ "tipoFila": "PREFERENCIAL" }`
  - Responses:
    - 201 Created: `{ "numero": "N001", "tipo": "NORMAL", "dataHoraGeracao": "..." }`
    - 500: erro de servidor

- **POST /api/filas/chamar**
  - Descrição: chama próxima ficha
  - Body: `{ "tipoFila": "NORMAL" }` (tipo opcional dependendo da UI)
  - Responses:
    - 200 OK: ficha chamada (objeto FichaResponse)
    - 204 No Content: fila vazia

- **GET /api/filas/status**
  - Retorna status com filas preferencial e normal

- **GET /api/filas/ficha/{numero}**
  - Retorna dados da ficha específica ou 404

- **DELETE /api/filas/limpar**
  - Limpa todas as filas (dev/admin)

- **GET /api/filas/health**
  - Health check rápido

## Autenticação
- Atualmente não há autenticação (projeto educativo). Para produção, considerar JWT/OAuth e scopes para endpoints de administração.

## Versionamento
- Sem versão explícita na URL. Em produção, prefira versionamento (`/v1/...`) e mantenha compatibilidade retroativa em respostas.

## Exemplos curl
- Gerar ficha:
```bash
curl -X POST http://localhost:8080/api/filas/gerar -H "Content-Type: application/json" -d '{"tipoFila":"NORMAL"}'
```

- Chamar próxima:
```bash
curl -X POST http://localhost:8080/api/filas/chamar -H "Content-Type: application/json" -d '{"tipoFila":"NORMAL"}'
```

## Erros comuns
- 500: erro interno no backend (ver logs `logging.level.com.pigeon=DEBUG`)
- 404: ficha não encontrada
- 204: fila vazia (sem erro; sem conteúdo)
