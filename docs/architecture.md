# Arquitetura — Pigeon

## Diagrama C4 (Contexto + Containers)

Contexto (usuários):
- Paciente (totem/tablet) — gera ficha
- Atendente — chama próxima ficha
- Tela pública (display-tv) — mostra ficha atual

Containers:
- Frontend (Angular 16) — Single Page App; totem/tablet/atendente/display
- Backend (Spring Boot 2.7) — API REST `http://localhost:8080/api/filas` (estado em memória)
- Printer Service (Node local) — serviço opcional para impressão silenciosa (porta 4000)
- (Opcional) Banco externo — não utilizado por padrão (in-memory atualmente)

> Representação simples:
>
> [Paciente/Atendente/Display] <---> [Frontend (Angular)] <--HTTP--> [Backend (Spring Boot)]
> Backend <--HTTP--> Printer Service (local) --> Impressora (hardware)

## Fluxos críticos
1. **Gerar ficha (Totem)**
   - Usuário clica no botão → Frontend chama `POST /api/filas/gerar` → Backend gera `FichaResponse` → Frontend mostra toast e chama `POST http://localhost:4000/print` (se presente) → Printer Service converte para PDF e envia para impressora padrão.

2. **Chamar próxima ficha (Atendente)**
   - Atendente aciona `POST /api/filas/chamar` → Backend retorna ficha chamada → Frontend (painel) atualiza visual e notifica display-tv.

3. **Visualização (Display)**
   - Display consulta `GET /api/filas/status` periodicamente (polling) ou via websocket se evoluir.

## Decisões & ADRs
- Arquitetura simples: backend stateless com armazenamento em memória (facilita demo/estudo). Ver `docs/adr` para decisões significativas.
- Impressão silenciosa via serviço local Node (`printer-service`) para atender totens que precisam imprimir sem interação do usuário.

## Dependências externas
- Impressora (hardware) conectada à máquina do totem/recepção
- (Dev) Chromium (usado por Puppeteer) baixado pelo `puppeteer`
- Java 11, Maven, Node.js/npm, Angular CLI para desenvolvimento
