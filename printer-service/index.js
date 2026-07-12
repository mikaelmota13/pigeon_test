const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { printHtml, listPrinters } = require('./printService');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: '*' }));
app.use(bodyParser.json({ limit: '2mb' }));

app.get('/', (req, res) => {
  res.send('Pigeon Printer Service - OK');
});

app.post('/print', async (req, res) => {
  try {
    const { html, options } = req.body;
    if (!html) return res.status(400).json({ error: 'Campo "html" é obrigatório.' });

    // options: { pdf: { width, height, margin, ... }, print: { printer, copies, ... } }
    await printHtml(html, options || {});
    return res.json({ status: 'ok' });
  } catch (err) {
    console.error('Erro ao imprimir:', err);
    return res.status(500).json({ error: String(err) });
  }
});

// Health + info
app.get('/info', (req, res) => {
  res.json({ service: 'pigeon-printer-service', version: '1.0.0', defaultPaperWidth: '80mm' });
});

app.get('/printers', async (req, res) => {
  try {
    const printers = await listPrinters();
    return res.json(printers);
  } catch (err) {
    console.error('Erro ao listar impressoras:', err);
    return res.status(500).json({ error: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`Pigeon Printer Service rodando na porta ${PORT}`);
});
