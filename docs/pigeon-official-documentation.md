# Pigeon — Documentação Técnica

Autores: Equipe Pigeon
Data: 2026-02-03

Resumo
------
Pigeon é um sistema de gestão de filas desenvolvido para ambientes de atendimento presencial (ex.: clínicas), com foco em simplicidade, usabilidade e baixo custo de operação. O sistema possibilita a geração de senhas (fichas) em totens de autoatendimento, chamadas por atendentes, exibição pública em displays e impressão de fichas por um serviço local.

1. Introdução

Este documento apresenta a visão técnica do software, incluindo funcionalidades, arquitetura, APIs, modelo de dados, operação e considerações de segurança.

2. Funcionalidades Principais

- Geração de senhas (fichas) em totens: Comum e Preferencial.
- Chamada de próxima ficha por atendente.
- Chamar novamente uma senha já chamada
- Chamar alternadamente (gerenciado pelo atendente)
- Visualização no display público da ficha em atendimento e histórico recente.
- Impressão da senha via impressora padrão.

3. Stack e Requisitos

- Backend: Java 11, Spring Boot 2.7.x, Maven
- Frontend: Angular 16, TypeScript
- Printer Service (opcional): Node.js, Puppeteer, pdf-to-printer
- Requisitos de runtime: Java 11+, Node.js 18+, npm, navegador moderno

4. Arquitetura e Fluxos

Topologia:
- Paciente / Totem / Atendente / Display ↔ Frontend (Single Page App) ↔ Backend (REST)
- Opcional: Frontend → Printer Service local → Impressora

Fluxos:
4.1. Gerar ficha (totem) → POST /api/filas/gerar → Backend gera ficha → Frontend exibe confirmação → Frontend chama Printer Service local (POST /print) → Impressora imprime bilhete.
4.2. Chamar próxima (atendente) → POST /api/filas/chamar → Backend retorna ficha -> Frontend atualiza display.
4.3. Visualização (display) → GET /api/filas/status → Frontend exibe estado atual.


5. API (sumário)

- POST /api/filas/gerar — gera nova ficha (body: { tipoFila: "NORMAL" | "PREFERENCIAL" }).
- POST /api/filas/chamar — chama próxima ficha (opcionalmente por tipo).
- GET /api/filas/status — retorna filas normal e preferencial.
- GET /api/filas/ficha/{numero} — consulta ficha específica.
- DELETE /api/filas/limpar — limpa filas (endereçado a administração/desenvolvimento).


6. Modelo de Dados

Entidade principal: Ficha
- numero: string (e.g., "N001", "P001")
- tipo: enum { NORMAL, PREFERENCIAL }
- dataHoraGeracao: timestamp
- chamada: boolean
- posicaoNaFila: number (opcional)

Nota: atualmente o armazenamento é em memória.

7. Operação (Runbook resumido)

Ambientes de desenvolvimento:
- Backend: `mvn clean install && mvn spring-boot:run`
- Frontend: `npm install && npm start -- --host 0.0.0.0 --port 4200` (ng serve)
- Printer Service: `npm install && npm start` (porta 4000)


8. ADRs e Decisões Arquiteturais

- ADR1: Impressão implementada como serviço local Node.js (Puppeteer + pdf-to-printer).

