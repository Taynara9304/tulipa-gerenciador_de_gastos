const axios = require('axios');
const cheerio = require('cheerio');
const { standardizeProductName, normalizeKey, guessCategorySlug } = require('./productNormalizer');

function parseBRNumber(str) {
  if (!str) return 0;
  const cleaned = String(str)
    .replace(/[^\d,\.]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  return parseFloat(cleaned) || 0;
}

/**
 * Lê a URL real do QR Code de uma NFC-e (padrão Sefaz PR / SP / RJ / etc.)
 * e extrai loja, data, total e itens padronizados.
 */
async function fetchAndParseNfce(qrCodeUrl) {
  if (!qrCodeUrl || !qrCodeUrl.startsWith('http')) {
    throw new Error('URL de QR Code inválida.');
  }

  const response = await axios.get(qrCodeUrl, {
    timeout: 12000,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml',
    },
  });

  const $ = cheerio.load(response.data);

  // Nome do estabelecimento (seletor comum Sefaz PR/SP/RJ)
  const store =
    $('#u20').text().trim() ||
    $('.txtTopo').first().text().trim() ||
    'Estabelecimento';

  const items = [];

  // Padrão tabela Sefaz (tabResult)
  $('#tabResult tr, table tr').each((_, row) => {
    const rawName = $(row).find('.txtTit, .txtTit2').first().text().trim();
    if (!rawName) return;

    const qtyText = $(row).find('.Rqtd').first().text();
    const unitText = $(row).find('.RvlUnit').first().text();
    const totalText = $(row).find('.valor').first().text();

    const quantity = parseBRNumber(qtyText.replace(/qtde\.?:?/i, '')) || 1;
    const unitPrice = parseBRNumber(unitText.replace(/vl\.?\s*unit\.?:?/i, ''));
    const totalPrice = parseBRNumber(totalText) || quantity * unitPrice;

    const cleanName = standardizeProductName(rawName);
    items.push({
      rawName,
      name: cleanName,
      normalizedKey: normalizeKey(cleanName),
      quantity,
      unitPrice: unitPrice || (quantity > 0 ? totalPrice / quantity : 0),
      totalPrice,
      categorySlug: guessCategorySlug(cleanName),
    });
  });

  // Total da nota
  const totalText =
    $('.totalNumb.txtMax').first().text().trim() ||
    $('.txtMax').first().text().trim();
  const parsedTotal = parseBRNumber(totalText);
  const sumItems = items.reduce((acc, i) => acc + i.totalPrice, 0);

  return {
    store,
    date: new Date().toISOString(),
    total: parsedTotal > 0 ? parsedTotal : sumItems,
    items,
    qrCodeUrl,
  };
}

module.exports = { fetchAndParseNfce };
