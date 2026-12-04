# NETLAB 3D — Paket Website Terintegrasi

Paket ini menggabungkan empat halaman dalam satu navigasi:
- `index.html`: Laboratorium jaringan 3D (Three.js), klik perangkat dan simulasi paket.
- `ar.html`: Laboratorium AR Router dengan marker HIRO (AR.js/A-Frame).
- `ai.html`: AI Tutor Gemini (Tanya AI, Studi Kasus, Evaluasi Jawaban).
- `kuis.html`: Kuis pilihan ganda jaringan komputer.

## Uji lokal
1. Salin keempat file HTML ke folder backend yang berisi `server.js`, `package.json`, dan `.env`.
2. Pastikan `server.js` melayani file statis dengan baris `app.use(express.static("."));` setelah `app.use(express.json(...))`.
3. Jalankan `node server.js` dari folder tersebut.
4. Buka `http://localhost:3000/`.
5. Uji navigasi 3D, AR (kamera lebih baik diuji lewat HTTPS pada HP), AI Tutor, dan kuis.

`ai.html` memakai backend relatif saat dibuka dari `localhost`, sehingga dapat memanggil `/api/tutor` pada server yang sama.

## Publikasi
- Upload `index.html`, `ar.html`, `ai.html`, dan `kuis.html` ke root repository GitHub Pages.
- GitHub Pages hanya meng-host file statis; tidak menjalankan `server.js`.
- Untuk AI Tutor publik, deploy backend Node.js secara terpisah ke layanan hosting yang mendukung Node.js.
- Setelah backend online, buka `ai.html` dan ganti `GANTI-DENGAN-URL-BACKEND-ANDA` pada konstanta `API_BASE` dengan URL HTTPS backend Anda (tanpa garis miring di akhir).
- Atur `FRONTEND_ORIGIN` di environment backend sesuai origin GitHub Pages, misalnya `https://zaenulmutaqin2012.github.io`.
- Simpan `GEMINI_API_KEY` hanya sebagai environment secret di backend atau file `.env` lokal. Jangan upload `.env` ke GitHub dan jangan menaruh API key di HTML.

## Catatan
- Halaman 3D memakai Three.js dari CDN, sehingga perlu koneksi internet.
- Halaman AR memakai A-Frame dan AR.js dari CDN serta membutuhkan izin kamera dan HTTPS (atau localhost).
- Kuis merupakan evaluasi pilihan ganda lokal di browser, belum menyimpan nilai ke database.
- Simulasi paket pada halaman 3D adalah visualisasi pembelajaran, bukan lalu lintas jaringan sungguhan.
