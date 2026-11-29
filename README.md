# Paradis Editorial Elegance — Eren & Mikasa Digital Wedding Invitation

Aplikasi undangan pernikahan digital interaktif bertema *Attack on Titan* (mempelai fiktif **Eren Yeager & Mikasa Ackerman**) yang dirancang sebagai **flagship engineering portfolio piece**. Menggabungkan estetika editorial kelas atas (*Kinfolk / Vogue Wedding* berpadu motif lore *Paradis & Survey Corps*) dengan arsitektur full-stack Next.js 16 + Supabase yang ringan, aman, dan *mobile-first*.

> **Single Source of Truth:** Spesifikasi teknis lengkap, ERD, diagram Mermaid, dan matriks edge-case tersedia di [`../ARCHITECTURE.md`](../ARCHITECTURE.md).

---

## Engineering Highlights (Untuk Recruiter & Hiring Manager)

- **Next.js 16 Partial Prerendering (`cacheComponents: true`):** Shell statis dikirim seketika sementara personalisasi tamu `?to=` di-stream melalui `<Suspense>`, dengan komponen waktu (`CountdownTimer`) terisolasi dari SSR agar bebas *hydration mismatch*.
- **Zero-Waste Media & Facade Pattern (`M07`):** `LiteVideoFacade` tidak me-mount `<video>` atau `<iframe>` saat *initial load* (0 byte video sebelum tombol Play diklik), lalu otomatis memancarkan event `aot:media-play` untuk menjeda musik latar.
- **Cross-Platform Web Audio Engine (`M03`):** Mematuhi *autoplay policy* iOS Safari & Chrome lewat pemutaran sinkron saat klik cover, transisi volume `GainNode` (`0.0 -> 0.45` dalam `1200ms`) dengan fallback untuk perangkat yang mengunci `audio.volume` sebagai *read-only*, plus jeda otomatis saat `document.visibilitychange`.
- **Secure-by-Design Full-Stack Persistence (`M08` & `M09`):**
  - **Row Level Security (RLS):** Akses publik (`anon`) dibatasi **hanya** `SELECT` pada tabel `wishes` (`is_visible = true`). Tabel `rsvps` tertutup penuh bagi pembacaan/penulisan langsung dari browser.
  - **API Route Gatekeeper (`/api/rsvp`, `/api/wishes`):** Validasi skema bersama via **Zod**, *honeypot trap* (`website_url` silent drop), **IP-hash sliding-window rate limiter** (maks. 5 request / 60 detik -> HTTP `429`), dan sanitasi XSS plain-text sebelum masuk database.
  - **Optimistic UI & Realtime Deduplication:** Ucapan pengirim tampil instan memakai `client_mutation_id` (UUID v4) lalu direkonsiliasi tanpa duplikasi ketika event **Supabase Realtime (`INSERT`)** diterima.
- **Mobile & Accessibility Polish:** Dukungan `100dvh` (`@supports` fallback), fallback clipboard (`execCommand`) untuk WebView lama, `.ics` RFC 5545 client-side generator dengan deteksi In-App Browser (WhatsApp/Instagram), *focus trap* + swipe Lightbox, serta `<MotionConfig reducedMotion="user">` dan animasi GPU-composited murni (`transform`, `opacity`, `clip-path`).

---

## Peta 11 Modul Inti (`M01`–`M11`)

| ID | Modul | Komponen Utama |
| :--- | :--- | :--- |
| **M01** | Cover & Sampul Interaktif (`?to=` personalization, scroll lock) | `CoverOverlay.tsx`, `GuestContext.tsx` |
| **M02** | Profil Mempelai & Linimasa Kisah Cinta (Year 845–857) | `CoupleProfile.tsx`, `LoveStoryTimeline.tsx` |
| **M03** | Tema & Musik Latar Persisten (`GainNode` fade-in) | `AudioContext.tsx`, `AudioController.tsx` |
| **M04** | Detail Waktu (Akad & Resepsi WIB) + Countdown Timer | `CountdownTimer.tsx`, `EventDetails.tsx`, `useCountdown.ts` |
| **M05** | Integrasi Peta (Google Maps, Waze) & Kalender (`.ics`) | `MapCalendarActions.tsx`, `src/lib/calendar.ts` |
| **M06** | Protokol Acara & 5 Interactive Dress Code Swatches | `EventProtocol.tsx` |
| **M07** | Galeri Bento Grid, Lightbox Zoom/Swipe & Video Facade | `GallerySection.tsx`, `LightboxModal.tsx`, `LiteVideoFacade.tsx` |
| **M08** | RSVP Online Dinamis (`pax_count` hide on `not_attending`) | `RsvpSection.tsx`, `src/app/api/rsvp/route.ts` |
| **M09** | Buku Tamu Real-Time (Optimistic UI & Cursor Pagination) | `WishesSection.tsx`, `src/app/api/wishes/route.ts` |
| **M10** | Amplop Digital (1-Klik Salin Bank, QRIS & Alamat Fisik) | `DigitalGiftSection.tsx`, `useClipboard.ts` |
| **M11** | Live Streaming Simulation Mode (`UPCOMING`/`LIVE`/`ENDED`) | `LiveStreamSection.tsx` |

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, `cacheComponents`) + React 19 + TypeScript (`strict: true`)
- **Styling & Typography:** Tailwind CSS v4 (`@theme inline`) + `next/font/google` (`Cormorant Garamond`, `Cinzel`, `Plus Jakarta Sans`, `JetBrains Mono`)
- **Animation & Icons:** Framer Motion (`LazyMotion` + `domAnimation`) + `lucide-react`
- **Forms & Validation:** `react-hook-form` + `zod` + `@hookform/resolvers`
- **Database & Realtime:** Supabase PostgreSQL + Realtime + Row Level Security

---

## Menjalankan Proyek Secara Lokal

### 1. Instalasi Dependencies
```bash
npm install
```

### 2. Konfigurasi Environment Variables
Salin `.env.example` menjadi `.env.local` dan lengkapi kredensial Supabase Anda:
```bash
cp .env.example .env.local
```

Variabel yang diperlukan:
- `NEXT_PUBLIC_SITE_URL` — URL publik aplikasi (contoh `http://localhost:3000`)
- `NEXT_PUBLIC_SUPABASE_URL` — URL project Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Anon public key Supabase
- `SUPABASE_SERVICE_ROLE_KEY` — Service role key (server-only, jangan diberi prefix `NEXT_PUBLIC_`)
- `IP_HASH_SALT` — String rahasia acak (>= 32 karakter) untuk hashing IP rate-limiter

### 3. Migrasi Database Supabase
Jalankan seluruh SQL pada [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) di **Supabase SQL Editor** untuk membuat tabel `rsvps` & `wishes`, indeks performa, kebijakan RLS, serta mengaktifkan `supabase_realtime` pada `public.wishes`.

### 4. Jalankan Development Server & Verifikasi
```bash
npm run dev
```

Verifikasi kualitas kode & build produksi:
```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## Link Demo untuk Recruiter Testing

Live Deployment: [https://wedding-paradis-aot.vercel.app/](https://wedding-paradis-aot.vercel.app/)

Gunakan tautan produksi resmi berikut (atau ganti host dengan `http://localhost:3000` saat pengujian lokal):

- **Personalisasi Tamu Standar:** [https://wedding-paradis-aot.vercel.app/?to=Hiring+Manager](https://wedding-paradis-aot.vercel.app/?to=Hiring+Manager)
- **Personalisasi Tamu Lore:** [https://wedding-paradis-aot.vercel.app/?to=Levi+Ackerman](https://wedding-paradis-aot.vercel.app/?to=Levi+Ackerman)
- **Uji Sanitasi XSS Query:** [https://wedding-paradis-aot.vercel.app/?to=%3Cscript%3Ealert(1)%3C%2Fscript%3E](https://wedding-paradis-aot.vercel.app/?to=%3Cscript%3Ealert(1)%3C%2Fscript%3E) (otomatis fallback ke `"Tamu Undangan Terhormat"`)
- **Uji Fallback Tanpa Query:** [https://wedding-paradis-aot.vercel.app/](https://wedding-paradis-aot.vercel.app/)
