/**
 * Ubah teks menjadi slug yang aman untuk URL.
 *
 * Contoh:
 * slugify('Baju Kemeja Pria!')
 * => "baju-kemeja-pria"
 *
 * slugify('Halo Dunia 123')
 * => "halo-dunia-123"
 *
 * slugify('  Produk   Terbaru!!  ')
 * => "produk-terbaru"
 */

const DEFAULT_OPTIONS = {
  separator: '-',
  lowercase: true,
  maxLength: null,
  fallback: '',
};

export function slugify(text, options = {}) {
  if (typeof options === 'string') {
    options = {
      separator: options,
    };
  }

  const config = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  if (text === null || text === undefined) {
    return config.fallback;
  }

  let slug = String(text);

  slug = slug.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

  if (config.lowercase) {
    slug = slug.toLowerCase();
  }

  slug = slug.replace(/[^\p{L}\p{N}\s-]/gu, '');

  const separator =
    config.separator === '' ? '' : String(config.separator ?? '-');

  if (separator) {
    slug = slug.replace(/[\s_]+/g, separator);

    const escapedSeparator = escapeRegExp(separator);

    slug = slug.replace(
      new RegExp(`${escapedSeparator}+`, 'g'),
      separator
    );

    slug = slug.replace(
      new RegExp(`^${escapedSeparator}+|${escapedSeparator}+$`, 'g'),
      ''
    );
  } else {
    slug = slug.replace(/[\s_]+/g, '');
  }

  if (config.maxLength) {
    slug = truncateSlug(slug, config.maxLength, separator);
  }

  return slug || config.fallback;
}

function truncateSlug(slug, maxLength, separator) {
  const limit = Number(maxLength);

  if (!Number.isFinite(limit) || limit <= 0) {
    return slug;
  }

  if (slug.length <= limit) {
    return slug;
  }

  let result = slug.slice(0, limit);

  if (!separator) {
    return result;
  }

  if (result.endsWith(separator)) {
    result = result.slice(0, -separator.length);
  }

  const lastSeparator = result.lastIndexOf(separator);

  if (lastSeparator > 0) {
    result = result.slice(0, lastSeparator);
  }

  return result;
}

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default slugify;