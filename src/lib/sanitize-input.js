/**
 * Sanitasi input untuk mengurangi risiko:
 * - XSS / script injection
 * - karakter berbahaya
 * - pola SQL injection sederhana
 *
 * Catatan penting:
 * Untuk SQL injection, sanitasi saja tidak cukup.
 * Tetap gunakan:
 * - parameterized query
 * - prepared statement
 * - ORM/query builder yang aman
 *
 * Fungsi ini cocok sebagai lapisan tambahan, bukan pengganti keamanan utama.
 */

const DEFAULT_OPTIONS = {
  target: 'text',
  trim: true,
  maxLength: null,
  removeControlChars: true,
  removeSqlPatterns: false,
  fallback: '',
};

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '`': '&#x60;',
};

export function sanitizeInput(value, options = {}) {
  const config = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  let text = normalizeValue(value);

  if (text === '') {
    return config.fallback;
  }

  if (config.trim) {
    text = text.trim();
  }

  if (config.maxLength) {
    const maxLength = Number(config.maxLength);

    if (Number.isFinite(maxLength) && maxLength > 0) {
      text = text.slice(0, maxLength);
    }
  }

  if (config.removeControlChars) {
    text = removeControlCharacters(text);
  }

  if (config.target === 'sql') {
    return sanitizeSqlText(text);
  }

  if (config.target === 'url') {
    return sanitizeUrlText(text);
  }

  if (config.target === 'html') {
    return sanitizeHtmlText(text);
  }

  if (config.removeSqlPatterns) {
    text = removeSqlInjectionPatterns(text);
  }

  return escapeHtml(text);
}

export function sanitizeText(value, options = {}) {
  return sanitizeInput(value, {
    target: 'text',
    ...options,
  });
}

export function sanitizeHtml(value, options = {}) {
  return sanitizeInput(value, {
    target: 'html',
    ...options,
  });
}

export function sanitizeUrl(value, options = {}) {
  return sanitizeInput(value, {
    target: 'url',
    ...options,
  });
}

export function sanitizeSqlInput(value, options = {}) {
  return sanitizeInput(value, {
    target: 'sql',
    ...options,
  });
}

export function sanitizeObject(value, options = {}, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'string') {
      return sanitizeInput(value, options);
    }

    return value;
  }

  if (seen.has(value)) {
    return seen.get(value);
  }

  if (Array.isArray(value)) {
    const result = [];

    seen.set(value, result);

    for (const item of value) {
      if (typeof item === 'string') {
        result.push(sanitizeInput(item, options));
      } else {
        result.push(sanitizeObject(item, options, seen));
      }
    }

    return result;
  }

  if (!isPlainObject(value)) {
    return value;
  }

  const result = {};

  seen.set(value, result);

  for (const [key, val] of Object.entries(value)) {
    if (typeof val === 'string') {
      result[key] = sanitizeInput(val, options);
    } else {
      result[key] = sanitizeObject(val, options, seen);
    }
  }

  return result;
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"'`]/g, (char) => {
    return HTML_ESCAPES[char];
  });
}

function normalizeValue(value) {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  ) {
    return String(value);
  }

  return '';
}

function removeControlCharacters(text) {
  return text.replace(
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,
    ''
  );
}

function sanitizeSqlText(text) {
  let result = text;

  result = result.replace(/\0/g, '');

  result = result.replace(/--.*$/gm, '');

  result = result.replace(/\/\*[\s\S]*?\*\//g, '');

  result = result.replace(/;/g, '');

  result = result.replace(/'/g, "''");

  return result;
}

function sanitizeUrlText(text) {
  let result = text;

  if (/^(javascript|vbscript|data:text\/html)/i.test(result)) {
    return '';
  }

  result = result.replace(/javascript:/gi, '');
  result = result.replace(/vbscript:/gi, '');
  result = result.replace(/data:text\/html/gi, '');

  return result;
}

function sanitizeHtmlText(text) {
  let result = text;

  result = result.replace(
    /<script\b[^>]*>[\s\S]*?<\/script>/gi,
    ''
  );

  result = result.replace(
    /<style\b[^>]*>[\s\S]*?<\/style>/gi,
    ''
  );

  result = result.replace(
    /<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi,
    ''
  );

  result = result.replace(
    /<object\b[^>]*>[\s\S]*?<\/object>/gi,
    ''
  );

  result = result.replace(
    /<embed\b[^>]*>[\s\S]*?<\/embed>/gi,
    ''
  );

  result = result.replace(
    /on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,
    ''
  );

  result = result.replace(/javascript:/gi, '');
  result = result.replace(/vbscript:/gi, '');
  result = result.replace(/data:text\/html/gi, '');

  result = result.replace(/<[^>]*>/g, '');

  return result.trim();
}

function removeSqlInjectionPatterns(text) {
  let result = text;

  result = result.replace(/\0/g, '');

  result = result.replace(/--.*$/gm, '');

  result = result.replace(/\/\*[\s\S]*?\*\//g, '');

  result = result.replace(/;/g, ' ');

  result = result.replace(
    /\b(union\s+(all\s+)?select|insert\s+into|delete\s+from|drop\s+(table|database|schema)|alter\s+table|truncate\s+table|xp_cmdshell|sp_executesql)\b/gi,
    ' '
  );

  result = result.replace(
    /\bselect\s+[\s\S]+?\s+from\b/gi,
    ' '
  );

  result = result.replace(
    /\bupdate\s+[\s\S]+?\s+set\b/gi,
    ' '
  );

  result = result.replace(
    /\b(exec|execute)\s*\(/gi,
    ' '
  );

  return result;
}

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]';
}

export default sanitizeInput;