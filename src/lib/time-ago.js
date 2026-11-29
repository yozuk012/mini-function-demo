/**
 * Hitung selisih waktu dari sekarang.
 *
 * Contoh:
 * timeAgo(new Date(Date.now() - 5 * 60 * 1000))
 * => "5 menit yang lalu"
 *
 * timeAgo(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000))
 * => "2 hari yang lalu"
 *
 * timeAgo('2026-11-29T09:55:00', {
 *   now: new Date('2026-11-29T10:00:00'),
 * })
 * => "5 menit yang lalu"
 */

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

const DEFAULT_OPTIONS = {
  fallback: '-',
  allowFuture: true,
  showSeconds: true,
  now: null,
};

export function timeAgo(value, options = {}) {
  const config = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  const date = parseDate(value);

  if (!date) {
    return config.fallback;
  }

  const nowDate = parseDate(config.now) || new Date();
  const diffMs = nowDate.getTime() - date.getTime();
  const isFuture = diffMs < 0;
  const absoluteDiffMs = Math.abs(diffMs);

  if (!config.allowFuture && isFuture) {
    return config.fallback;
  }

  const seconds = Math.floor(absoluteDiffMs / 1000);

  if (seconds < 10) {
    return isFuture ? 'sebentar lagi' : 'baru saja';
  }

  if (seconds < 60) {
    if (!config.showSeconds) {
      return buildTimeAgoText(1, 'menit', isFuture);
    }

    return buildTimeAgoText(seconds, 'detik', isFuture);
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return buildTimeAgoText(minutes, 'menit', isFuture);
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return buildTimeAgoText(hours, 'jam', isFuture);
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return buildTimeAgoText(days, 'hari', isFuture);
  }

  const weeks = Math.floor(days / 7);

  if (weeks < 5) {
    return buildTimeAgoText(weeks, 'minggu', isFuture);
  }

  const months = Math.floor(days / 30);

  if (months < 12) {
    return buildTimeAgoText(months, 'bulan', isFuture);
  }

  const years = Math.floor(days / 365);

  return buildTimeAgoText(years, 'tahun', isFuture);
}

function buildTimeAgoText(value, unit, isFuture) {
  const text = `${value} ${unit}`;

  if (isFuture) {
    return `${text} lagi`;
  }

  return `${text} yang lalu`;
}

function parseDate(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (value instanceof Date) {
    return isValidDate(value) ? new Date(value.getTime()) : null;
  }

  if (typeof value === 'number') {
    const date = new Date(value);

    return isValidDate(date) ? date : null;
  }

  if (typeof value !== 'string') {
    return null;
  }

  const text = value.trim();

  if (!text) {
    return null;
  }

  const dateOnlyMatch = text.match(DATE_ONLY_REGEX);

  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);

    const date = new Date(year, month - 1, day, 0, 0, 0, 0);

    if (!isValidDate(date)) {
      return null;
    }

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }

    return date;
  }

  const normalizedText = text.includes(' ')
    ? text.replace(' ', 'T')
    : text;

  const parsedDate = new Date(normalizedText);

  return isValidDate(parsedDate) ? parsedDate : null;
}

function isValidDate(date) {
  return date instanceof Date && !Number.isNaN(date.getTime());
}

export default timeAgo;