# Runbook — Pigeon

## Subir localmente (dev)
- Backend:
  ```bash
  cd pigeon-backend
  mvn clean install
  mvn spring-boot:run
  ```
- Frontend:
  ```bash
  cd pigeon-frontend
  npm install
  npm start  # ng serve
  ```
- Printer service (opcional, para impressão silenciosa):
  ```bash
  cd printer-service
  npm install
  npm start  # roda em http://localhost:4000
  ```

## Deploy / Produção (exemplo)
- Backend: `mvn clean package` -> gerar JAR e rodar `java -jar target/pigeon-backend-1.0.0.jar` em um host com Java 11.
- Frontend: `npm run build` -> servir `dist/` via CDN ou servidor estático.
- Printer Service: instalar na máquina do totem e configurar como serviço (NSSM/Task Scheduler no Windows).

## Observabilidade
- Logs
  - Backend logs: console / logback (config em `src/main/resources/logback-spring.xml`)
  - Printer Service logs: console (node)
- Métricas/Traces: não configurado (sugestão: Micrometer + Prometheus para backend)

## Troubleshooting (sintomas → causa provável → ação)
- **Não gera ficha / 500 no /gerar** → ver logs do backend (`ERROR` stacktrace) → reiniciar backend, conferir dependências e versão Java.
- **Front não consegue contatar backend (CORS / 404)** → verificar URL `apiUrl` em `src/app/services/fila.service.ts` → ajustar proxy ou habilitar CORS.
- **Impressão falha (printer-service 500)** → acessar `http://localhost:4000/printers` para listar impressoras; conferir permissões e drivers; checar se Chromium foi baixado (`puppeteer`); reiniciar serviço.
- **Printer não imprime** → testar imprimindo PDF manualmente; validar se `pdf-to-printer` suporta a impressora no SO.

## Backups / DR
- Sem persistência por padrão ⇒ dados em memória (reinício limpa filas). Para produção, adicionar persistência e plano de backup/restore.

## SLO / Alertas (sugestões)
- Disponibilidade do backend: 99.9% (monitoramento HTTP 2xx/5xx)
- Latência de geração de ficha: < 200ms (objetivo)
- Impressão: sucesso em < 5s após envio ao serviço local

## Operações de emergência
- Reiniciar serviço backend: `systemctl restart pigeon-backend` ou reiniciar processo Java.
- Reiniciar printer-service: `nssm restart pigeon-printer-service` (Windows) ou `pm2 restart pigeon-printer-service` (Linux/pm2).
- Para problemas persistentes de impressão, desligar e ligar impressora e reinstalar driver.
