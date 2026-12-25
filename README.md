# Aplikasi Pembuat Soal SD

Aplikasi web untuk guru Sekolah Dasar dalam menyusun naskah soal ujian, kisi-kisi soal, dan kunci jawaban. Naskah tampil dua kolom seperti naskah ujian resmi, lengkap dengan kop sekolah dan logo, lalu bisa diekspor ke Word dan PDF.

Draf soal tersimpan di cloud lewat Google Apps Script dan Google Spreadsheet, sehingga guru bisa melanjutkan pekerjaan dari perangkat lain. Admin dapat memantau draf guru, mengelola akun guru, dan memberi catatan supervisi.

## Fitur

1. Editor soal pilihan ganda, isian singkat, dan esai.
2. Setiap soal dilengkapi materi, tujuan pembelajaran, indikator soal, level kognitif C1 sampai C6, dan bobot nilai.
3. Gambar stimulus dapat ditambahkan pada soal.
4. Identitas ujian dengan kop sekolah serta logo kiri dan kanan.
5. Pratinjau naskah soal dua kolom.
6. Ekspor naskah soal, kisi-kisi soal, dan kunci jawaban ke Word dan PDF.
7. Login admin dan guru, draf tersimpan di cloud melalui Google Apps Script dan Spreadsheet.
8. Dasbor admin untuk memantau draf guru, mengelola akun guru, dan memberi catatan supervisi.
9. Panduan pemasangan Google Apps Script tersedia di dalam aplikasi.

## Teknologi

1. React 19 dan TypeScript.
2. Vite dan Tailwind CSS.
3. Pustaka docx, jsPDF, dan html2pdf.js untuk ekspor Word dan PDF.
4. Google Apps Script dan Google Spreadsheet sebagai penyimpanan cloud.
5. Vercel untuk hosting, termasuk proxy serverless di folder `api` agar alamat Apps Script tidak tampil di browser guru.

## Cara Menjalankan di Komputer

Syarat: Node.js terpasang.

```bash
npm install
npm run dev
```

Aplikasi berjalan di `http://localhost:3000`.

Perintah lain:

```bash
npm run build    # membuat hasil build produksi di folder dist
npm run preview  # melihat hasil build
npm run lint     # memeriksa TypeScript
```

## Cara Deploy ke Vercel

1. Impor repositori ini ke Vercel.
2. Pengaturan build sudah tertulis di `vercel.json`, perintah build `npm run build` dan folder keluaran `dist`.
3. Deploy. Folder `api` otomatis menjadi fungsi serverless sebagai perantara ke Google Apps Script.

## Persiapan Cloud Google Apps Script

1. Buka aplikasi, masuk sebagai admin, lalu buka panduan Apps Script di dalam aplikasi.
2. Salin kode Apps Script dari panduan tersebut ke proyek Google Apps Script baru.
3. Deploy Apps Script sebagai Web App.
4. Pastikan alamat Web App yang dipakai pada `api/apps-script.js` sesuai dengan hasil deploy.

## Catatan

1. Fitur pembuatan soal otomatis dengan AI belum aktif. Paket Gemini sudah terpasang, tetapi soal masih ditulis manual oleh guru.
2. Ukuran bundle produksi cukup besar karena pustaka ekspor Word dan PDF dimuat di awal, sehingga pemuatan pertama di HP dengan jaringan lambat bisa terasa berat.
3. Keamanan login bergantung pada pemeriksaan akun dan token di Google Apps Script. Kata sandi guru sebaiknya disimpan dalam bentuk hash di Spreadsheet dan token sesi diberi masa berlaku.

## Struktur Folder

```text
api/                Proxy serverless Vercel ke Google Apps Script
src/components/     Komponen tampilan, editor soal, pratinjau, dasbor admin
src/data/           Kode Apps Script untuk panduan dan contoh soal
src/services/       Layanan komunikasi ke cloud
src/utils/          Ekspor Word, ekspor PDF, dan kop surat
```
