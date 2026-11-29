/**
 * Generate string acak untuk id sementara, kode referensi, atau nama file.
 *
 * Contoh:
 * generateRandomId()
 * => "aB3dF9xK"
 *
 * generateRandomId(12)
 * => "k9Lm2Pq8Rs4T"
 *
 * generateRandomId(6, { numeric: true })
 * => "483920"
 *
 * generateRandomId(10, { prefix: 'ORDER-' })
 * => "ORDER-aB3dF9xK2Q"
 *
 * generateRandomId(8, { timestamp: true })
 * => "m5x9k2aB3dF9xK"
 */

const DEFAULT_CHARACTER_SET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

const READABLE_CHARACTER_SET =
  '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';

const NUMERIC_CHARACTER_SET = '0123456789';

const DEFAULT_LENGTH = 8;
const MAX_LENGTH = 1024;

export function generateRandomId(length = DEFAULT_LENGTH, options = {}) {
  if (typeof options === 'string') {
    options = {
      prefix: options,
    };
  }

  const config = {
    numeric: false,
    readable: false,
    characters: null,
    prefix: '',
    suffix: '',
    timestamp: false,
    ...options,
  };

  const characters = resolveCharacters(config);
  const randomLength = normalizeLength(length ?? config.length);

  let id = generateRandomString(randomLength, characters);

  if (config.timestamp) {
    id = `${Date.now().toString(36)}-${id}`;
  }

  const prefix = config.prefix ? String(config.prefix) : '';
  const suffix = config.suffix ? String(config.suffix) : '';

  return `${prefix}${id}${suffix}`;
}

export function generateRandomFileName(extension = '', options = {}) {
  const cleanExtension = String(extension ?? '')
    .trim()
    .replace(/^\./, '');

  const baseName = generateRandomId(12, {
    timestamp: true,
    ...options,
  });

  if (!cleanExtension) {
    return baseName;
  }

  return `${baseName}.${cleanExtension}`;
}

function resolveCharacters(config) {
  let characters = '';

  if (config.characters) {
    characters = Array.isArray(config.characters)
      ? config.characters.join('')
      : String(config.characters);
  } else if (config.numeric) {
    characters = NUMERIC_CHARACTER_SET;
  } else if (config.readable) {
    characters = READABLE_CHARACTER_SET;
  } else {
    characters = DEFAULT_CHARACTER_SET;
  }

  const characterArray = Array.from(characters).filter(Boolean);

  if (characterArray.length === 0) {
    return Array.from(DEFAULT_CHARACTER_SET);
  }

  return characterArray;
}

function generateRandomString(length, characters) {
  let result = '';
  const randomValues = getRandomValues(length);

  for (let i = 0; i < length; i += 1) {
    const value =
      randomValues[i] ?? Math.floor(Math.random() * 0xffffffff);

    result += characters[value % characters.length];
  }

  return result;
}

function getRandomValues(length) {
  if (
    globalThis.crypto &&
    typeof globalThis.crypto.getRandomValues === 'function'
  ) {
    return globalThis.crypto.getRandomValues(new Uint32Array(length));
  }

  return Array.from({ length }, () =>
    Math.floor(Math.random() * 0xffffffff)
  );
}

function normalizeLength(value) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return DEFAULT_LENGTH;
  }

  return Math.max(1, Math.min(MAX_LENGTH, Math.floor(parsed)));
}

export default generateRandomId;