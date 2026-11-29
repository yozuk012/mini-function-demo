# mini-function-demo

Aplikasi web interaktif berbasis **Next.js** dan **Tailwind CSS** untuk menguji dan mendemonstrasikan seluruh kumpulan fungsi utilitas dari repositori [mini-function](https://github.com/username/mini-function).

🔗 **Live Demo:** [Lihat Aplikasi Demo](https://mini-function-demo-omega.vercel.app/)  
📦 **Repo Utama (Library / CLI):** [mini-function](https://github.com/username/mini-function)

---

## Cakupan Pengujian

### 1. Tes 1 — Client-Side Utilities (`src/components/Tes1.js`)
Menguji 9 modul yang berjalan langsung di browser:
- **Format Currency (`format-currency.js`):** Format angka ke mata uang Rupiah beserta pengaturan desimal.
- **Date & Time Ago (`format-date-indo.js`, `time-ago.js`):** Format tanggal Indonesia dan perhitungan waktu relatif.
- **Slugify & Truncate (`slugify.js`, `truncate-text.js`):** Konversi teks ke slug URL dan pemotongan teks per karakter/kata.
- **Random ID (`generate-random-id.js`):** Pembuatan ID acak dengan prefix, panjang kustom, timestamp, dan nama file unik.
- **Sanitize Input (`sanitize-input.js`):** Deteksi serta pembersihan pola Script/XSS Injection, SQL Injection, dan URL berbahaya.
- **Clean Object (`clean-object.js`):** Pembersihan properti `null`, `undefined`, string kosong, dan objek/array kosong bersarang.
- **Form Validators (`validators.js`):** Validasi input form (wajib isi, email, password, angka, file upload) dengan umpan balik visual langsung.

### 2. Tes 2 — Server-Side Image Conversion (`src/components/Tes2.js`)
Menguji modul `convert-image.js` melalui API Route Next.js (`/api/convert-image`) menggunakan `sharp` untuk mengonversi gambar **PNG / JPG / JPEG** menjadi format **WEBP** secara langsung beserta perbandingan ukuran file dan tombol unduh.

---

## Menjalankan Secara Lokal

```bash
git clone [https://github.com/username/mini-function-demo.git](https://github.com/username/mini-function-demo.git)
cd mini-function-demo
npm install
npm run dev