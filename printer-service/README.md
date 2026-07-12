# Pigeon Printer Service (Local)

Serviço Node.js para impressão silenciosa de fichas geradas pelo Pigeon.

## Instalação

1. Abra um terminal na pasta `printer-service`:
```bash
cd c:\Projetos\pigeon\printer-service
```
2. Instale dependências:
```bash
npm install
```

> Observação: o pacote `puppeteer` fará o download do Chromium; isso é necessário para gerar o PDF da ficha.

## Execução

Inicie o serviço:
```bash
npm start
```

Por padrão o serviço roda na porta `4000` e expõe:
- `POST /print` : imprime um HTML recebido no body `{ html: "<html>...</html>", options?: {...} }`
  - `options` (opcional):
    - `pdf` (opções passadas ao Puppeteer page.pdf): `{ width: '80mm', height: '200mm', margin: { top:'2mm', ... } }` (padrão para cupom fiscal)
    - `print` (opções passadas ao `pdf-to-printer`): `{ printer: 'NOME_DA_IMPRESSORA', copies: 1, scale: 100 }`
- `GET /printers` : lista impressoras disponíveis no sistema

## Uso (exemplo de requisição)

Impressão mínima (usa padrão 80mm):
```bash
curl -X POST http://localhost:4000/print -H "Content-Type: application/json" -d '{"html":"<h1>TICKET</h1>"}'
```

Impressão com opções (especificando largura/altura e impressora):
```bash
curl -X POST http://localhost:4000/print -H "Content-Type: application/json" -d '{"html":"<h1>TICKET</h1>", "options": { "pdf": { "width": "80mm", "height": "200mm" }, "print": { "printer": "EPSON_TM_T20" } } }'
```

## Observações

- O padrão de impressão foi ajustado para formato de cupom fiscal (80mm de largura). Esta largura é compatível com a maioria das impressoras térmicas 80mm.
- Para adaptar estilos de fonte, use unidades físicas (mm) em CSS (e.g., `font-size: 3mm`) para alcançar aproximação com fontes do equipamento (Fonte A ≈ 3mm de altura, Fonte B ≈ 2.13mm de altura).
- Em Windows/Linux, verifique se a impressora é suportada pelo `pdf-to-printer` e se os drivers estão instalados.
