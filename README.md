# NETLAB 3D — Modul Generative AI

Paket ini menambahkan NETLAB AI Tutor sebagai modul pendamping aplikasi NETLAB 3D.

## Isi paket
- `ai.html`: halaman antarmuka AI Tutor (Tanya AI, Studi Kasus, Evaluasi Jawaban).
- `server.js`: backend Node.js yang memanggil Gemini.
- `package.json`: dependensi backend.
- `.env.example`: contoh variabel lingkungan. Jangan unggah file `.env` atau API key ke GitHub.

## 1. Buat API key Gemini
Buka Google AI Studio: https://aistudio.google.com/app/apikey
Buat API key dan simpan secara pribadi. Jangan tempelkan key di `ai.html` atau repository publik.

## 2. Jalankan backend secara lokal
Butuh Node.js 22 atau lebih baru.
1. Salin `.env.example` menjadi `.env`.
2. Isi `GEMINI_API_KEY` di `.env`.
3. Jalankan `npm install`.
4. Jalankan `npm start`.
5. Buka `http://localhost:3000` untuk memeriksa status backend.

## 3. Hosting backend
Deploy folder ini ke layanan hosting Node.js yang mendukung environment variables.
Atur:
- Build command: `npm install`
- Start command: `npm start`
- Environment variable `GEMINI_API_KEY`: isi dengan API key Gemini pribadi
- `GEMINI_MODEL`: model Gemini yang tersedia untuk akun Anda (default paket ini `gemini-3.8-flash`)
- `FRONTEND_ORIGIN`: `https://zaenulmutaqin2012.github.io`

Setelah deploy, salin URL backend HTTPS.

## 4. Hubungkan halaman AI
Di `ai.html`, ganti:
`https://GANTI-DENGAN-URL-BACKEND-ANDA`
dengan URL backend HTTPS Anda, tanpa garis miring di akhir.
Unggah `ai.html` ke root repository GitHub Pages. Halaman akan tersedia di:
`https://zaenulmutaqin2012.github.io/netlab3d/ai.html`

## 5. Uji fitur
- Tanya AI: tanyakan fungsi router.
- Studi Kasus: klik mode tersebut, lalu kirim "Buatkan satu kasus gangguan jaringan LAN untuk laboratorium kampus."
- Evaluasi Jawaban: tulis analisis solusi gangguan jaringan dan kirim.

## Catatan
GitHub Pages hanya melayani file statis; ia tidak menjalankan `server.js`. Karena itu backend harus di-host terpisah. Pastikan model yang dipilih tersedia untuk API key/proyek Anda. API dapat memiliki batas penggunaan atau biaya sesuai akun dan ketentuan Google.
