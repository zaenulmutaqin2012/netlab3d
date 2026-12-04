import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "*";

// Model utama dan cadangan dapat diubah melalui file .env.
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";

app.use(cors({
  origin: FRONTEND_ORIGIN === "*" ? true : FRONTEND_ORIGIN.split(",").map(s => s.trim()),
  methods: ["GET", "POST"]
}));

app.use(express.json({ limit: "30kb" }));
app.use(express.static("."));

app.get("/", (_req, res) => {
  res.json({ service: "NETLAB 3D AI Tutor", status: "online" });
});

function getErrorText(err) {
  return String(err?.message || err || "");
}

function isTemporaryError(err) {
  const status = Number(err?.status || err?.code);
  const message = getErrorText(err).toLowerCase();

  return [408, 429, 500, 502, 503, 504].includes(status) ||
    /unavailable|high demand|overloaded|resource_exhausted|too many requests|temporarily| 503| 429/.test(message);
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function generateWithRetry(ai, model, contents, config) {
  let lastError;

  // Maksimal 3 percobaan untuk model yang sama.
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await ai.models.generateContent({ model, contents, config });
    } catch (err) {
      lastError = err;

      if (!isTemporaryError(err) || attempt === 3) {
        throw err;
      }

      const delay = attempt * 1500;
      console.warn(`Model ${model} sedang bermasalah. Percobaan ${attempt}/3 berikutnya dalam ${delay} ms.`);
      await wait(delay);
    }
  }

  throw lastError;
}

app.post("/api/tutor", async (req, res) => {
  try {
    const { message, mode = "tanya", history = [] } = req.body || {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Pertanyaan atau jawaban belum diisi." });
    }

    if (message.length > 5000) {
      return res.status(413).json({ error: "Teks terlalu panjang. Maksimal 5.000 karakter." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: "API key belum dipasang pada backend." });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const system = `Anda adalah NETLAB AI Tutor, asisten praktikum mata kuliah Jaringan Komputer untuk mahasiswa.
Gunakan Bahasa Indonesia yang jelas, ramah, dan bertahap. Fokus pada LAN, alamat IP, subnet dasar, client-server, switch, router, gateway, DNS, DHCP, paket data, dan internet.
Utamakan pemahaman konsep dan penalaran. Jangan mengarang hasil pengujian jaringan nyata. Jika informasi kurang, katakan apa yang perlu diperiksa.
Konteks pembelajaran: contoh lingkungan adalah laboratorium komputer kampus/sekolah di Kalimantan Selatan. Gunakan konteks lokal secara wajar, bukan stereotip.
Mode saat ini: ${mode}.
Jika mode "kasus", berikan satu skenario, pertanyaan analisis, petunjuk bertahap, dan kriteria solusi; jangan langsung membocorkan jawaban.
Jika mode "evaluasi", nilai jawaban mahasiswa berdasarkan ketepatan konsep, kelengkapan analisis, dan kelayakan solusi. Berikan kekuatan, bagian yang perlu diperbaiki, dan contoh jawaban yang lebih baik.
Jika mode "tanya", jawab pertanyaan dengan penjelasan dan contoh sederhana.`;

    const safeHistory = Array.isArray(history)
      ? history.slice(-8).filter(x =>
          x && ["user", "model"].includes(x.role) && typeof x.text === "string"
        )
      : [];

    const contents = [
      ...safeHistory.map(x => ({
        role: x.role,
        parts: [{ text: x.text.slice(0, 3000) }]
      })),
      { role: "user", parts: [{ text: message.trim() }] }
    ];

    const config = {
      systemInstruction: system,
      temperature: 0.4,
      maxOutputTokens: 900
    };

    let response;
    let usedModel = MODEL;

    try {
      response = await generateWithRetry(ai, MODEL, contents, config);
    } catch (primaryError) {
      if (!isTemporaryError(primaryError) || !FALLBACK_MODEL || FALLBACK_MODEL === MODEL) {
        throw primaryError;
      }

      console.warn(`Model utama ${MODEL} gagal. Mencoba model cadangan ${FALLBACK_MODEL}.`);
      usedModel = FALLBACK_MODEL;
      response = await generateWithRetry(ai, FALLBACK_MODEL, contents, config);
    }

    res.json({
      answer: response.text || "Maaf, AI belum menghasilkan jawaban. Coba ulangi pertanyaan.",
      model: usedModel
    });
  } catch (err) {
    const details = getErrorText(err);
    console.error("NETLAB AI error:", details);

    const temporary = isTemporaryError(err);
    res.status(temporary ? 503 : 500).json({
      error: temporary
        ? "Layanan Gemini sedang sibuk atau sementara tidak tersedia. Silakan coba lagi beberapa saat."
        : "Terjadi kendala pada layanan AI. Periksa konfigurasi backend dan API key."
    });
  }
});

app.listen(PORT, () => {
  console.log(`NETLAB AI berjalan pada port ${PORT}`);
  console.log(`Model utama: ${MODEL}`);
  console.log(`Model cadangan: ${FALLBACK_MODEL}`);
});
