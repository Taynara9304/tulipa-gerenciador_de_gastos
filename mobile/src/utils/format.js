export const formatCurrency = (value) =>
  (Number(value) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const parseCurrencyInput = (text) => {
  const cleaned = (text || '').replace(/[^\d,]/g, '').replace(',', '.');
  return parseFloat(cleaned) || 0;
};
