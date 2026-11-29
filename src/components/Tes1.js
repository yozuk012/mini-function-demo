'use client';

import { useState, useEffect } from 'react';
import { formatCurrency } from '@/lib/format-currency';
import { formatDateIndo } from '@/lib/format-date-indo';
import { timeAgo } from '@/lib/time-ago';
import { slugify } from '@/lib/slugify';
import { truncateText, truncateTextByWords } from '@/lib/truncate-text';
import { generateRandomId, generateRandomFileName } from '@/lib/generate-random-id';
import {
  sanitizeText,
  sanitizeHtml,
  sanitizeSqlInput,
  sanitizeUrl,
} from '@/lib/sanitize-input';
import { cleanObject } from '@/lib/clean-object';
import {
  validateRequired,
  validateEmail,
  validatePassword,
  validateNumeric,
  validateFileUpload,
} from '@/lib/validators';

function extractError(result) {
  if (!result) return '';
  if (typeof result === 'string') return result;
  if (result.valid === false || result.isValid === false) {
    return result.error || result.message || 'Input tidak valid.';
  }
  return '';
}

export default function Tes1() {
  // 1. Format Currency
  const [amount, setAmount] = useState('1500000');
  const [decimals, setDecimals] = useState(0);

  // 2. Date & Time Ago
  const [dateInput, setDateInput] = useState('2026-11-28T10:30');
  const [dateFormat, setDateFormat] = useState('long');
  const [includeTime, setIncludeTime] = useState(true);

  // 3. Slugify & Truncate
  const [textInput, setTextInput] = useState(
    'Belajar Membuat Mini Function JavaScript & Next.js Untuk Pemula!'
  );
  const [maxLength, setMaxLength] = useState(30);

  // 4. Random ID (diisi di client lewat useEffect agar bebas hydration mismatch)
  const [idPrefix, setIdPrefix] = useState('USR');
  const [idLength, setIdLength] = useState(8);
  const [generatedIds, setGeneratedIds] = useState({
    standard: '-',
    numeric: '-',
    timestamp: '-',
    fileName: '-',
  });

  const handleRegenerateIds = () => {
    setGeneratedIds({
      standard: generateRandomId({ prefix: idPrefix, length: Number(idLength) || 8 }),
      numeric: generateRandomId({ length: 6, type: 'numeric' }),
      timestamp: generateRandomId({
        prefix: idPrefix || 'ORD',
        timestamp: true,
        readable: true,
      }),
      fileName: generateRandomFileName('webp'),
    });
  };

  useEffect(() => {
    handleRegenerateIds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 5. Sanitize Input (dengan deteksi XSS / SQLi / URL berbahaya)
  const [rawInput, setRawInput] = useState(
    `<script>alert('XSS')</script> admin' OR '1'='1'; DROP TABLE users;--`
  );
  const [rawUrl, setRawUrl] = useState(`javascript:alert('hacked')`);

  const safeText = sanitizeText(rawInput);
  const safeHtml = sanitizeHtml(rawInput);
  const safeSql = sanitizeSqlInput(rawInput);
  const safeUrl = sanitizeUrl(rawUrl);

  const hasScriptThreat =
    /<script[\s\S]*?>|on\w+\s*=|javascript:/i.test(rawInput) ||
    safeText !== rawInput ||
    safeHtml !== rawInput;

  const hasSqlThreat =
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|EXEC)\b|--|;|'\s*OR\s*'|"\s*OR\s*")/i.test(
      rawInput
    ) || safeSql !== rawInput;

  const hasUrlThreat =
    /^\s*(javascript|data|vbscript):/i.test(rawUrl) ||
    (rawUrl.trim() !== '' && safeUrl === '');

  // 6. Clean Object
  const dirtyObj = {
    name: '  Budi Santoso  ',
    email: '',
    phone: null,
    age: undefined,
    notes: '   ',
    address: {
      city: 'Banyuwangi',
      postalCode: '',
      extra: {},
    },
    tags: [],
  };
  const cleanedObj = cleanObject(dirtyObj, { trimStrings: true });

  // 7. Validators (Form dengan border merah / hijau)
  const [form, setForm] = useState({
    name: '',
    email: 'bukan-email',
    password: '123',
    age: 'abc',
    file: null,
  });
  const [submitted, setSubmitted] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const runValidation = (currentForm) => {
    return {
      name: extractError(validateRequired(currentForm.name, 'Nama lengkap')),
      email: extractError(validateEmail(currentForm.email)),
      password: extractError(validatePassword(currentForm.password)),
      age: extractError(validateNumeric(currentForm.age, { min: 1, max: 120 })),
      file: currentForm.file
        ? extractError(
            validateFileUpload(currentForm.file, {
              maxSizeMB: 2,
              allowedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
            })
          )
        : 'File wajib diunggah (PNG/JPG/WEBP, maks 2MB).',
    };
  };

  const handleFieldChange = (field, value) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    if (submitted) {
      setFormErrors(runValidation(nextForm));
    }
  };

  const handleValidateSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setFormErrors(runValidation(form));
  };

  const totalErrors = Object.values(formErrors).filter(Boolean).length;

  const getInputClass = (field) => {
    const base =
      'w-full rounded-lg border px-3 py-2 text-sm outline-none transition-colors';
    if (!submitted) {
      return `${base} border-zinc-300 focus:border-zinc-500`;
    }
    if (formErrors[field]) {
      return `${base} border-red-500 bg-red-50/50 text-red-900 focus:border-red-600 focus:ring-2 focus:ring-red-200`;
    }
    return `${base} border-emerald-500 bg-emerald-50/30 focus:border-emerald-600`;
  };

  return (
    <div className="space-y-6">
      {/* CARD 1: Format Currency */}
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-zinc-800">
          1. Format Currency (<code>format-currency.js</code>)
        </h2>
        <p className="mb-4 text-xs text-zinc-500">
          Mengubah angka atau string numerik menjadi format mata uang Rupiah.
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Masukkan nominal..."
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            max={4}
            value={decimals}
            onChange={(e) => setDecimals(Number(e.target.value))}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="mt-3 rounded-lg bg-zinc-50 p-3 font-mono text-sm text-zinc-800">
          Hasil: <strong>{formatCurrency(amount, { decimalDigits: decimals })}</strong>
        </div>
      </section>

      {/* CARD 2: Date Indo & Time Ago */}
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-zinc-800">
          2. Format Tanggal &amp; Time Ago (<code>format-date-indo.js</code>,{' '}
          <code>time-ago.js</code>)
        </h2>
        <p className="mb-4 text-xs text-zinc-500">
          Mengubah tanggal ke format Indonesia dan menghitung waktu relatif dari sekarang.
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="datetime-local"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
          <select
            value={dateFormat}
            onChange={(e) => setDateFormat(e.target.value)}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          >
            <option value="long">long</option>
            <option value="short">short</option>
            <option value="full">full</option>
            <option value="fullShort">fullShort</option>
            <option value="numeric">numeric</option>
          </select>
          <label className="inline-flex items-center gap-2 text-sm text-zinc-700">
            <input
              type="checkbox"
              checked={includeTime}
              onChange={(e) => setIncludeTime(e.target.checked)}
            />
            Tampilkan Jam
          </label>
        </div>
        <div className="mt-3 space-y-1 rounded-lg bg-zinc-50 p-3 font-mono text-xs text-zinc-800">
          <p suppressHydrationWarning>
            formatDateIndo:{' '}
            <strong>
              {formatDateIndo(dateInput, { format: dateFormat, includeTime })}
            </strong>
          </p>
          <p suppressHydrationWarning>
            timeAgo: <strong>{timeAgo(dateInput)}</strong>
          </p>
        </div>
      </section>

      {/* CARD 3: Slugify & Truncate */}
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-zinc-800">
          3. Slugify &amp; Truncate Text (<code>slugify.js</code>,{' '}
          <code>truncate-text.js</code>)
        </h2>
        <p className="mb-4 text-xs text-zinc-500">
          Membuat slug ramah URL dan memotong teks panjang berdasarkan karakter atau kata.
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm sm:col-span-3"
          />
          <input
            type="number"
            min={5}
            value={maxLength}
            onChange={(e) => setMaxLength(Number(e.target.value))}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="mt-3 space-y-1 rounded-lg bg-zinc-50 p-3 font-mono text-xs text-zinc-800">
          <p>
            slugify: <strong>{slugify(textInput)}</strong>
          </p>
          <p>
            truncateText: <strong>{truncateText(textInput, maxLength)}</strong>
          </p>
          <p>
            truncateTextByWords:{' '}
            <strong>{truncateTextByWords(textInput, maxLength)}</strong>
          </p>
        </div>
      </section>

      {/* CARD 4: Generate Random ID */}
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-zinc-800">
          4. Generate Random ID (<code>generate-random-id.js</code>)
        </h2>
        <p className="mb-4 text-xs text-zinc-500">
          Membuat ID unik acak untuk kode transaksi, user ID, atau nama file upload.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={idPrefix}
            onChange={(e) => setIdPrefix(e.target.value)}
            placeholder="Prefix"
            className="w-28 rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={4}
            max={32}
            value={idLength}
            onChange={(e) => setIdLength(Number(e.target.value))}
            className="w-24 rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={handleRegenerateIds}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-700"
          >
            Generate Ulang
          </button>
        </div>
        <div className="mt-3 space-y-1 rounded-lg bg-zinc-50 p-3 font-mono text-xs text-zinc-800">
          <p>Standard: {generatedIds.standard}</p>
          <p>Numeric: {generatedIds.numeric}</p>
          <p>Timestamp: {generatedIds.timestamp}</p>
          <p>Random File: {generatedIds.fileName}</p>
        </div>
      </section>

      {/* CARD 5: Sanitize Input */}
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-3">
          <h2 className="text-base font-semibold text-zinc-800">
            5. Sanitize Input — Proteksi Script (XSS) &amp; SQL Injection (
            <code>sanitize-input.js</code>)
          </h2>
          <p className="text-xs text-zinc-500">
            Input yang mengandung tag <code>&lt;script&gt;</code>, pola SQL Injection,
            atau protokol <code>javascript:</code> dilarang dan otomatis dinetralkan.
          </p>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRawInput(`<script>alert('XSS')</script> Halo Admin`)}
            className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
          >
            Coba Script Injection (XSS)
          </button>
          <button
            type="button"
            onClick={() => setRawInput(`admin' OR '1'='1'; DROP TABLE users;--`)}
            className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
          >
            Coba SQL Injection
          </button>
          <button
            type="button"
            onClick={() => {
              setRawInput('Halo, nama saya Budi Santoso');
              setRawUrl('https://example.com');
            }}
            className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
          >
            Coba Input Aman
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600">
              Input Teks / Payload
            </label>
            <textarea
              rows={2}
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              className={`w-full rounded-lg border px-3 py-2 font-mono text-xs outline-none ${
                hasScriptThreat || hasSqlThreat
                  ? 'border-red-500 bg-red-50/40 text-red-900'
                  : 'border-emerald-500 bg-emerald-50/20'
              }`}
            />
          </div>

          {hasScriptThreat || hasSqlThreat ? (
            <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-800">
              <p className="font-semibold">
                DILARANG: Terdeteksi karakter / pola berbahaya!
              </p>
              <ul className="mt-1 list-disc pl-5">
                {hasScriptThreat && (
                  <li>
                    <strong>Script / XSS Injection terdeteksi:</strong> Tag HTML atau
                    eksekusi skrip tidak diperbolehkan dan otomatis dibersihkan.
                  </li>
                )}
                {hasSqlThreat && (
                  <li>
                    <strong>SQL Injection terdeteksi:</strong> Pola perintah SQL
                    berbahaya (<code>DROP</code>,{' '}
                    <code>OR &apos;1&apos;=&apos;1&apos;</code>, <code>--</code>,{' '}
                    <code>;</code>) dilarang dan telah dinetralkan.
                  </li>
                )}
              </ul>
            </div>
          ) : (
            <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
              AMAN: Tidak ada pola Script Injection maupun SQL Injection yang terdeteksi.
            </div>
          )}

          <div className="grid grid-cols-1 gap-2 rounded-lg bg-zinc-50 p-3 font-mono text-xs">
            <div className="flex items-start justify-between gap-2 border-b border-zinc-200 pb-2">
              <div>
                <span className="font-semibold text-zinc-600">sanitizeText:</span>{' '}
                <span className="text-zinc-900">{safeText || '(kosong)'}</span>
              </div>
              <span
                className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold ${
                  safeText !== rawInput
                    ? 'bg-red-100 text-red-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {safeText !== rawInput ? 'DIBERSIHKAN' : 'AMAN'}
              </span>
            </div>

            <div className="flex items-start justify-between gap-2 border-b border-zinc-200 pb-2">
              <div>
                <span className="font-semibold text-zinc-600">sanitizeHtml:</span>{' '}
                <span className="text-zinc-900">{safeHtml || '(kosong)'}</span>
              </div>
              <span
                className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold ${
                  safeHtml !== rawInput
                    ? 'bg-red-100 text-red-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {safeHtml !== rawInput ? 'DIBERSIHKAN' : 'AMAN'}
              </span>
            </div>

            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-semibold text-zinc-600">sanitizeSqlInput:</span>{' '}
                <span className="text-zinc-900">{safeSql || '(kosong)'}</span>
              </div>
              <span
                className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold ${
                  hasSqlThreat
                    ? 'bg-red-100 text-red-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {hasSqlThreat ? 'SQL DILARANG' : 'AMAN'}
              </span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600">
              Input URL (<code>sanitizeUrl</code>)
            </label>
            <input
              type="text"
              value={rawUrl}
              onChange={(e) => setRawUrl(e.target.value)}
              className={`w-full rounded-lg border px-3 py-2 font-mono text-xs outline-none ${
                hasUrlThreat
                  ? 'border-red-500 bg-red-50/40 text-red-900'
                  : 'border-emerald-500 bg-emerald-50/20'
              }`}
            />
            <p
              className={`mt-1 text-xs ${
                hasUrlThreat ? 'font-medium text-red-600' : 'text-emerald-700'
              }`}
            >
              {hasUrlThreat
                ? `DILARANG: Protokol URL berbahaya ditolak (Hasil: "${safeUrl}")`
                : `URL Aman: ${safeUrl}`}
            </p>
          </div>
        </div>
      </section>

      {/* CARD 6: Clean Object */}
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-zinc-800">
          6. Clean Object (<code>clean-object.js</code>)
        </h2>
        <p className="mb-4 text-xs text-zinc-500">
          Menghapus properti <code>null</code>, <code>undefined</code>, string kosong,
          objek kosong, dan array kosong sebelum data dikirim ke API/database.
        </p>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-medium text-zinc-600">Sebelum dibersihkan:</p>
            <pre className="overflow-x-auto rounded-lg bg-zinc-50 p-3 text-xs text-zinc-700">
              {JSON.stringify(dirtyObj, null, 2)}
            </pre>
          </div>
          <div>
            <p className="mb-1 text-xs font-medium text-emerald-700">
              Sesudah cleanObject():
            </p>
            <pre className="overflow-x-auto rounded-lg bg-emerald-50/60 p-3 text-xs text-emerald-900">
              {JSON.stringify(cleanedObj, null, 2)}
            </pre>
          </div>
        </div>
      </section>

      {/* CARD 7: Validators */}
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-zinc-800">
          7. Form Validators (<code>validators.js</code>)
        </h2>
        <p className="mb-4 text-xs text-zinc-500">
          Klik tombol <strong>Validasi Form</strong> untuk melihat border merah dan pesan
          error pada setiap kolom yang belum memenuhi aturan.
        </p>

        <form onSubmit={handleValidateSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Nama Lengkap *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                placeholder="Wajib diisi..."
                className={getInputClass('name')}
              />
              {submitted && formErrors.name && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {formErrors.name}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Email *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                placeholder="nama@domain.com"
                className={getInputClass('email')}
              />
              {submitted && formErrors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {formErrors.email}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Password *
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => handleFieldChange('password', e.target.value)}
                placeholder="Minimal 8 karakter..."
                className={getInputClass('password')}
              />
              {submitted && formErrors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {formErrors.password}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Umur (1 - 120) *
              </label>
              <input
                type="text"
                value={form.age}
                onChange={(e) => handleFieldChange('age', e.target.value)}
                placeholder="Contoh: 25"
                className={getInputClass('age')}
              />
              {submitted && formErrors.age && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {formErrors.age}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700">
              Upload File (PNG/JPG/WEBP, maks 2MB) *
            </label>
            <input
              type="file"
              onChange={(e) =>
                handleFieldChange('file', e.target.files?.[0] || null)
              }
              className={getInputClass('file')}
            />
            {submitted && formErrors.file && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {formErrors.file}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700"
            >
              Validasi Form
            </button>

            {submitted && (
              <span
                className={`rounded-md px-3 py-1 text-xs font-semibold ${
                  totalErrors > 0
                    ? 'bg-red-100 text-red-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {totalErrors > 0
                  ? `Gagal: Terdapat ${totalErrors} kolom yang perlu diperbaiki.`
                  : 'Sukses: Semua data form valid!'}
              </span>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}