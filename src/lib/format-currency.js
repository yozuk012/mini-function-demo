/**
 * Format angka menjadi format Rupiah.
 *
 * Contoh:
 * formatCurrency(4000)           => "Rp. 4.000"
 * formatCurrency(1500000)        => "Rp. 1.500.000"
 * formatCurrency("4000")         => "Rp. 4.000"
 * formatCurrency(4000, 2)        => "Rp. 4.000,00"
 * formatCurrency(-4000)          => "-Rp. 4.000"
 * formatCurrency(null, { fallback: "-" }) => "-"
 */

const DEFAULT_OPTIONS = {
  symbol: 'Rp.',
  locale: 'id-ID',
  decimalDigits: 0,
  spaceBetweenSymbolAndAmount: true,
  fallback: null,
};

export function formatCurrency(value, options = {}) {
  if (typeof options === 'number') {
    options = {
      decimalDigits: options,
    };
  }

  const config = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  const amount = parseAmount(value);

  if (amount === null) {
    if (config.fallback !== null && config.fallback !== undefined) {
      return config.fallback;
    }

    return formatAmount(0, config);
  }

  return formatAmount(amount, config);
}

function formatAmount(amount, config) {
  const isNegative = amount < 0;
  const absoluteAmount = Math.abs(amount);

  const decimalDigits =
    Number.isInteger(config.decimalDigits) && config.decimalDigits >= 0
      ? config.decimalDigits
      : 0;

  const locale = config.locale || 'id-ID';

  const formattedNumber = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimalDigits,
    maximumFractionDigits: decimalDigits,
  }).format(absoluteAmount);

  const symbol = config.symbol ?? '';
  const space = symbol && config.spaceBetweenSymbolAndAmount ? ' ' : '';
  const sign = isNegative ? '-' : '';

  return `${sign}${symbol}${space}${formattedNumber}`;
}

function parseAmount(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === 'bigint') {
    return Number(value);
  }

  if (typeof value !== 'string') {
    return null;
  }

  let text = value.trim().replace(/[^\d.,-]/g, '');

  if (!text) {
    return null;
  }

  const isNegative = text.startsWith('-');

  text = text.replace(/-/g, '');

  const lastDot = text.lastIndexOf('.');
  const lastComma = text.lastIndexOf(',');

  if (lastDot !== -1 && lastComma !== -1) {
    if (lastDot > lastComma) {
      // Format seperti 1,000.50
      text = text.replace(/,/g, '');
    } else {
      // Format seperti 1.000,50
      text = text.replace(/\./g, '').replace(',', '.');
    }
  } else if (lastComma !== -1) {
    if (/,\d{1,2}$/.test(text)) {
      // Format desimal dengan koma, contoh: 4,5 atau 4,50
      text = text.replace(',', '.');
    } else {
      // Format ribuan dengan koma, contoh: 1,000
      text = text.replace(/,/g, '');
    }
  } else if (lastDot !== -1) {
    const dotParts = text.split('.');

    if (dotParts.length > 2) {
      // Format ribuan dengan titik, contoh: 1.000.000
      text = text.replace(/\./g, '');
    } else if (/\.\d{3}$/.test(text)) {
      // Format ribuan dengan titik, contoh: 4.000
      text = text.replace(/\./g, '');
    } else {
      // Format desimal dengan titik, contoh: 4.5
      text = text;
    }
  }

  const parsed = Number(text);

  if (!Number.isFinite(parsed)) {
    return null;
  }

  return isNegative ? -parsed : parsed;
}

export default formatCurrency;