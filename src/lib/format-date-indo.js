/**
 * Format tanggal ke format Indonesia.
 *
 * Contoh:
 * formatDateIndo('2026-11-28')
 * => "28 November 2026"
 *
 * formatDateIndo('2026-11-28', 'full')
 * => "Sabtu, 28 November 2026"
 *
 * formatDateIndo('2026-11-28', { format: 'short' })
 * => "28 Nov 2026"
 *
 * formatDateIndo('2026-11-28', { format: 'fullShort' })
 * => "Sabtu, 28 Nov 2026"
 *
 * formatDateIndo(new Date(), { includeTime: true })
 * => "29 November 2026 14:30"
 */

const DAYS = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

const MONTHS_FULL = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

const DATE_TIME_WITH_TZ_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/i;

const DATE_TIME_LOCAL_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?$/;

const DEFAULT_OPTIONS = {
  format: 'long',
  includeTime: false,
  timeStyle: 'short',
  fallback: '-',
};

export function formatDateIndo(value, options = {}) {
  if (typeof options === 'string') {
    options = {
      format: options,
    };
  }

  const config = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  const date = parseDate(value);

  if (!date) {
    return config.fallback;
  }

  const formattedDate = buildDate(date, config.format);

  if (!config.includeTime) {
    return formattedDate;
  }

  return `${formattedDate} ${formatTime(date, config.timeStyle)}`;
}

export function formatDateIndoShort(value, options = {}) {
  return formatDateIndo(value, {
    ...options,
    format: 'short',
  });
}

export function formatDateIndoFull(value, options = {}) {
  return formatDateIndo(value, {
    ...options,
    format: 'full',
  });
}

function buildDate(date, format) {
  const day = date.getDate();
  const monthIndex = date.getMonth();
  const year = date.getFullYear();
  const dayName = DAYS[date.getDay()];

  switch (format) {
    case 'short':
      return `${day} ${MONTHS_SHORT[monthIndex]} ${year}`;

    case 'full':
      return `${dayName}, ${day} ${MONTHS_FULL[monthIndex]} ${year}`;

    case 'full-short':
    case 'fullShort':
      return `${dayName}, ${day} ${MONTHS_SHORT[monthIndex]} ${year}`;

    case 'numeric':
      return `${pad(day)}/${pad(monthIndex + 1)}/${year}`;

    case 'long':
    default:
      return `${day} ${MONTHS_FULL[monthIndex]} ${year}`;
  }
}

function formatTime(date, timeStyle) {
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  if (timeStyle === 'long') {
    const seconds = pad(date.getSeconds());

    return `${hours}:${minutes}:${seconds}`;
  }

  return `${hours}:${minutes}`;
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

  const dateOnly = text.match(DATE_ONLY_REGEX);

  if (dateOnly) {
    return createDateFromParts({
      year: dateOnly[1],
      month: dateOnly[2],
      day: dateOnly[3],
    });
  }

  if (DATE_TIME_WITH_TZ_REGEX.test(text)) {
    const date = new Date(text);

    return isValidDate(date) ? date : null;
  }

  const dateTimeLocal = text.match(DATE_TIME_LOCAL_REGEX);

  if (dateTimeLocal) {
    return createDateFromParts({
      year: dateTimeLocal[1],
      month: dateTimeLocal[2],
      day: dateTimeLocal[3],
      hour: dateTimeLocal[4],
      minute: dateTimeLocal[5],
      second: dateTimeLocal[6],
    });
  }

  const fallbackDate = new Date(text);

  return isValidDate(fallbackDate) ? fallbackDate : null;
}

function createDateFromParts({
  year,
  month,
  day,
  hour = 0,
  minute = 0,
  second = 0,
}) {
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);
  const h = Number(hour || 0);
  const mi = Number(minute || 0);
  const s = Number(second || 0);

  const values = [y, m, d, h, mi, s];

  if (values.some((value) => !Number.isFinite(value))) {
    return null;
  }

  const date = new Date(y, m - 1, d, h, mi, s, 0);

  if (!isValidDate(date)) {
    return null;
  }

  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }

  return date;
}

function isValidDate(date) {
  return date instanceof Date && !Number.isNaN(date.getTime());
}

function pad(value) {
  return String(value).padStart(2, '0');
}

export default formatDateIndo;