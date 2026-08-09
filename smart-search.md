
Saya baca langsung kode backend Smart Search.

  Read 1 file

Sekarang saya punya gambaran lengkap. Berikut penjelasannya:

---
Cara Kerja Smart Search

Flow Keseluruhan

User ketik query
       ↓
  Cache check (10 menit TTL, in-memory)
       ↓
  Pre-check: apakah query adalah nama app langsung?
  (e.g. "find Spotify") → langsung regex search, bypass AI
       ↓
  AI Classification (Gemini)
  - Load vocabulary dari DB (categories, countries, UI patterns, dll)
  - Kirim query + vocabulary ke Gemini
  - Gemini return structured filter (categoryIds, countries, platform, tags, dll)
       ↓
  Validate classification → cocokkan output AI dengan vocabulary yang ada
       ↓
  Build & execute MongoDB query
       ↓
  Return results + interpreted summary

---
Untuk Mode Apps (yang terlihat di screenshot)

4 step bertahap:

1. App-level filter → filter berdasarkan category, country, platform, tags, color, launchYear
2. Screen-type filter → sempitkan lagi berdasarkan tipe screen yang dimiliki app (onboarding, checkout, dll)
3. Visual style filter → sempitkan lagi berdasarkan visual style screen-nya
4. Fetch/Rank → ambil hasil akhir, atau ranking by quality score kalau ada kata "best/worst/fastest"

---
Yang Ditampilkan di "AI understood:"

Itu adalah buildInterpretedSummary() — konversi balik dari structured filter ke teks human-readable. Contoh dari screenshot:
- "Apps about movie from china" → category: Entertainment · country: China

❯ [Image #18] [Image #19] [Image #20] nah ini di smart search. nah saya mau tanya mekanisme cara kerja smart search itu
[Image #18]
- Kedua sumber di-fetch paralel (Promise.all)
- Mode manual: langsung pakai manualApps IDs
- Mode auto: jalankan getViewRankedAppIds bulan ini
- Kalau app tidak ada di keduanya → 403 NOT_IN_PREVIEW

Frontend — AppDetailV2/useController.tsx

- Tangkap error NOT_IN_PREVIEW → navigate('/', { replace: true })

Saran Commit Message

Backend:
feat: gate app detail & search for unauthenticated users to top 12 + top 10 preview only

Frontend:
feat: redirect unauthenticated users to home when app is not in preview zone

✻ Baked for 16s

❯ baik terimaksih sekarnag kita akan kerjakan issue baru

Siap, silakan ceritakan issue-nya!

✻ Worked for 4s

❯ [Image #18] [Image #19] [Image #20] nah ini di smart search. nah saya mau tanya mekanisme cara kerja smart search itu bagaimana caranya ?
[Image #18]
[Image #19]
[Image #20]

Saya baca langsung kode backend Smart Search.

  Read 1 file

Sekarang saya punya gambaran lengkap. Berikut penjelasannya:

---
Cara Kerja Smart Search

Flow Keseluruhan

User ketik query
       ↓
  Cache check (10 menit TTL, in-memory)
       ↓
  Pre-check: apakah query adalah nama app langsung?
  (e.g. "find Spotify") → langsung regex search, bypass AI
       ↓
  AI Classification (Gemini)
  - Load vocabulary dari DB (categories, countries, UI patterns, dll)
  - Kirim query + vocabulary ke Gemini
  - Gemini return structured filter (categoryIds, countries, platform, tags, dll)
       ↓
  Validate classification → cocokkan output AI dengan vocabulary yang ada
       ↓
  Build & execute MongoDB query
       ↓
  Return results + interpreted summary

---
Untuk Mode Apps (yang terlihat di screenshot)

4 step bertahap:

1. App-level filter → filter berdasarkan category, country, platform, tags, color, launchYear
2. Screen-type filter → sempitkan lagi berdasarkan tipe screen yang dimiliki app (onboarding, checkout, dll)
3. Visual style filter → sempitkan lagi berdasarkan visual style screen-nya
4. Fetch/Rank → ambil hasil akhir, atau ranking by quality score kalau ada kata "best/worst/fastest"

---
Yang Ditampilkan di "AI understood:"

Itu adalah buildInterpretedSummary() — konversi balik dari structured filter ke teks human-readable. Contoh dari scree
- "Apps about movie from china" → category: Entertainment · country: China
- "ecommerce from korea" → category: E-Commerce
- "japanese apps" → country: Japan

---
Ada yang mau kamu diskusikan atau ada issue yang ditemukan dari mekanisme ini?

✻ Brewed for 33s

❯ cara kerja sampai ke querynya itu bagaimana ?

Saya baca file-file yang handle AI classification dan vocabulary-nya.

  Read 2 files

Sekarang saya punya gambaran lengkap end-to-end. Berikut penjelasan detailnya:

---
Cara Kerja Smart Search Sampai ke Query MongoDB

1. Load Vocabulary dari DB (cache 10 menit)

Sebelum ke AI, sistem ambil dulu "kamus" nilai yang valid dari DB secara real-time:

categories   → dari tabel Category (nama & ID nyata di DB)
countries    → distinct dari field countries semua app
tags         → distinct dari field tags semua app (top 200 by frekuensi)
platforms    → distinct dari field platform semua app

Ini penting — vocabulary selalu sesuai data DB yang ada, bukan hardcode.

---
2. Kirim ke Gemini (AI Classification)

Prompt yang dikirim ke Gemini berisi 3 bagian:
- Strict rules → Gemini hanya boleh pakai nilai dari vocabulary, tidak boleh mengarang
- Allowed values → daftar vocabulary dari DB di atas
- Few-shot examples → ~30 contoh input→output untuk "mendidik" Gemini

Gemini return structured JSON, contoh untuk "Apps about movie from china":
{ "categoryNames": ["Entertainment"], "countries": ["China"] }

---
3. Validate Classification (security layer)

Output Gemini tidak langsung dipercaya. Setiap field dicek ulang apakah nilainya benar-benar ada di vocabulary DB:
- categoryNames: ["Entertainment"] → cari ID-nya di DB → dapat categoryId
- countries: ["China"] → cek apakah "China" ada di list countries DB → lolos
- Nilai yang tidak ada di vocabulary → dibuang diam-diam (hallucination protection)

---
4. Build MongoDB Query

Dari validated filter, dibangun query MongoDB secara bertahap:

"Apps about movie from china"
→ validated: { categoryIds: ["xxx"], countries: ["China"] }
→ MongoDB: App.find({
    deletedAt: null,
    category: { $in: [ObjectId("xxx")] },   ← dari categoryIds
    countries: { $in: ["China"] }            ← dari countries
  })

---
Ringkasan Flow

Query user
   ↓
Load vocabulary dari DB (cached 10 menit)
   ↓
Kirim ke Gemini: query + vocabulary + few-shot examples
   ↓
Gemini return JSON: { categoryNames, countries, platform, ... }
   ↓
Validate: tiap nilai dicek ulang ke vocabulary DB (buang yang tidak valid)
   ↓
Build MongoDB filter dari validated output
   ↓
Execute query → return results

Ada yang mau didiskusikan lebih lanjut dari mekanisme ini?

rmat teks:

---
Diagram Alir Smart Search

[USER INPUT]
Query: "Apps about movie from china"
Mode: apps / screens / modules
          │
          ▼
┌─────────────────────┐
│   CACHE CHECK       │
│  (in-memory, 10min) │
└─────────────────────┘
     │           │
  HIT ✓       MISS ✗
     │           │
     ▼           ▼
[RETURN     ┌─────────────────────────┐
 CACHED]    │  PRE-CHECK (tanpa AI)   │
            │  - Detect result limit  │
            │    ("top 5", "3 apps")  │
            │  - Detect app name      │
            │    ("find Spotify")     │
            └─────────────────────────┘
                    │           │
             App name        Bukan
             terdeteksi      app name
                │               │
                ▼               ▼
        [REGEX SEARCH    ┌─────────────────────┐
         by name,        │  LOAD VOCABULARY    │
         skip AI]        │  dari DB (cache     │
                         │  10 menit):         │
                         │  - categories       │
                         │  - countries        │
                         │  - tags             │
                         │  - platforms        │
                         │  - uiPatterns, dll  │
                         └─────────────────────┘
                                  │
                                  ▼
                    ┌─────────────────────────────┐
   │
                    │  }                           │
                    └─────────────────────────────┘
                                  │
                                  ▼
                    ┌─────────────────────────────┐
                    │    VALIDATE CLASSIFICATION   │
                    │  Setiap nilai dicek ke       │
                    │  vocabulary DB:              │
                    │  - Ada di DB → pakai         │
                    │  - Tidak ada → buang         │
                    │    (hallucination protection)│
                    └─────────────────────────────┘
                                  │
                    ┌─────────────┴──────────────┐
                    │                            │
              Mode: APPS                  Mode: SCREENS
                    │                            │
                    ▼                            ▼
        ┌───────────────────┐      ┌───────────────────────┐
        │ STEP 1            │      │ Build screen filter:  │
        │ App-level filter  │      │ - screenType          │
        │ category, country,│      │ - uiPatterns          │
        │ platform, tags    │      │ - designPatterns      │
        └───────────────────┘      │ - funnelStage         │
                    │              │ - conversionRisk      │
                    ▼              │ - ocrText             │
        ┌───────────────────┐      └───────────────────────┘
        │ STEP 2            │                  │
        │ Screen-type filter│                  ▼
        │ Narrow by screen  │      ┌───────────────────────┐
x       │
        │ rankBy ada?       │   └───────────────────────┘
        │ → Rank by quality │
        │ rankBy tidak ada? │
        │ → Fetch by filter │
        └───────────────────┘
                    │
                    ▼
        ┌───────────────────────────────┐
        │   EXECUTE MONGODB QUERY       │
        │   App.find({                  │
        │     category: {$in:[id]},     │
        │     countries: {$in:["China"]}│
        │   }).limit(30)                │
        └───────────────────────────────┘
                    │
                    ▼
        ┌───────────────────────────────┐
        │   BUILD RESPONSE              │
        │   - results: [...]            │
        │   - interpreted: [            │
        │     "category: Entertainment" │
        │     "country: China"]         │
        │   - aiUsed: true              │
        └───────────────────────────────┘
                    │
                    ▼
        ┌───────────────────────────────┐
        │   SAVE TO CACHE (10 menit)    │
        │   SAVE AI LOG (fire & forget) │
        └───────────────────────────────┘
                    │
                    ▼
              [RETURN TO FRONTEND]

---
Bisa di-copy dan convert ke diagram visual menggunakan tools seperti draw.io, Mermaid Live Editor, atau Excalidraw.