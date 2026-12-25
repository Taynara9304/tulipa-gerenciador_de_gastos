/**
 * Padroniza nomes de produtos vindos de NFC-e (cheios de siglas e cortados)
 * para nomes limpos e legíveis ao usuário, e gera uma chave normalizada
 * para evitar que o mesmo produto seja cadastrado duplicado na casa.
 */

const ABBREVIATION_MAP = {
  // Alimentos
  'ARR': 'Arroz',
  'ARZ': 'Arroz',
  'PARB': 'Parboilizado',
  'PARAB': 'Parboilizado',
  'FEIJ': 'Feijão',
  'MAC': 'Macarrão',
  'ACUC': 'Açúcar',
  'REF': 'Refinado',
  'CRIS': 'Cristal',
  'OL': 'Óleo',
  'AZ': 'Azeite',
  'EXT': 'Extrato',
  'TOM': 'Tomate',
  'MOL': 'Molho',
  'FAR': 'Farinha',
  'TRIG': 'Trigo',
  'MAND': 'Mandioca',
  'LEIT': 'Leite',
  'INT': 'Integral',
  'DESN': 'Desnatado',
  'SEMI': 'Semidesnatado',
  'COND': 'Condensado',
  'CR': 'Creme',
  'QJO': 'Queijo',
  'MUSS': 'Mussarela',
  'PRAT': 'Prato',
  'PRES': 'Presunto',
  'MANT': 'Manteiga',
  'MARG': 'Margarina',
  'IOG': 'Iogurte',
  'REQ': 'Requeijão',
  'PAO': 'Pão',
  'FR': 'Francês',
  'FORM': 'de Forma',
  'BISC': 'Biscoito',
  'BOL': 'Bolacha',
  'CHOC': 'Chocolate',
  'CAF': 'Café',
  'TORR': 'Torrado',
  'SUC': 'Suco',
  'REFR': 'Refrigerante',
  'REFRIG': 'Refrigerante',
  'AG': 'Água',
  'MIN': 'Mineral',
  'CERV': 'Cerveja',
  'FRANG': 'Frango',
  'PEIT': 'Peito',
  'CARN': 'Carne',
  'BOV': 'Bovina',
  'SUI': 'Suína',
  'LING': 'Linguiça',
  'SALS': 'Salsicha',
  'OVOS': 'Ovos',
  'BAT': 'Batata',
  'CEB': 'Cebola',
  'BAN': 'Banana',
  'MACA': 'Maçã',
  'LAR': 'Laranja',
  'LIM': 'Limão',
  // Limpeza e Higiene
  'SAB': 'Sabão',
  'PO': 'em Pó',
  'LIQ': 'Líquido',
  'DET': 'Detergente',
  'AMAC': 'Amaciante',
  'DESINF': 'Desinfetante',
  'AGUA': 'Água',
  'SANIT': 'Sanitária',
  'PAP': 'Papel',
  'HIG': 'Higiênico',
  'TOAL': 'Toalha',
  'CREM': 'Creme',
  'DENT': 'Dental',
  'SHAMP': 'Shampoo',
  'SH': 'Shampoo',
  'CONDIC': 'Condicionador',
  'DESOD': 'Desodorante',
  'SABON': 'Sabonete',
  'ESPONJ': 'Esponja',
  'ALCOOL': 'Álcool',
  // Unidades / embalagens
  'TP': 'Tipo',
  'PCT': 'Pacote',
  'UN': 'Unidade',
  'UND': 'Unidade',
  'CX': 'Caixa',
  'GF': 'Garrafa',
  'LT': 'Lata',
  'BDJ': 'Bandeja',
  'KG': 'kg',
  'GR': 'g',
  'ML': 'ml',
  'L': 'L',
  'TRAD': 'Tradicional',
  'ORIG': 'Original',
  'NAT': 'Natural',
  'ESP': 'Especial',
};

const LOWERCASE_WORDS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'com', 'sem', 'para']);

function normalizeKey(text) {
  return (text || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/(un|und|pct|cx|tp|1|2)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function standardizeProductName(rawName) {
  if (!rawName || typeof rawName !== 'string') return 'Produto sem nome';

  // Remove códigos iniciais ou caracteres estranhos comuns em NFC-e
  let cleaned = rawName
    .replace(/^[0-9\-\s\.\/]+/, '')
    .replace(/[\*\_\|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const tokens = cleaned.split(' ');
  const expanded = tokens.map((token, idx) => {
    const upper = token.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (ABBREVIATION_MAP[upper]) {
      return ABBREVIATION_MAP[upper];
    }
    // Mantém unidades numéricas como 500G, 1KG, 2L padronizadas
    if (/^\d+(G|KG|ML|L)$/i.test(token)) {
      return token.toLowerCase().replace('l', 'L');
    }
    const lower = token.toLowerCase();
    if (idx > 0 && LOWERCASE_WORDS.has(lower)) {
      return lower;
    }
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  });

  // Evita duplicação acidental como "de de" ou "em em"
  const result = expanded
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  return result || 'Produto sem nome';
}

function guessCategorySlug(productName) {
  const k = normalizeKey(productName);
  if (/sabao|detergente|amaciante|desinfetante|sanitaria|esponja|alcool|limpeza|cloro|alvejante/.test(k)) return 'limpeza';
  if (/papel higienico|sabonete|shampoo|condicionador|creme dental|pasta|desodorante|absorvente|escova/.test(k)) return 'higiene';
  if (/remedio|vitamina|dipirona|paracetamol|farmacia|medicamento|band aid/.test(k)) return 'farmacia';
  if (/pao|bolo|salgado|croissant|torrada/.test(k)) return 'padaria';
  if (/leite|queijo|mussarela|presunto|manteiga|margarina|iogurte|requeijao/.test(k)) return 'laticinios';
  if (/carne|frango|peixe|linguica|salsicha|bovina|suina|bife/.test(k)) return 'acougue';
  if (/banana|maca|laranja|limao|tomate|batata|cebola|alface|cenoura|fruta/.test(k)) return 'hortifruti';
  if (/suco|refrigerante|agua mineral|cerveja|vinho|cafe|cha|bebida/.test(k)) return 'bebidas';
  if (/racao|areia|pet|cachorro|gato/.test(k)) return 'pet';
  if (/fralda|lenco|bebe/.test(k)) return 'bebe';
  if (/biscoito|bolacha|chocolate|salgadinho|bala|doce/.test(k)) return 'doces-snacks';
  return 'alimentacao';
}

module.exports = {
  standardizeProductName,
  normalizeKey,
  guessCategorySlug,
};
