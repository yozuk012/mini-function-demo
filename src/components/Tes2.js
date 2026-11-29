'use client';

import { useState } from 'react';

export default function Tes2() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/convert-image', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengonversi gambar.');

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <h2 className="mb-3 text-lg font-semibold text-zinc-800">
        Tes 2 — Convert Gambar ke WEBP
      </h2>

      <input
        type="file"
        accept=".png,.jpg,.jpeg,image/png,image/jpeg"
        onChange={handleUpload}
        disabled={loading}
        className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
      />

      {loading && (
        <p className="mt-3 text-sm text-zinc-500">Sedang mengonversi...</p>
      )}

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-5 space-y-3">
          <p className="font-mono text-xs text-zinc-600">
            {(result.originalSize / 1024).toFixed(1)} KB →{' '}
            <span className="font-semibold text-emerald-700">
              {(result.convertedSize / 1024).toFixed(1)} KB
            </span>
          </p>

          <img
            src={result.dataUrl}
            alt="Hasil WEBP"
            className="max-h-56 rounded-lg border border-zinc-200 object-contain"
          />

          <div>
            <a
              href={result.dataUrl}
              download={result.fileName}
              className="inline-block rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              Download {result.fileName}
            </a>
          </div>
        </div>
      )}
    </section>
  );
}