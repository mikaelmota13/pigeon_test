# Pigeon Frontend - Sistema de Gerenciamento de Filas

Frontend Angular para o sistema de gerenciamento de filas da **Clínica Amiga**.

## Tecnologias

- **Angular 16** (Standalone Components)
- **PrimeNG 16** - Componentes UI
- **PrimeIcons** - Ícones
- **IBM Plex Sans** - Tipografia
- **SCSS** - Estilos
- **RxJS** - Programação reativa
- **TypeScript** - Linguagem

## Telas do Sistema

### 1. Display TV (`/display`)
Tela para exibição em TV grande no saguão da clínica.
- Mostra a ficha atual sendo chamada
- Exibe histórico das últimas 5 chamadas
- Auto-refresh a cada 3 segundos
- Cores: Azul (Normal) / Verde (Preferencial)

### 2. Totem Tablet (`/totem`)
Tela de autoatendimento para pacientes gerarem suas fichas.
- 2 botões gigantes (Normal e Preferencial)
- Interface acessível para idosos
- Feedback visual ao gerar ficha
- Toast de confirmação com número da ficha

### 3. Painel do Atendente (`/atendente`)
Tela para atendentes chamarem as fichas.
- Visualização dos totais de cada fila
- Botões para chamar próxima ficha
- Histórico completo de atendimentos
- Auto-refresh a cada 5 segundos

## Design System

### Cores
- **Vermelho (Fila Comum)**: `#FD3235`
- **Verde (Fila Preferencial)**: `#00C851`
- **Background**: `#F5F7FA`
- **Texto**: `#2C3E50`

### Tipografia
- **Fonte**: IBM Plex Sans (400, 500, 600, 700)
- Tamanhos grandes para acessibilidade
- Negrito em destaques importantes

### Bordas
- Small: `12px`
- Medium: `16px`
- Large: `24px`

## Como Executar

### Pré-requisitos
- Node.js 16+ e npm
- Angular CLI 16
- Backend rodando em `http://localhost:8080`

### Instalação

```bash
# Navegar até a pasta do frontend
cd Pigeon/frontend

# Instalar dependências
npm install

# Executar em modo de desenvolvimento
ng serve

# Acessar no navegador
# Totem: http://localhost:4200/totem
# Display: http://localhost:4200/display
# Atendente: http://localhost:4200/atendente
```

### Build para Produção

```bash
ng build --configuration production
```

## Estrutura do Projeto

```
frontend/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── display-tv/          # Tela 1 - Display TV
│   │   │   ├── totem-tablet/        # Tela 2 - Totem
│   │   │   └── painel-atendente/    # Tela 3 - Painel
│   │   ├── models/
│   │   │   └── fila.model.ts        # Interfaces TypeScript
│   │   ├── services/
│   │   │   └── fila.service.ts      # Service da API
│   │   ├── app.component.ts
│   │   ├── app.config.ts            # Providers
│   │   └── app.routes.ts            # Rotas
│   ├── styles.scss                  # Estilos globais
│   └── index.html
├── angular.json
├── package.json
└── tsconfig.json
```

## API Endpoints Utilizados

Todas as chamadas apontam para: `http://localhost:8080/api/filas`

- `POST /gerar` - Gerar nova ficha
- `POST /chamar` - Chamar próxima ficha
- `GET /status` - Obter status das filas
- `GET /ficha/{numero}` - Consultar ficha específica
- `DELETE /limpar` - Limpar filas (teste)
- `GET /health` - Health check

## Auto-Refresh

- **Display TV**: Atualiza a cada 3 segundos
- **Painel Atendente**: Atualiza a cada 5 segundos
- **Totem**: Não possui auto-refresh (ação do usuário)

## Preparação para WebSockets

O sistema está preparado para integração futura com WebSockets:
- Services usam RxJS Observables
- Componentes se inscrevem em streams de dados
- Fácil substituição de polling por WebSocket

### Exemplo de implementação futura:

```typescript
// No service
private socket = new WebSocket('ws://localhost:8080/ws');

conectarWebSocket(): Observable<FilaResponse> {
  return new Observable(observer => {
    this.socket.onmessage = (event) => {
      observer.next(JSON.parse(event.data));
    };
  });
}
```

## Scripts Úteis

```bash
# Desenvolvimento
npm start

# Build
npm run build

# Testes
npm test

# Lint
npm run lint

# Criar novo componente
ng generate component components/nome-componente --standalone

# Criar novo service
ng generate service services/nome-service
```

## Features Implementadas

- ✅ 3 telas completas e funcionais
- ✅ Integração com backend Spring Boot
- ✅ Design responsivo
- ✅ Auto-refresh inteligente
- ✅ Feedback visual (toasts)
- ✅ Animações suaves
- ✅ Fonte IBM Plex Sans
- ✅ Cores do projeto (Azul/Verde)
- ✅ Acessibilidade para idosos
- ✅ Standalone components
- ✅ Estrutura pronta para WebSockets

## 🚧 Próximas Melhorias

- [ ] Integração com WebSockets
- [ ] Sistema de múltiplos guichês
- [ ] Relatórios e estatísticas
- [ ] Som ao chamar ficha
- [ ] Testes unitários
- [ ] Testes E2E
- [ ] PWA (Progressive Web App)
- [ ] Dark mode

## Desenvolvimento

Este projeto possui foco em:
- **Simplicidade**: Código limpo e fácil de entender
- **Manutenibilidade**: Estrutura organizada
- **Acessibilidade**: Interface clara para idosos
- **Performance**: Auto-refresh otimizado
- **Escalabilidade**: Pronto para novos recursos

---

**Clínica** - Sistema Pigeon Frontend
