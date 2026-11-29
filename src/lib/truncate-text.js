/**
 * Potong teks panjang dan tambahkan suffix, default titik tiga.
 *
 * Contoh:
 * truncateText('Ini teks yang sangat panjang sekali', 15)
 * => "Ini teks yang..."
 *
 * truncateText('Deskripsi produk', 50)
 * => "Deskripsi produk"
 */

const DEFAULT_OPTIONS = {
  suffix: '...',
  wordBoundary: false,
  trim: true,
  fallback: '',
};

export function truncateText(text, maxLength, options = {}) {
  if (typeof maxLength === 'object' && maxLength !== null) {
    options = maxLength;
    maxLength = options.maxLength;
  }

  const config = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  if (text === null || text === undefined) {
    return config.fallback;
  }

  let result = String(text);

  if (config.trim) {
    result = result.trim();
  }

  const limit = Number(maxLength);

  if (!Number.isFinite(limit) || limit <= 0) {
    return result;
  }

  if (result.length <= limit) {
    return result;
  }

  const suffix = String(config.suffix ?? '');

  if (limit <= suffix.length) {
    return suffix.slice(0, limit);
  }

  const cutLength = limit - suffix.length;

  result = result.slice(0, cutLength);

  if (config.wordBoundary) {
    const lastSpace = result.lastIndexOf(' ');

    if (lastSpace > 0) {
      result = result.slice(0, lastSpace);
    }
  }

  result = result.trimEnd();

  return result + suffix;
}

export function truncateTextByWords(text, maxLength, options = {}) {
  return truncateText(text, maxLength, {
    wordBoundary: true,
    ...options,
  });
}

export default truncateText;