# ADR 0001 — Serviço local de impressão silenciosa

## Contexto
Totens de autoatendimento precisam imprimir fichas (bilhetes) automaticamente sem abrir diálogo de impressão no navegador. O frontend (Angular) não pode imprimir silenciosamente diretamente para a impressora padrão do sistema em todos os ambientes por restrições de segurança do navegador.

## Decisão
Adicionar um **serviço local** (Node.js) que receba HTML via endpoint HTTP (`POST /print`), converta para PDF (Puppeteer) e envie para a impressora padrão usando `pdf-to-printer`.

## Consequências
- Impressão silenciosa possível: UX de totem suave (sem interação do usuário).
- Requer executar um processo adicional na máquina conectada à impressora (instalação/configuração).
- Depende de software nativo e drivers (compatibilidade com fabricantes de impressoras).
- Aumento da superfície operacional (monitoramento e atualização do serviço local).

## Alternativas consideradas
1. **Usar impressão via navegador (window.print())**
   - Prós: simples, sem instalação adicional.
   - Contras: abre diálogo, requer interação do usuário (não aceitável para totens).

2. **Serviço de impressão em nuvem**
   - Prós: centralização, controle remoto.
   - Contras: exige internet, mais latência, preocupações com segurança e rede para equipamento local.

3. **Driver nativo / aplicação nativa**
   - Prós: máximo controle e performance.
   - Contras: maior custo de desenvolvimento/complexidade para cada plataforma (Windows, Linux, etc.).

Decidimos pela solução Node local por ser prática, multiplataforma e rápida de implementar para o caso de uso.
