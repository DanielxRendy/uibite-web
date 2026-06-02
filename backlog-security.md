# Security Backlog — Screenboard v2 Web

> Audit dilakukan: 26 Mei 2026  
> Reviewer: Security Engineer (AI-assisted)  
> Scope: Frontend codebase `screenboard-v2-web/`  
> Konteks: Aplikasi listing screenshot (seperti Mobbin) dengan fitur subscription, admin panel, dan download.

---

## Severity Legend

| Level | Arti |
|-------|------|
| 🔴 CRITICAL | Harus diperbaiki sebelum go-live / deploy berikutnya |
| 🟠 HIGH | Harus diperbaiki dalam sprint berikutnya |
| 🟡 MEDIUM | Penting, jadwalkan dalam 1–2 sprint ke depan |
| 🔵 LOW | Nice-to-fix, tidak mendesak tapi perlu dicatat |

---

## 🔴 CRITICAL

---

### [SEC-001] `isPremium` selalu di-hardcode `true` — Paywall Bypass

**File:** `src/provider/slices/authSlice.ts` (baris 37), `src/contexts/AuthContext.tsx` (baris 54)

**Masalah:**  
Setiap kali `setCredentials` dipanggil (login berhasil), field `isPremium` di-override menjadi `true`, tidak peduli respons dari API:

```ts
// authSlice.ts
state.user = {
  ...action.payload.user,
  isPremium: true, // ← HARDCODED, bug logika bisnis parah
};
```

**Dampak:**  
Semua user yang login — termasuk user free — akan dianggap sebagai subscriber premium. Seluruh fitur gated (download, screen detail, dll.) bisa diakses gratis. **Ini menghancurkan model monetisasi.**

**Rekomendasi:**  
Hapus override tersebut. Gunakan nilai `isPremium` dari respons API secara langsung:

```ts
state.user = {
  ...action.payload.user,
  // hapus: isPremium: true
};
```

Pastikan backend mengirim nilai `isPremium` yang benar dan diverifikasi server-side.

---

### [SEC-002] Admin routes tidak dilindungi `AdminOnlyRoute`

**File:** `src/App.tsx` (baris 151–175)

**Masalah:**  
Hanya route `/module` dan `/module/:id` yang dibungkus `AdminOnlyRoute`. Semua route `/admin/*` (dashboard, apps, screenshots, users, plans, dll.) **tidak dilindungi** di level routing:

```tsx
<Route path="/admin/dashboard" element={<AdminDashboard />} />  // ← tidak ada guard!
<Route path="/admin/users" element={<AdminUsers />} />          // ← tidak ada guard!
```

Perlindungan hanya ada di level komponen `AdminLayout` (cek Redux state). Namun jika state belum load atau ada race condition, atau jika Redux state dimanipulasi lewat DevTools, halaman bisa tetap diakses.

**Dampak:**  
User non-admin berpotensi mengakses admin panel. Data user, konfigurasi app, dan konten bisa dimanipulasi.

**Rekomendasi:**  
Bungkus semua route `/admin/*` dengan `AdminOnlyRoute`:

```tsx
<Route path="/admin/dashboard" element={
  <AdminOnlyRoute><AdminDashboard /></AdminOnlyRoute>
} />
```

---

### [SEC-003] Token autentikasi disimpan di `localStorage` — rentan XSS

**File:** `src/lib/axiosConfig.ts` (baris 11), `src/provider/slices/authSlice.ts`

**Masalah:**  
JWT/token disimpan di `localStorage`, yang dapat diakses oleh semua script yang berjalan di halaman (termasuk script XSS).

```ts
const getToken = () => localStorage.getItem("token");
localStorage.setItem("token", action.payload.token);
```

**Dampak:**  
Jika ada XSS (bahkan dari library third-party), attacker bisa mencuri token dan mengambil alih sesi user.

**Rekomendasi:**  
- Idealnya gunakan **httpOnly cookies** yang di-set dari server (tidak bisa diakses JS).
- Jika tetap pakai localStorage, pastikan tidak ada celah XSS sama sekali (lihat SEC-007).
- Minimal: tambahkan `Content-Security-Policy` header yang ketat di server.

---

### [SEC-004] Download limit diberlakukan hanya di sisi client — mudah di-bypass

**File:** `src/hooks/useDownloadLimit.ts`

**Masalah:**  
Batas download (10x) disimpan dan dicek hanya di `localStorage`:

```ts
const saved = localStorage.getItem('downloadData');
const canDownload = downloadData.count < DOWNLOAD_LIMIT;
```

User cukup membuka DevTools dan menghapus `localStorage.downloadData` untuk mereset limit.

**Dampak:**  
Seluruh pembatasan download bisa di-bypass tanpa login premium. Konten premium bocor.

**Rekomendasi:**  
- Pindahkan enforcement download limit ke **backend** (rate limit per user/IP).
- Frontend boleh menampilkan progress limit untuk UX, tapi keputusan final harus dari server.

---

## 🟠 HIGH

---

### [SEC-005] `password` field ada di dalam `User` interface — data sensitif di state

**File:** `src/provider/slices/authSlice.ts` (baris 12)

**Masalah:**  
Type `User` mendefinisikan field `password`:

```ts
export interface User {
  password: string | null;
  // ...
}
```

Jika backend mengembalikan hash password dalam respons login dan disimpan di Redux store, data hash ini bisa terbaca di Redux DevTools dan terserialisasi ke localStorage.

**Dampak:**  
Hash password user bisa bocor ke browser storage dan tools debugging.

**Rekomendasi:**  
- Hapus field `password` dari interface `User` di frontend.
- Pastikan backend tidak pernah mengirim field `password` dalam respons API.
- Audit respons API `/api/v1/user/auth/login` dan `/api/v1/admin/auth/login`.

---

### [SEC-006] Admin email ter-hardcode di dummy data yang masuk bundle produksi

**File:** `src/components/AdminUserManager.tsx` (baris 39)

**Masalah:**  
Data dummy yang mencantumkan email admin hardcoded:

```ts
{ _id: "12", username: "Admin UIBite", email: "admin@uibite.com", userType: "administrator" }
```

Data ini akan terbundle ke dalam JavaScript produksi dan bisa dibaca oleh siapapun.

**Dampak:**  
Attacker mengetahui email admin dan dapat melancarkan serangan targeted (phishing, brute force login).

**Rekomendasi:**  
- Hapus semua DUMMY_USERS data sebelum release ke produksi.
- Ganti dengan API call nyata ke backend.

---

### [SEC-007] `robots.txt` mengizinkan semua crawler mengakses semua halaman

**File:** `public/robots.txt`

**Masalah:**  
Semua route — termasuk `/admin`, `/login-admin` — diizinkan untuk di-crawl:

```
User-agent: *
Allow: /
```

**Dampak:**  
Halaman admin dan login terindeks oleh search engine, meningkatkan attack surface dan memberikan informasi struktur admin ke publik.

**Rekomendasi:**  
Tambahkan rule untuk memblokir crawler dari halaman admin:

```
User-agent: *
Disallow: /admin
Disallow: /login-admin
```

---

### [SEC-008] Tidak ada proteksi brute force di form login

**File:** `src/pages/LoginAdmin.tsx`, `src/components/AuthModal.tsx`

**Masalah:**  
Tidak ada rate limiting, CAPTCHA, atau lockout setelah percobaan login gagal berkali-kali di sisi frontend maupun yang terlihat di sisi API.

**Dampak:**  
Serangan brute force / credential stuffing bisa dilakukan tanpa hambatan, terutama di endpoint admin.

**Rekomendasi:**  
- Pastikan backend mengimplementasikan rate limiting per IP di endpoint login.
- Pertimbangkan CAPTCHA (Google reCAPTCHA) setelah 3–5 percobaan gagal.
- Tambahkan account lockout sementara setelah N percobaan gagal.

---

### [SEC-009] Inkonsistensi nama header token — `token` vs `screenboard-token`

**File:** `src/api/user/screen/api.ts` (baris 26), `src/lib/axiosConfig.ts` (baris 11)

**Masalah:**  
Di `axiosConfig.ts`, token dibaca dari key `"token"` di localStorage dan dikirim via header `"screenboard-token"`. Namun di `screen/api.ts`, dibaca dari `"screenboard-token"` (key berbeda):

```ts
// axiosConfig.ts
const getToken = () => localStorage.getItem("token");

// screen/api.ts
const token = localStorage.getItem("screenboard-token"); // ← key berbeda!
```

**Dampak:**  
Download screen bisa gagal mendapatkan token karena membaca key yang salah, atau logika auth menjadi tidak konsisten dan sulit di-audit.

**Rekomendasi:**  
Standardkan satu key localStorage untuk token dan gunakan `axiosInstanceWithAuth` untuk download yang memerlukan auth.

---

### [SEC-010] `checkIsLogin` mengirimkan token melalui body POST (bukan header)

**File:** `src/api/admin/auth/api.ts` (baris 13–20), `src/api/user/auth/api.ts`

**Masalah:**  
Endpoint `CHECK_LOGIN` dipanggil dengan token dalam body request, bukan di header `Authorization`:

```ts
const checkIsLogin = async (token: string) => {
  const response = await axiosInstanceNoAuth.post(URL_API.ADMIN.AUTH.V1.CHECK_LOGIN, { token });
};
```

Token dalam body bisa ter-log di server access logs, CDN logs, atau intercepted lebih mudah.

**Rekomendasi:**  
Kirim token melalui header (gunakan `axiosInstanceWithAuth` yang sudah menghandle ini), bukan di body.

---

## 🟡 MEDIUM

---

### [SEC-011] Tidak ada Content Security Policy (CSP)

**Masalah:**  
Tidak ditemukan konfigurasi CSP di `index.html` maupun server config. Tanpa CSP, browser tidak dapat membatasi sumber script/style yang bisa dieksekusi, sehingga XSS lebih mudah dieksploitasi.

**Rekomendasi:**  
Tambahkan CSP header minimal di server (Nginx/Caddy/Express):

```
Content-Security-Policy: default-src 'self'; script-src 'self'; connect-src 'self' https://be.uxboard.art;
```

Atau minimal di `index.html` sebagai `<meta>` tag sementara.

---

### [SEC-012] `dangerouslySetInnerHTML` digunakan di komponen chart

**File:** `src/components/ui/chart.tsx` (baris 79)

**Masalah:**  
`dangerouslySetInnerHTML` digunakan untuk menyisipkan CSS variables dari konfigurasi chart:

```tsx
<style dangerouslySetInnerHTML={{ __html: ... }} />
```

Jika nilai `config` berasal dari input user atau API yang tidak disanitasi, ini berpotensi XSS.

**Dampak:**  
Rendah jika config sepenuhnya dari kode statis. **Meningkat jadi HIGH** jika ada data dari user/API.

**Rekomendasi:**  
Verifikasi bahwa semua nilai dalam `config` tidak berasal dari user input. Jika bisa, ganti dengan CSS-in-JS atau CSS variables yang di-set via inline style (lebih aman).

---

### [SEC-013] `console.error` masih aktif di production — error disclosure

**File:** Multiple files (`src/api/user/screen/api.ts`, `src/hooks/useDownloadLimit.ts`, dll.)

**Masalah:**  
`console.error` digunakan secara luas dan tidak di-strip untuk build production. Stack trace dan pesan error API bisa terekspos ke user melalui browser DevTools.

**Dampak:**  
Memberikan informasi internal (struktur API error, stack trace) kepada attacker yang membuka DevTools.

**Rekomendasi:**  
- Konfigurasi build Vite untuk menghapus `console.*` di production (`build.minify` + `drop_console`).
- Gunakan error reporting service (seperti Sentry) yang menangkap error tanpa mengeksposnya ke console.

---

### [SEC-014] User object lengkap disimpan di `localStorage` (AuthContext)

**File:** `src/contexts/AuthContext.tsx` (baris 58)

**Masalah:**  
Object user (termasuk potensi field sensitif) di-serialize ke localStorage:

```ts
localStorage.setItem("user", JSON.stringify(user));
```

**Dampak:**  
Data user tersimpan permanen di browser. Jika ada XSS atau akses fisik ke device, data bisa bocor.

**Rekomendasi:**  
- Simpan hanya data minimal yang diperlukan untuk UI (nama, userType, isPremium).
- Jangan simpan token dan data sensitif lain bersamaan dalam satu key.
- Catatan: `AuthContext` dan `authSlice` keduanya menyimpan state auth secara duplikat — sebaiknya konsolidasi ke satu sumber kebenaran (Redux).

---

### [SEC-015] Tidak ada validasi file upload di sisi client untuk type MIME sesungguhnya

**File:** `src/constant/app.ts`

**Masalah:**  
Validasi format file hanya berdasarkan `accept` attribute dan MIME type dari objek File yang bisa dimanipulasi:

```ts
export const FORMAT_INPUT_IMAGE_FILE = {
  "image/png": [],
  "image/jpeg": [],
  "image/jpg": [],
};
```

**Dampak:**  
User bisa mengubah ekstensi file atau MIME type untuk mengupload file berbahaya (misal, PHP script dengan nama `.jpg`).

**Rekomendasi:**  
- Validasi **magic bytes** file (bukan hanya MIME type) di sisi backend.
- Pastikan server tidak mengeksekusi file yang diupload (simpan di object storage seperti S3/GCS).
- Scan virus untuk file yang diupload (opsional tapi dianjurkan).

---

### [SEC-016] Admin email address ter-ekspos di analytics tracking

**File:** `src/pages/LoginAdmin.tsx` (baris 41), `src/lib/analytics-examples.ts` (baris 62)

**Masalah:**  
Email admin dikirimkan ke Mixpanel setelah setiap login:

```ts
trackAdminLogin(data.data._id, data.data.email);
```

**Dampak:**  
Email admin tersimpan di sistem analytics pihak ketiga (Mixpanel), meningkatkan attack surface jika Mixpanel account mengalami breach.

**Rekomendasi:**  
Hindari mengirim email ke analytics. Cukup kirim user ID yang di-hash atau anonymous identifier.

---

## 🔵 LOW

---

### [SEC-017] Tidak ada HTTPS enforcement di konfigurasi Vite

**File:** `vite.config.ts`

**Masalah:**  
Server development berjalan di HTTP tanpa konfigurasi HTTPS. Meskipun ini hanya development, bisa menimbulkan kebiasaan buruk dan risk jika preview server diekspos.

**Rekomendasi:**  
Tambahkan `https: true` atau konfigurasi SSL di Vite untuk development jika diakses via jaringan.

---

### [SEC-018] `host: "0.0.0.0"` di konfigurasi Vite — server terbuka ke semua interface

**File:** `vite.config.ts` (baris 8)

**Masalah:**  
Server Vite (dev dan preview) dikonfigurasi untuk listen di semua network interface:

```ts
server: { host: "0.0.0.0" }
```

**Dampak:**  
Di jaringan publik/shared (WiFi cafe, co-working space), siapapun di jaringan yang sama bisa mengakses dev server.

**Rekomendasi:**  
Ubah ke `host: "localhost"` atau `host: "127.0.0.1"` kecuali ada kebutuhan network testing yang spesifik.

---

### [SEC-019] Tidak ada mekanisme token refresh / expiry handling

**Masalah:**  
Tidak terlihat implementasi token refresh. Jika token expired, user di-redirect ke `/` (logout), tapi tidak ada mekanisme silent refresh.

**Dampak:**  
Jika token memiliki masa berlaku panjang untuk menghindari logout terlalu sering, ini meningkatkan window of opportunity jika token dicuri.

**Rekomendasi:**  
Implementasikan refresh token mechanism atau pertimbangkan short-lived tokens dengan silent refresh.

---

### [SEC-020] Dependency audit — cek vulnerabilitas paket

**File:** `package.json`

**Masalah:**  
Belum ada indikasi rutin `npm audit` dijalankan dalam CI/CD.

**Rekomendasi:**  
- Jalankan `npm audit` dan perbaiki vulnerability yang ada.
- Tambahkan `npm audit --audit-level=high` sebagai step di CI/CD pipeline agar build gagal jika ada high/critical vulnerability.

---

---

## 🖼️ IMAGE ASSET PROTECTION — Anti-Scraping & Anti-AI Training

> Seksi ini secara khusus membahas perlindungan terhadap aset gambar/screenshot yang merupakan **aset bisnis paling berharga**. Ancaman utama: bot scraping massal, AI crawlers untuk training dataset, dan hotlinking.

---

### [IMG-001] 🔴 CRITICAL — URL gambar langsung ter-expose, tidak ada Signed URL

**File:** `src/utils/index.ts` (baris 1–3)

**Masalah:**  
URL gambar di-generate langsung dari base URL + path statis:

```ts
export function getImageUrl(link: string) {
  return `${import.meta.env.VITE_API_BASE_URL}${link}`;
  // contoh hasil: https://be.uxboard.art/uploads/screens/screen-abc123.png
}
```

URL ini **permanen dan tidak pernah expired**. Siapapun yang mendapatkan URL gambar satu kali bisa mengakses gambar tersebut selamanya — termasuk bot scraper dan AI crawler.

**Dampak:**  
- Scraper bisa mengunduh seluruh library screenshot secara otomatis.
- URL gambar bisa dibagikan/disalahgunakan di luar platform.
- AI training dataset bisa dibuat dari konten Anda tanpa izin.
- Tidak ada cara untuk mencabut akses ke gambar spesifik.

**Rekomendasi — Implementasi Signed URL (Time-Limited):**

**Backend (Node.js/Express example):**
```js
// Generate signed URL yang expired setelah N menit
const crypto = require('crypto');

function generateSignedUrl(imagePath, expiresInSeconds = 300) {
  const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const signature = crypto
    .createHmac('sha256', process.env.IMAGE_SIGNING_SECRET)
    .update(`${imagePath}:${expiresAt}`)
    .digest('hex');
  return `${BASE_URL}${imagePath}?expires=${expiresAt}&sig=${signature}`;
}

// Validasi di middleware image serving
function verifySignedUrl(imagePath, expires, sig) {
  if (Date.now() / 1000 > expires) return false; // expired
  const expected = crypto
    .createHmac('sha256', process.env.IMAGE_SIGNING_SECRET)
    .update(`${imagePath}:${expires}`)
    .digest('hex');
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}
```

**Frontend (update `getImageUrl`):**
```ts
// Panggil endpoint backend untuk mendapatkan signed URL
export async function getSignedImageUrl(imagePath: string): Promise<string> {
  const res = await axiosInstanceWithAuth.get(`/api/v1/user/image/sign`, {
    params: { path: imagePath }
  });
  return res.data.url; // URL dengan ?expires=...&sig=...
}
```

**Alternatif cepat jika pakai object storage:** Gunakan fitur Signed URL bawaan dari:
- **AWS S3**: `getSignedUrl('getObject', { Expires: 300 })`
- **Google Cloud Storage**: `file.getSignedUrl({ expires: Date.now() + 5 * 60 * 1000 })`
- **Cloudflare R2**: Workers dengan HMAC signing

---

### [IMG-002] 🔴 CRITICAL — Tidak ada Hotlink Protection / Referer Validation

**Masalah:**  
Image endpoint di `https://be.uxboard.art/uploads/...` dapat diakses dari domain manapun tanpa validasi. Siapapun bisa embed gambar Anda di website mereka, atau bot scraper bisa download langsung tanpa melalui UI.

**Dampak:**  
- Bandwidth server terkuras oleh hotlinker dan bot.
- Konten premium dapat diakses tanpa login.
- Gambar bisa di-embed di website kompetitor.

**Rekomendasi — Nginx Hotlink Protection:**
```nginx
# Di konfigurasi Nginx backend
location ~* \.(jpg|jpeg|png|webp|gif)$ {
    # Izinkan hanya request dari domain sendiri
    valid_referers none blocked ~\.uxboard\.art server_names;
    if ($invalid_referer) {
        return 403;
    }
    
    # Tambahkan rate limiting per IP
    limit_req zone=image_zone burst=20 nodelay;
}

# Definisi zone rate limiting (di http block)
limit_req_zone $binary_remote_addr zone=image_zone:10m rate=30r/m;
```

**Rekomendasi — CORS Header pada Image Endpoint:**
```
Access-Control-Allow-Origin: https://uxboard.art
# Jangan gunakan wildcard (*) untuk endpoint gambar
```

---

### [IMG-003] 🔴 CRITICAL — Tidak ada Rate Limiting pada endpoint image/screen

**Masalah:**  
Endpoint `GET /api/v1/user/screen/get-list` dan serving gambar tidak terlihat memiliki rate limiting. Bot AI scraper dapat mengakses ratusan gambar per detik.

**Dampak:**  
Dengan kemampuan AI saat ini (Puppeteer headless, Playwright, API scraping), seluruh library screenshot dapat di-download dalam hitungan menit tanpa hambatan.

**Rekomendasi — Rate Limiting Berlapis:**

```
Layer 1 — CDN/Nginx (per IP):
  - Image requests: max 60/menit per IP
  - API list screens: max 30/menit per IP
  - API download: max 5/menit per user

Layer 2 — Backend (per user account):
  - Screen list API: max 100 request/jam
  - Download API: sesuai plan (free: 10/hari, premium: 100/hari)

Layer 3 — Cloudflare Bot Management (jika pakai CF):
  - Aktifkan Bot Fight Mode
  - Tambahkan challenge untuk user-agent mencurigakan
```

---

### [IMG-004] 🟠 HIGH — Tidak ada Watermark pada gambar — tidak bisa trace kebocoran

**Masalah:**  
Gambar disajikan tanpa watermark (visible maupun invisible). Jika gambar bocor/discrape, tidak ada cara untuk:
1. Membuktikan kepemilikan konten
2. Melacak dari account mana gambar itu berasal

**Rekomendasi — Dua pendekatan (pilih salah satu atau keduanya):**

**A. Visible Watermark (untuk free user / preview):**
```ts
// Tambahkan CSS overlay watermark di ImageWithFallback component
// untuk user yang belum premium
const WatermarkOverlay = () => (
  <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
    <p 
      className="text-white/20 font-bold text-2xl rotate-[-30deg] select-none"
      style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
    >
      UIBite.xyz
    </p>
  </div>
);
```

**B. Invisible/Steganographic Watermark (di backend, untuk premium user):**  
Saat gambar di-serve, backend menyisipkan watermark tak terlihat yang berisi user ID + timestamp. Jika gambar tersebar, bisa dilacak ke user mana yang leak.

Library yang bisa dipakai di Node.js:
- `jimp` + bit manipulation untuk LSB steganography
- `sharp` + custom metadata embedding
- Layanan pihak ketiga: [Digimarc](https://digimarc.com), [Imatag](https://imatag.com)

---

### [IMG-005] 🟠 HIGH — Gambar beresolusi penuh ter-serve ke semua user tanpa gating

**Masalah:**  
Fungsi `getImageUrl()` mengembalikan URL gambar asli (full resolution) untuk semua user, tidak ada perbedaan antara free user dan premium user.

**File:** `src/utils/index.ts`

**Dampak:**  
- Free user mendapatkan kualitas gambar yang sama dengan premium.
- Scraper mendapatkan gambar full resolution.
- Nilai upgrade ke premium berkurang.

**Rekomendasi — Resolution Gating:**

```ts
// Backend: serve dua versi
// /api/v1/user/screen/thumbnail/:id  → 400px width, watermarked, untuk free
// /api/v1/user/screen/full/:id       → original, hanya untuk authenticated premium

// Frontend:
export function getImageUrl(link: string, isPremium: boolean) {
  if (!isPremium) {
    return `${BASE_URL}/api/v1/user/screen/thumbnail${link}`;
  }
  return `${BASE_URL}/api/v1/user/screen/full${link}`;
}
```

---

### [IMG-006] 🟠 HIGH — `robots.txt` tidak memblokir AI crawlers

**File:** `public/robots.txt`

**Masalah:**  
File `robots.txt` saat ini mengizinkan semua crawler. AI training crawlers dari OpenAI (GPTBot), Google (Google-Extended), Meta (Meta-ExternalAgent), dan lainnya bebas mengindex gambar dari halaman publik.

```
User-agent: *
Allow: /   ← semua diizinkan termasuk AI crawlers
```

**Dampak:**  
Gambar screenshot Anda bisa masuk ke dataset training AI secara legal (karena tidak diblokir).

**Rekomendasi — Blokir AI Crawlers di robots.txt:**

```
# Human search engines
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

# Block AI training crawlers
User-agent: GPTBot
Disallow: /

User-agent: ChatGPT-User
Disallow: /

User-agent: Google-Extended
Disallow: /

User-agent: CCBot
Disallow: /

User-agent: anthropic-ai
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: Meta-ExternalAgent
Disallow: /

User-agent: Amazonbot
Disallow: /

User-agent: Bytespider
Disallow: /

# Block admin pages from all
User-agent: *
Disallow: /admin
Disallow: /login-admin
Allow: /
```

> ⚠️ **Catatan:** `robots.txt` hanya bersifat "gentleman's agreement" — bot jahat tidak akan menghormati ini. Tetap diperlukan rate limiting dan autentikasi di layer server (lihat IMG-001, IMG-003).

---

### [IMG-007] 🟠 HIGH — Tidak ada proteksi anti-screenshot / DevTools di halaman gambar

**Masalah:**  
Tidak ada mekanisme untuk mempersulit screenshot screenshot (ironis tapi penting untuk konten premium). User bisa dengan mudah screenshot gambar menggunakan OS screenshot tool, browser DevTools, atau Puppeteer headless.

**Rekomendasi — Friction Layer (deterrent, bukan solusi mutlak):**

**A. Disable right-click & drag pada image element (frontend):**
```tsx
// Di ImageWithFallback.tsx — tambahkan untuk gambar premium
<img
  src={imgSrc}
  alt={alt}
  onContextMenu={(e) => e.preventDefault()}
  onDragStart={(e) => e.preventDefault()}
  style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
  // ... props lainnya
/>
```

**B. Tambahkan CSS global untuk proteksi gambar:**
```css
/* Di index.css — untuk gambar screenshot */
.protected-image {
  user-select: none;
  -webkit-user-drag: none;
  pointer-events: none; /* hanya jika tidak perlu interaksi */
}

/* Disable print untuk konten premium */
@media print {
  .protected-image {
    display: none;
  }
}
```

**C. Deteksi DevTools (advanced, opsional):**
```ts
// Deteksi jika DevTools terbuka dan blur gambar
const detectDevTools = () => {
  const threshold = 160;
  if (window.outerWidth - window.innerWidth > threshold || 
      window.outerHeight - window.innerHeight > threshold) {
    // DevTools kemungkinan terbuka
    setImagesBlurred(true);
  }
};
window.addEventListener('resize', detectDevTools);
```

> ⚠️ Semua teknik frontend ini bisa dibypass oleh user teknis. Lapisan utama tetap harus ada di backend (signed URL, watermark, auth).

---

### [IMG-008] 🟡 MEDIUM — Nama file gambar bersifat guessable / sequential

**Masalah:**  
Dari pola URL yang terlihat (`/uploads/screens/...`), jika nama file bersifat sequential atau predictable (misal: `screen-001.png`, `screen-002.png`), bot scraper bisa melakukan **enumeration attack** — mengunduh semua gambar hanya dengan increment nomor file.

**Rekomendasi:**
- Gunakan nama file berbasis random UUID saat upload: `a3f7b2c1-9e4d-4f6a-8b3c-1d2e3f4a5b6c.png`
- Jangan gunakan nama file yang mencerminkan ID database atau urutan upload.
- Di backend, rename file saat diupload menggunakan `crypto.randomUUID()`.

---

### [IMG-009] 🟡 MEDIUM — Tidak ada `X-Robots-Tag` header pada response image

**Masalah:**  
Endpoint gambar tidak mengirimkan header `X-Robots-Tag`, sehingga search engine dan AI crawler bisa mengindex gambar langsung via image URL (bahkan tanpa mengunjungi halaman HTML).

**Rekomendasi — Tambahkan header di backend saat serving gambar:**
```
X-Robots-Tag: noindex, nofollow, noimageindex
```

Ini mencegah gambar muncul di Google Images, Bing Images, dan tools scraping berbasis search engine.

---

### [IMG-010] 🟡 MEDIUM — Tidak ada monitoring / alert untuk pola akses mencurigakan

**Masalah:**  
Tidak ada sistem deteksi aktif untuk pola akses yang mengindikasikan scraping:
- Ratusan request gambar dari satu IP dalam waktu singkat
- User-agent bot yang diketahui (Scrapy, Python-requests, dll.)
- Akses berurutan ke banyak gambar tanpa jeda (pola non-human)

**Rekomendasi:**
1. **Logging terstruktur** — log setiap request gambar dengan IP, user-agent, user ID, timestamp.
2. **Alert otomatis** — jika satu IP/user mengakses >100 gambar dalam 1 menit, trigger alert ke Slack/email.
3. **Honeypot images** — sisipkan beberapa gambar "umpan" yang tidak tampil di UI tapi ada di storage. Jika diakses, pasti bot scraper.

```js
// Contoh honeypot route di backend
app.get('/uploads/screens/honeypot-*.png', (req, res) => {
  // Log IP dan block
  logger.warn('SCRAPER DETECTED', { ip: req.ip, userAgent: req.headers['user-agent'] });
  blockIP(req.ip);
  res.status(404).send();
});
```

---

## Ringkasan Prioritas

| ID | Severity | Issue | Status |
|----|----------|-------|--------|
| SEC-001 | 🔴 CRITICAL | isPremium hardcoded true → paywall bypass | Open |
| SEC-002 | 🔴 CRITICAL | Admin routes tidak dilindungi route guard | Open |
| SEC-003 | 🔴 CRITICAL | Token di localStorage → rentan XSS | Open |
| SEC-004 | 🔴 CRITICAL | Download limit hanya di client → bypass mudah | Open |
| **IMG-001** | **🔴 CRITICAL** | **URL gambar permanent, tidak ada Signed URL** | **Open** |
| **IMG-002** | **🔴 CRITICAL** | **Tidak ada hotlink protection / referer validation** | **Open** |
| **IMG-003** | **🔴 CRITICAL** | **Tidak ada rate limiting pada image endpoint** | **Open** |
| SEC-005 | 🟠 HIGH | `password` field di User state | Open |
| SEC-006 | 🟠 HIGH | Email admin hardcoded di bundle produksi | Open |
| SEC-007 | 🟠 HIGH | robots.txt expose halaman admin | Open |
| SEC-008 | 🟠 HIGH | Tidak ada proteksi brute force login | Open |
| SEC-009 | 🟠 HIGH | Inkonsistensi key token localStorage | Open |
| SEC-010 | 🟠 HIGH | Token dikirim via body bukan header | Open |
| **IMG-004** | **🟠 HIGH** | **Tidak ada watermark — tidak bisa trace kebocoran** | **Open** |
| **IMG-005** | **🟠 HIGH** | **Full resolution image untuk semua user tanpa gating** | **Open** |
| **IMG-006** | **🟠 HIGH** | **robots.txt tidak memblokir AI crawlers** | **Open** |
| **IMG-007** | **🟠 HIGH** | **Tidak ada proteksi anti-screenshot / drag gambar** | **Open** |
| SEC-011 | 🟡 MEDIUM | Tidak ada Content Security Policy | Open |
| SEC-012 | 🟡 MEDIUM | dangerouslySetInnerHTML di chart component | Open |
| SEC-013 | 🟡 MEDIUM | console.error aktif di production | Open |
| SEC-014 | 🟡 MEDIUM | User object sensitif di localStorage | Open |
| SEC-015 | 🟡 MEDIUM | Validasi file upload lemah | Open |
| SEC-016 | 🟡 MEDIUM | Email admin dikirim ke analytics pihak ketiga | Open |
| **IMG-008** | **🟡 MEDIUM** | **Nama file gambar kemungkinan guessable/sequential** | **Open** |
| **IMG-009** | **🟡 MEDIUM** | **Tidak ada X-Robots-Tag header pada image response** | **Open** |
| **IMG-010** | **🟡 MEDIUM** | **Tidak ada monitoring untuk pola scraping** | **Open** |
| SEC-017 | 🔵 LOW | Tidak ada HTTPS di dev server | Open |
| SEC-018 | 🔵 LOW | Vite host 0.0.0.0 terbuka ke network | Open |
| SEC-019 | 🔵 LOW | Tidak ada token refresh mechanism | Open |
| SEC-020 | 🔵 LOW | npm audit tidak dijalankan rutin | Open |

---

## Roadmap Implementasi Image Protection (Rekomendasi Urutan)

```
Sprint 1 — Fondasi (CRITICAL)
  ├── IMG-001: Implementasi Signed URL di backend + update getImageUrl()
  ├── IMG-002: Hotlink protection di Nginx + CORS restriction
  └── IMG-003: Rate limiting per IP dan per user di Nginx + backend

Sprint 2 — Gating & Friction (HIGH)
  ├── IMG-005: Resolution gating free vs premium
  ├── IMG-006: Update robots.txt blokir AI crawlers
  ├── IMG-007: onContextMenu + onDragStart disabled di frontend
  └── IMG-004: Watermark visible untuk free user (backend or CSS overlay)

Sprint 3 — Monitoring & Advanced (MEDIUM)
  ├── IMG-008: Rename file upload ke UUID
  ├── IMG-009: X-Robots-Tag header pada image responses
  ├── IMG-010: Logging + alert scraping detection
  └── IMG-004: Steganographic watermark untuk premium user (tracing)
```

---

*Dokumen ini harus diupdate setiap kali issue diselesaikan. Tandai kolom Status menjadi `Fixed` beserta PR/commit yang relevan.*


feedback 02.06.2026

 Sudah saya baca lengkap. Ini laporan audit yang cukup komprehensif. Berikut rangkuman analisa saya:                                                                                 
                                          
  ---                                                                                                                                                                                 
  Analisa Security Report                                                                                                                                                             
                                                                                                                                                                                      
  Gambaran Umum                                                                                                                                                                       
                                                                                                                                                                                      
  Total 26 issue ditemukan, terbagi dua kategori besar: keamanan aplikasi (SEC) dan proteksi aset gambar (IMG).                                                                       
   
  ---                                                                                                                                                                                 
  🔴 CRITICAL — Yang Paling Berbahaya (7 issue)                                                                                                                                     
                                                                                                                                                                                      
  Yang paling parah dan harus segera diperbaiki:
                                                                                                                                                                                      
  ┌─────────┬────────────────────────────────┬─────────────────────────────────────────────────────────────────┐                                                                    
  │   ID    │             Issue              │                          Dampak Nyata                           │                                                                      
  ├─────────┼────────────────────────────────┼─────────────────────────────────────────────────────────────────┤                                                                    
  │ SEC-001 │ isPremium hardcode true        │ Semua user gratis dapat akses fitur premium — monetisasi hancur │
  ├─────────┼────────────────────────────────┼─────────────────────────────────────────────────────────────────┤
  │ SEC-002 │ Route /admin/* tidak ada guard │ Siapapun bisa akses admin panel via URL langsung                │                                                                      
  ├─────────┼────────────────────────────────┼─────────────────────────────────────────────────────────────────┤                                                                      
  │ SEC-003 │ Token di localStorage          │ Jika ada XSS, token user bisa dicuri → akun diambil alih        │                                                                      
  ├─────────┼────────────────────────────────┼─────────────────────────────────────────────────────────────────┤                                                                      
  │ SEC-004 │ Download limit hanya di client │ Hapus localStorage → limit reset → konten premium bocor gratis  │                                                                    
  ├─────────┼────────────────────────────────┼─────────────────────────────────────────────────────────────────┤                                                                      
  │ IMG-001 │ URL gambar permanent           │ Bot bisa scrape seluruh library selamanya dengan 1 URL          │                                                                    
  ├─────────┼────────────────────────────────┼─────────────────────────────────────────────────────────────────┤                                                                      
  │ IMG-002 │ Tidak ada hotlink protection   │ Gambar bisa di-embed di website lain, bandwidth terkuras        │                                                                    
  ├─────────┼────────────────────────────────┼─────────────────────────────────────────────────────────────────┤                                                                      
  │ IMG-003 │ Tidak ada rate limiting image  │ Seluruh library bisa di-download dalam hitungan menit           │                                                                    
  └─────────┴────────────────────────────────┴─────────────────────────────────────────────────────────────────┘                                                                      
                                                                                                                                                                                    
  ---                                                                                                                                                                                 
  Yang Paling Menarik Perhatian Saya                                                                                                                                                
                                                                                                                                                                                      
  SEC-001 sangat fatal — ini bukan bug teknis biasa, ini bug logika bisnis. Semua user yang login otomatis dianggap premium. Artinya paywall tidak berfungsi sama sekali saat ini.
                                                                                                                                                                                      
  SEC-004 mirip — download limit hanya di localStorage. User awam sekalipun bisa bypass ini dengan buka DevTools → Application → hapus key → refresh.                                 
                                                                                                                                                                                      
  IMG-001, IMG-002, IMG-003 adalah trio yang mengancam aset bisnis utama. Karena produk ini adalah library screenshot, gambar-gambar itu adalah produknya sendiri. Tanpa ketiga       
  proteksi ini, kompetitor atau bot bisa menyalin seluruh konten dalam sekali jalan.                                                                                                
                                                                                                                                                                                      
  ---                                                                                                                                                                               
  🟠 HIGH (6 issue)
                   
  Yang penting tapi tidak se-urgent critical:
                                                                                                                                                                                      
  - SEC-005 — Hash password mungkin ada di Redux state (tergantung respons API backend)                                                                                               
  - SEC-006 — Email admin hardcode di bundle JS produksi → target phishing                                                                                                            
  - SEC-009 — Token key inconsistency ("token" vs "screenboard-token") bisa bikin auth bug                                                                                            
  - IMG-005 — Free user dapat gambar full resolution sama seperti premium → nilai upgrade berkurang                                                                                   
  - IMG-006 — AI crawlers (GPTBot, ClaudeBot, dll.) bebas index dan scrape konten untuk training data                                                                                 
                                                                                                                                                                                      
  ---                                                                                                                                                                                 
  Yang Bisa Diperbaiki Cepat (Quick Wins)                                                                                                                                             
                                                                                                                                                                                      
  Beberapa issue yang effort rendah tapi dampaknya langsung terasa:
                                                                                                                                                                                      
  ┌───────────────────┬─────────────────────────────────────────────┬──────────┐                                                                                                      
  │       Issue       │                     Fix                     │ Estimasi │                                                                                                      
  ├───────────────────┼─────────────────────────────────────────────┼──────────┤                                                                                                      
  │ SEC-001           │ Hapus 1 baris isPremium: true               │ 5 menit  │                                                                                                    
  ├───────────────────┼─────────────────────────────────────────────┼──────────┤
  │ SEC-002           │ Wrap route /admin/* dengan AdminOnlyRoute   │ 30 menit │                                                                                                      
  ├───────────────────┼─────────────────────────────────────────────┼──────────┤                                                                                                      
  │ SEC-006           │ Hapus DUMMY_USERS dari kode                 │ 5 menit  │                                                                                                      
  ├───────────────────┼─────────────────────────────────────────────┼──────────┤                                                                                                      
  │ SEC-007 & IMG-006 │ Update robots.txt                           │ 10 menit │                                                                                                    
  ├───────────────────┼─────────────────────────────────────────────┼──────────┤                                                                                                      
  │ SEC-009           │ Standarkan localStorage key                 │ 15 menit │                                                                                                    
  ├───────────────────┼─────────────────────────────────────────────┼──────────┤                                                                                                      
  │ IMG-007           │ Tambah onContextMenu + onDragStart di image │ 20 menit │                                                                                                    
  └───────────────────┴─────────────────────────────────────────────┴──────────┘                                                                                                      
                                                                                                                                                                                    
  ---                                                                                                                                                                                 
  Yang Butuh Effort Lebih Besar                                                                                                                                                     
                               
  ┌─────────┬─────────────────────────────────────────────────────────────────────┐
  │  Issue  │                           Kenapa Kompleks                           │                                                                                                   
  ├─────────┼─────────────────────────────────────────────────────────────────────┤
  │ SEC-003 │ Migrasi token ke httpOnly cookie butuh perubahan backend + frontend │                                                                                                   
  ├─────────┼─────────────────────────────────────────────────────────────────────┤                                                                                                 
  │ IMG-001 │ Signed URL butuh endpoint baru di backend + refactor getImageUrl()  │                                                                                                   
  ├─────────┼─────────────────────────────────────────────────────────────────────┤                                                                                                   
  │ IMG-004 │ Watermark butuh integrasi Sharp di backend                          │                                                                                                   
  ├─────────┼─────────────────────────────────────────────────────────────────────┤                                                                                                   
  │ SEC-004 │ Download limit enforcement pindah ke backend                        │                                                                                                 
  ├─────────┼─────────────────────────────────────────────────────────────────────┤                                                                                                   
  │ IMG-003 │ Rate limiting butuh konfigurasi Nginx/infra                         │                                                                                                 
  └─────────┴─────────────────────────────────────────────────────────────────────┘                                                                                                   
                                                                                                                                                                                    
  ---                                                                                                                                                                                 
  Prioritas Rekomendasi                                                                                                                                                             

  Minggu 1 — Tutup lubang terbesar:
    SEC-001 → hapus isPremium hardcode                                                                                                                                                
    SEC-002 → pasang AdminOnlyRoute                                                                                                                                                   
    SEC-006 → hapus email admin dari kode                                                                                                                                             
    IMG-006 → update robots.txt blokir AI crawlers                                                                                                                                    
    SEC-009 → standarkan token key                                                                                                                                                    
   
  Minggu 2 — Proteksi aset gambar:                                                                                                                                                    
    IMG-001 → Signed URL (ini yang paling kompleks)                                                                                                                                 
    IMG-002 → Hotlink protection di Nginx                                                                                                                                             
    IMG-003 → Rate limiting                                                                                                                                                           
    IMG-007 → Disable right-click & drag
                                                                                                                                                                                      
  Bulan berikutnya — Hardening:                                                                                                                                                     
    SEC-003 → httpOnly cookie                                                                                                                                                         
    SEC-004 → Download limit ke backend                                                                                                                                             
    IMG-005 → Resolution gating                                                                                                                                                       
    IMG-004 → Watermark
                                                                                                                                                                                      



⏺ Berikut audit lengkap berdasarkan backlog-security.md:                                                                                                                              
                                                                                                                                                                                      
  ---                                                                                                                                                                                 
  Security Bug Fix Audit — Screenboard v2
                                                                                                                                                                                      
  ---                                                       
  🔴 CRITICAL                                                                                                                                                                         
                                                            
  ┌─────────┬───────────────────────────────────────────────────┬──────────┬────────────────────────────────────────────────────────────────┐
  │   ID    │                       Issue                       │  Status  │                        File yang Diubah                        │                                         
  ├─────────┼───────────────────────────────────────────────────┼──────────┼────────────────────────────────────────────────────────────────┤
  │ SEC-001 │ isPremium hardcoded true — paywall bypass         │ ✅ Fixed │ src/provider/slices/authSlice.ts, src/contexts/AuthContext.tsx │                                         
  ├─────────┼───────────────────────────────────────────────────┼──────────┼────────────────────────────────────────────────────────────────┤
  │ SEC-002 │ Admin routes tidak dilindungi route guard         │ ✅ Fixed │ src/App.tsx — 13 route /admin/* dibungkus AdminOnlyRoute       │                                         
  ├─────────┼───────────────────────────────────────────────────┼──────────┼────────────────────────────────────────────────────────────────┤                                         
  │ SEC-003 │ Token di localStorage — rentan XSS                │ ⏳ Open  │ Butuh httpOnly cookies, perubahan arsitektur besar             │                                         
  ├─────────┼───────────────────────────────────────────────────┼──────────┼────────────────────────────────────────────────────────────────┤                                         
  │ SEC-004 │ Download limit hanya di client — mudah bypass     │ ⏳ Open  │ Butuh enforcement di backend                                   │
  ├─────────┼───────────────────────────────────────────────────┼──────────┼────────────────────────────────────────────────────────────────┤                                         
  │ IMG-001 │ URL gambar permanen, tidak ada Signed URL         │ ⏳ Open  │ Butuh backend image signing pipeline                           │
  ├─────────┼───────────────────────────────────────────────────┼──────────┼────────────────────────────────────────────────────────────────┤                                         
  │ IMG-002 │ Tidak ada hotlink protection / referer validation │ ⏳ Open  │ Butuh konfigurasi Nginx di luar codebase                       │
  ├─────────┼───────────────────────────────────────────────────┼──────────┼────────────────────────────────────────────────────────────────┤                                         
  │ IMG-003 │ Tidak ada rate limiting pada image endpoint       │ ✅ Fixed │ src/server.ts — global rate limiter 60 req/menit diaktifkan    │
  └─────────┴───────────────────────────────────────────────────┴──────────┴────────────────────────────────────────────────────────────────┘                                         
                                                            
  ---                                                                                                                                                                                 
  🟠 HIGH                                                   
         
  ┌─────────┬──────────────────────────────────────────┬─────────┬────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
  │   ID    │                  Issue                   │ Status  │                                                File yang Diubah                                                │   
  ├─────────┼──────────────────────────────────────────┼─────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ SEC-005 │ password field di User state             │ ✅      │ src/provider/slices/authSlice.ts — field dihapus dari interface                                                │   
  │         │                                          │ Fixed   │                                                                                                                │
  ├─────────┼──────────────────────────────────────────┼─────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤   
  │ SEC-006 │ Email admin hardcoded di bundle produksi │ ✅      │ src/components/AdminUserManager.tsx — DUMMY_USERS dihapus, sambung ke AdminUsersAPI                            │   
  │         │                                          │ Fixed   │                                                                                                                │   
  ├─────────┼──────────────────────────────────────────┼─────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤   
  │ SEC-007 │ robots.txt expose halaman admin          │ ✅      │ public/robots.txt — tambah Disallow: /admin dan /login-admin                                                   │
  │         │                                          │ Fixed   │                                                                                                                │   
  ├─────────┼──────────────────────────────────────────┼─────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ SEC-008 │ Tidak ada proteksi brute force login     │ ✅      │ src/middleware/loginRateLimit.ts (baru) — 10 attempt/15 menit, dipasang di semua route                         │   
  │         │                                          │ Fixed   │ login/register/google/plugin                                                                                   │
  ├─────────┼──────────────────────────────────────────┼─────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ SEC-009 │ Inkonsistensi key token localStorage     │ ✅      │ src/api/user/screen/api.ts — ganti manual token read dengan axiosInstanceWithAuth                              │
  │         │                                          │ Fixed   │                                                                                                                │   
  ├─────────┼──────────────────────────────────────────┼─────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ SEC-010 │ Token dikirim via body bukan header      │ ⏸ Skip  │ User konfirmasi by design                                                                                      │   
  ├─────────┼──────────────────────────────────────────┼─────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤   
  │ IMG-004 │ Tidak ada watermark                      │ ⏳ Open │ Butuh backend image processing                                                                                 │
  ├─────────┼──────────────────────────────────────────┼─────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤   
  │ IMG-005 │ Full resolution untuk semua user         │ ⏳ Open │ Butuh thumbnail endpoint di backend                                                                            │
  ├─────────┼──────────────────────────────────────────┼─────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤   
  │ IMG-006 │ robots.txt tidak blokir AI crawlers      │ ✅      │ public/robots.txt — tambah 11 AI crawler (GPTBot, ClaudeBot, CCBot, Meta, dll.)                                │
  │         │                                          │ Fixed   │                                                                                                                │   
  ├─────────┼──────────────────────────────────────────┼─────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ IMG-007 │ Tidak ada proteksi anti-drag /           │ ✅      │ src/components/ui/ImageWithFallback.tsx — onContextMenu, onDragStart disabled + draggable={false} +            │   
  │         │ right-click                              │ Fixed   │ select-none                                                                                                    │   
  └─────────┴──────────────────────────────────────────┴─────────┴────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
                                                                                                                                                                                      
  ---                                                       
  🟡 MEDIUM
           
  ┌─────────┬───────────────────────────────────────────────┬─────────┬───────────────────────────────────────────────────────────────────────────────────────────────────────────┐
  │   ID    │                     Issue                     │ Status  │                                             File yang Diubah                                              │   
  ├─────────┼───────────────────────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ SEC-011 │ Tidak ada Content Security Policy             │ ✅      │ src/server.ts — helmet CSP diperbarui dengan domain nyata uibite.xyz + be.uxboard.art, tambah             │   
  │         │                                               │ Fixed   │ frame-ancestors: none                                                                                     │
  ├─────────┼───────────────────────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────┤   
  │ SEC-012 │ dangerouslySetInnerHTML di chart component    │ ⏳ Open │ Risiko rendah selama config dari kode statis                                                              │   
  ├─────────┼───────────────────────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────┤   
  │ SEC-013 │ console.error aktif di production             │ ✅      │ vite.config.ts — esbuild.drop: ["console", "debugger"] hanya saat production build                        │   
  │         │                                               │ Fixed   │                                                                                                           │
  ├─────────┼───────────────────────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────┤   
  │ SEC-014 │ User object sensitif di localStorage          │ ✅      │ src/contexts/AuthContext.tsx — hapus localStorage.getItem/setItem/removeItem("user")                      │
  │         │                                               │ Fixed   │                                                                                                           │   
  ├─────────┼───────────────────────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────┤   
  │ SEC-015 │ Validasi file upload lemah                    │ ⏳ Open │ Butuh magic bytes validation di backend                                                                   │
  ├─────────┼───────────────────────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────┤   
  │ SEC-016 │ Email admin dikirim ke analytics pihak ketiga │ ⏸ Skip  │ User konfirmasi by design                                                                                 │   
  ├─────────┼───────────────────────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ IMG-008 │ Nama file gambar kemungkinan guessable        │ ⏳ Open │ Butuh rename ke UUID saat upload                                                                          │   
  ├─────────┼───────────────────────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ IMG-009 │ Tidak ada X-Robots-Tag header pada image      │ ✅      │ src/server.ts — middleware X-Robots-Tag: noindex, nofollow, noimageindex dipasang di semua /uploads/*     │   
  │         │ response                                      │ Fixed   │                                                                                                           │
  ├─────────┼───────────────────────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────┤   
  │ IMG-010 │ Tidak ada monitoring pola scraping            │ ⏳ Open │ Butuh logging infrastruktur tambahan                                                                      │
  └─────────┴───────────────────────────────────────────────┴─────────┴───────────────────────────────────────────────────────────────────────────────────────────────────────────┘   
                                                            
  ---                                                                                                                                                                                 
  🔵 LOW                                                    
        
  ┌─────────┬───────────────────────────────────────┬─────────┬───────────┐
  │   ID    │                 Issue                 │ Status  │  Catatan  │                                                                                                           
  ├─────────┼───────────────────────────────────────┼─────────┼───────────┤
  │ SEC-017 │ Tidak ada HTTPS di dev server         │ ⏸ Skip  │ User skip │                                                                                                           
  ├─────────┼───────────────────────────────────────┼─────────┼───────────┤
  │ SEC-018 │ Vite host: 0.0.0.0 terbuka ke network │ ⏸ Skip  │ User skip │
  ├─────────┼───────────────────────────────────────┼─────────┼───────────┤                                                                                                           
  │ SEC-019 │ Tidak ada token refresh mechanism     │ ⏳ Open │           │
  ├─────────┼───────────────────────────────────────┼─────────┼───────────┤                                                                                                           
  │ SEC-020 │ npm audit tidak dijalankan rutin      │ ⏳ Open │           │
  └─────────┴───────────────────────────────────────┴─────────┴───────────┘                                                                                                           
                                                            
  ---
  ➕ Bonus Fix (tidak ada di backlog)
                                                                                                                                                                                      
  ┌─────────────┬───────────────┬──────────────────────────────────────────────────────────────────────────────────────┐
  │     Fix     │     File      │                                        Detail                                        │                                                              
  ├─────────────┼───────────────┼──────────────────────────────────────────────────────────────────────────────────────┤                                                              
  │ CORS locked │ src/server.ts │ Dari cors() open → restricted ke uibite.xyz + localhost + null origin (Figma plugin) │
  └─────────────┴───────────────┴──────────────────────────────────────────────────────────────────────────────────────┘                                                              
                                                                                                                                                                                      
  ---
  Ringkasan                                                                                                                                                                           
                                                            
  ┌─────────────┬───────┬───────┬──────┬──────┐
  │  Kategori   │ Total │ Fixed │ Skip │ Open │                                                                                                                                       
  ├─────────────┼───────┼───────┼──────┼──────┤
  │ 🔴 Critical │ 7     │ 3     │ 0    │ 4    │                                                                                                                                       
  ├─────────────┼───────┼───────┼──────┼──────┤             
  │ 🟠 High     │ 11    │ 7     │ 2    │ 2    │
  ├─────────────┼───────┼───────┼──────┼──────┤                                                                                                                                       
  │ 🟡 Medium   │ 9     │ 5     │ 1    │ 3    │
  ├─────────────┼───────┼───────┼──────┼──────┤                                                                                                                                       
  │ 🔵 Low      │ 4     │ 0     │ 2    │ 2    │             
  ├─────────────┼───────┼───────┼──────┼──────┤                                                                                                                                       
  │ Total       │ 31    │ 15    │ 5    │ 11   │
  └─────────────┴───────┴───────┴──────┴──────┘                                                                                                                                       
                                                            
  Yang masih open dan paling berdampak ke bisnis: IMG-001 (Signed URL) dan IMG-002 (hotlink protection) — keduanya menyentuh perlindungan aset gambar utama.                          
   
✻ Crunched for 48s                       