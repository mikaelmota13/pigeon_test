# Modelo de Dados

> Observação: por padrão o Pigeon armazena dados em memória (implementação simples). Para persistência, adicionar um banco e migrations.

## Entidades principais

### Ficha
- `numero` (string) — identificador legível (ex.: "N001", "P002")
- `tipo` (enum) — `NORMAL` | `PREFERENCIAL`
- `tipoDescricao` (string) — texto amigável (opcional)
- `dataHoraGeracao` (ISO timestamp)
- `chamada` (boolean) — true se já foi chamada/atendida
- `posicaoNaFila` (number) — posição atual (opcional)

### TipoFila (enum)
- `NORMAL`
- `PREFERENCIAL`

## Constraints / Observações
- Sem esquema persistente por enquanto; se migrar para um DB relacional, `numero` pode ser chave natural com índice único.
- Ao introduzir persistência, implementar migrations, índices em `numero` e `tipo` para consultas rápidas.

## Migrações
- Atualmente não aplicável. Para DB, usar Flyway / Liquibase (ex.: `migrations/V1__create_tables.sql`).
