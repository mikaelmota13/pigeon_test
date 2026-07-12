const puppeteer = require('puppeteer');
const { print, getPrinters } = require('pdf-to-printer');
const fs = require('fs');
const path = require('path');
const os = require('os');

async function htmlToPdfBuffer(html, pdfOptions = {}) {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    // Defaults for receipt (cupom fiscal) 80mm width
    const defaults = {
      width: '80mm',
      height: '200mm', // tall enough for most receipts
      printBackground: true,
      margin: { top: '2mm', bottom: '2mm', left: '2mm', right: '2mm' }
    };

    const pdfOptionsFinal = Object.assign({}, defaults, pdfOptions);

    const pdfBuffer = await page.pdf(pdfOptionsFinal);
    return pdfBuffer;
  } finally {
    await browser.close();
  }
}

async function printHtml(html, options = {}) {
  // options: { pdf: { width, height, margin, ... }, print: { printer, copies, scale, ... } }
  const pdfOpts = options.pdf || {};
  const printOpts = options.print || {};

  const buffer = await htmlToPdfBuffer(html, pdfOpts);
  const tmpFile = path.join(os.tmpdir(), `pigeon-ticket-${Date.now()}.pdf`);
  fs.writeFileSync(tmpFile, buffer);

  try {
    // printOpts can include { printer: 'Nome da impressora', scale: 100, copies: 1 }
    await print(tmpFile, printOpts);
  } finally {
    try { fs.unlinkSync(tmpFile); } catch (e) { /* ignore */ }
  }
}

async function listPrinters() {
  return await getPrinters();
}

module.exports = { htmlToPdfBuffer, printHtml, listPrinters };
