/**
 * Kumpulan fungsi validasi form.
 *
 * Fokus:
 * - validasi email
 * - validasi password
 * - validasi input numeric
 * - validasi required
 * - validasi file upload
 * - validasi form secara sederhana
 *
 * Semua fungsi validasi mengembalikan object:
 * {
 *   valid: boolean,
 *   message: string
 * }
 */

const DEFAULT_FILE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp'];
const DEFAULT_MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

export function validateRequired(value, options = {}) {
  const { message } = options;

  if (isEmpty(value)) {
    return fail(message || 'Input wajib diisi.');
  }

  return pass();
}

export function validateEmail(value, options = {}) {
  const { required = true, message } = options;

  if (isEmpty(value)) {
    if (!required) {
      return pass();
    }

    return fail(message || 'Email wajib diisi.');
  }

  if (!isEmail(value)) {
    return fail(message || 'Format email tidak valid.');
  }

  return pass();
}

export function validatePassword(value, options = {}) {
  const {
    required = true,
    minLength,
    maxLength,
    min,
    max,
    requireUppercase = false,
    requireLowercase = false,
    requireNumber = false,
    requireSymbol = false,
    message,
  } = options;

  if (isEmpty(value)) {
    if (!required) {
      return pass();
    }

    return fail(message || 'Password wajib diisi.');
  }

  const text = String(value);

  const finalMinLength = minLength ?? min ?? 8;
  const finalMaxLength = maxLength ?? max ?? null;

  if (finalMinLength && text.length < finalMinLength) {
    return fail(message || `Password minimal ${finalMinLength} karakter.`);
  }

  if (finalMaxLength && text.length > finalMaxLength) {
    return fail(message || `Password maksimal ${finalMaxLength} karakter.`);
  }

  if (requireUppercase && !/[A-Z]/.test(text)) {
    return fail(message || 'Password harus mengandung huruf besar.');
  }

  if (requireLowercase && !/[a-z]/.test(text)) {
    return fail(message || 'Password harus mengandung huruf kecil.');
  }

  if (requireNumber && !/\d/.test(text)) {
    return fail(message || 'Password harus mengandung angka.');
  }

  if (requireSymbol && !/[^A-Za-z0-9\s]/.test(text)) {
    return fail(message || 'Password harus mengandung simbol.');
  }

  return pass();
}

export function validateNumeric(value, options = {}) {
  const {
    required = true,
    allowDecimal = false,
    allowNegative = false,
    min = null,
    max = null,
    message,
  } = options;

  if (isEmpty(value)) {
    if (!required) {
      return pass();
    }

    return fail(message || 'Input wajib diisi.');
  }

  if (!isNumeric(value, { allowDecimal, allowNegative })) {
    const defaultMessage = allowDecimal
      ? 'Input harus berupa angka.'
      : 'Input harus berupa bilangan bulat.';

    return fail(message || defaultMessage);
  }

  const numberValue = normalizeNumber(value);

  const minNumber = toNumberOrNull(min);
  const maxNumber = toNumberOrNull(max);

  if (minNumber !== null && numberValue < minNumber) {
    return fail(message || `Nilai minimal ${minNumber}.`);
  }

  if (maxNumber !== null && numberValue > maxNumber) {
    return fail(message || `Nilai maksimal ${maxNumber}.`);
  }

  return pass();
}

export function validateFileUpload(file, options = {}) {
  const {
    required = true,
    allowedExtensions = DEFAULT_FILE_EXTENSIONS,
    allowedMimeTypes = [],
    maxSizeBytes = DEFAULT_MAX_FILE_SIZE,
    message,
  } = options;

  if (isEmptyFile(file)) {
    if (!required) {
      return pass();
    }

    return fail(message || 'File wajib diunggah.');
  }

  const fileName = getFileName(file, options);
  const mimeType = getFileMimeType(file, options);
  const fileSize = getFileSize(file, options);

  if (
    Array.isArray(allowedExtensions) &&
    allowedExtensions.length > 0 &&
    !isAllowedFileExtension(fileName, allowedExtensions)
  ) {
    return fail(
      message ||
        `Format file tidak diizinkan. Format yang diperbolehkan: ${allowedExtensions.join(', ')}.`
    );
  }

  if (
    Array.isArray(allowedMimeTypes) &&
    allowedMimeTypes.length > 0 &&
    !isAllowedMimeType(mimeType, allowedMimeTypes)
  ) {
    return fail(message || 'Tipe MIME file tidak diizinkan.');
  }

  const maxFileSize = toNumberOrNull(maxSizeBytes);

  if (maxFileSize !== null && fileSize > maxFileSize) {
    return fail(
      message || `Ukuran file terlalu besar. Maksimal ${formatBytes(maxFileSize)}.`
    );
  }

  return pass();
}

export function validateForm(data, rules) {
  const errors = {};

  if (!rules || typeof rules !== 'object') {
    return {
      valid: true,
      errors,
    };
  }

  for (const field of Object.keys(rules)) {
    const value = data?.[field];
    const fieldRules = Array.isArray(rules[field]) ? rules[field] : [rules[field]];

    for (const rule of fieldRules) {
      let result;

      if (typeof rule === 'function') {
        result = rule(value, data);
      } else {
        result = rule;
      }

      if (result === false) {
        errors[field] = 'Input tidak valid.';
        break;
      }

      if (result && result.valid === false) {
        errors[field] = result.message || 'Input tidak valid.';
        break;
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function isEmail(value) {
  if (isEmpty(value)) {
    return false;
  }

  const text = String(value).trim();

  if (!text.includes('@')) {
    return false;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(text);
}

export function isPassword(value, options = {}) {
  return validatePassword(value, options).valid;
}

export function isNumeric(value, options = {}) {
  const { allowDecimal = false, allowNegative = false } = options;

  if (isEmpty(value)) {
    return false;
  }

  const text = String(value).trim();

  if (allowDecimal) {
    if (allowNegative) {
      return /^-?\d+([.,]\d+)?$/.test(text);
    }

    return /^\d+([.,]\d+)?$/.test(text);
  }

  if (allowNegative) {
    return /^-?\d+$/.test(text);
  }

  return /^\d+$/.test(text);
}

export function isEmpty(value) {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === 'string') {
    return value.trim() === '';
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
}

export function isEmptyFile(file) {
  if (!file) {
    return true;
  }

  if (typeof file === 'string') {
    return file.trim() === '';
  }

  if (isBuffer(file)) {
    return file.length === 0;
  }

  if (file instanceof Uint8Array) {
    return file.length === 0;
  }

  if (typeof file === 'object') {
    const fileName = file?.name || file?.originalname || file?.filename || '';
    const fileSize = Number(file?.size ?? 0);

    return !fileName && fileSize === 0;
  }

  return false;
}

export function isAllowedFileExtension(fileName, allowedExtensions = []) {
  if (!fileName) {
    return false;
  }

  const extensions = normalizeExtensions(allowedExtensions);

  if (extensions.length === 0) {
    return false;
  }

  const text = String(fileName);

  if (!text.includes('.')) {
    return false;
  }

  const ext = text.split('.').pop().toLowerCase();

  return extensions.includes(ext);
}

export function isAllowedMimeType(mimeType, allowedMimeTypes = []) {
  if (!mimeType) {
    return false;
  }

  const types = normalizeList(allowedMimeTypes);

  if (types.length === 0) {
    return false;
  }

  const currentType = String(mimeType).toLowerCase();

  return types.some((allowedType) => {
    if (allowedType.endsWith('/*')) {
      const prefix = allowedType.slice(0, -1);

      return currentType.startsWith(prefix);
    }

    return currentType === allowedType;
  });
}

function pass(message = 'Valid.') {
  return {
    valid: true,
    message,
  };
}

function fail(message = 'Tidak valid.') {
  return {
    valid: false,
    message,
  };
}

function normalizeNumber(value) {
  const text = String(value).trim().replace(',', '.');

  return Number(text);
}

function toNumberOrNull(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return null;
  }

  return parsed;
}

function normalizeExtensions(extensions) {
  return normalizeList(extensions).map((ext) =>
    ext.replace(/^\./, '').toLowerCase()
  );
}

function normalizeList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim().toLowerCase()).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
  }

  return [];
}

function getFileName(file, options = {}) {
  return (
    options.fileName ||
    file?.name ||
    file?.originalname ||
    file?.filename ||
    ''
  );
}

function getFileMimeType(file, options = {}) {
  return options.mimeType || file?.type || file?.mimetype || '';
}

function getFileSize(file, options = {}) {
  if (options.fileSize !== null && options.fileSize !== undefined) {
    return Number(options.fileSize) || 0;
  }

  if (file?.size !== null && file?.size !== undefined) {
    return Number(file.size) || 0;
  }

  if (isBuffer(file)) {
    return file.length;
  }

  if (file instanceof Uint8Array) {
    return file.length;
  }

  return 0;
}

function isBuffer(value) {
  return typeof Buffer !== 'undefined' && Buffer.isBuffer(value);
}

function formatBytes(bytes) {
  const value = Number(bytes) || 0;

  if (value === 0) {
    return '0 Byte';
  }

  const sizes = ['Byte', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.floor(Math.log(value) / Math.log(1024));
  const size = Number((value / Math.pow(1024, index)).toFixed(2));

  return `${size} ${sizes[index]}`;
}

const validators = {
  validateRequired,
  validateEmail,
  validatePassword,
  validateNumeric,
  validateFileUpload,
  validateForm,
  isEmail,
  isPassword,
  isNumeric,
  isEmpty,
  isEmptyFile,
  isAllowedFileExtension,
  isAllowedMimeType,
};

export default validators;