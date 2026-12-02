# TelurTernak — Sistem Informasi Produksi & Stok Telur Bebek

Fullstack web app untuk pendataan produksi & stok telur bebek. Dibangun dengan Next.js 16 + Prisma + PostgreSQL.

## Deploy ke Vercel (cepat)

### Persiapan (5 menit)

1. **Siapkan PostgreSQL database** gratis di salah satu:
   - **Neon** (https://neon.tech) — recommended, serverless Postgres
   - **Supabase** (https://supabase.com)
   - **Vercel Postgres** (https://vercel.com/storage/postgres)

   Dapatkan connection string format:
   ```
   postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
   ```

2. **Push kode ke GitHub** (jika belum):
   ```bash
   git init
   git add .
   git commit -m "TelurTernak initial"
   git branch -M main
   git remote add origin https://github.com/USERNAME/telurternak.git
   git push -u origin main
   ```

### Deploy di Vercel

1. Buka https://vercel.com → **New Project** → import repository GitHub Anda.
2. Framework Preset: **Next.js** (otomatis terdeteksi).
3. **Environment Variables** — tambah 3 variable ini sebelum klik Deploy:

   | Name | Value |
   |------|-------|
   | `DATABASE_URL` | connection string PostgreSQL dari Neon/Supabase/Vercel Postgres |
   | `NEXTAUTH_SECRET` | generate dengan: `openssl rand -base64 32` |
   | `NEXTAUTH_URL` | `https://NAMA-PROJECT-ANDA.vercel.app` (ganti dengan URL produksi Vercel) |

4. Klik **Deploy**. Tunggu 2-3 menit sampai build selesai.

### Setup Database di Produksi

Setelah deploy pertama berhasil, schema belum ada di database. Anda perlu push schema + seed admin:

**Option A — Lewat Vercel CLI (recommended)**

```bash
npm i -g vercel
vercel login
vercel link              # link ke project yang baru di-deploy
vercel env pull .env.production.local   # tarik env vars ke file lokal

# Push schema ke Postgres
npx prisma db push --accept-data-loss

# Seed admin user + data demo
npm run db:seed
```

**Option B — Lewat lokal dengan DATABASE_URL production**

```bash
# Set DATABASE_URL sementara ke connection string produksi
export DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"

npx prisma db push --accept-data-loss
npm run db:seed
```

### Verifikasi

1. Buka URL produksi Vercel Anda.
2. Login dengan `admin` / `admin123` (ganti password setelah login pertama!).
3. Coba tambah produksi, telur keluar, cek laporan export PDF/Excel.

## Akun Demo (dev lokal)

- **Admin**: `admin` / `admin123`

## Cara Menjalankan Lokal (Development)

```bash
# Install dependency
npm install        # atau: bun install / pnpm install

# Copy env
cp .env.example .env
# Edit .env: isi DATABASE_URL dengan PostgreSQL lokal atau cloud

# Push database schema
npm run db:push

# Seed data awal (admin + data demo)
npm run db:seed

# Jalankan dev server
npm run dev
```

Buka `http://localhost:3000`, login dengan `admin` / `admin123`.

## Fitur

1. **Login & Logout** — NextAuth + JWT, password ter-hash bcrypt
2. **Dashboard** — ringkasan produksi hari ini, stok, telur keluar, grafik 7 hari, komposisi stok, aktivitas terbaru
3. **Data Produksi** — CRUD produksi telur dengan kualitas (Layak Jual / Perlu Sortir)
4. **Data Stok** — computed stock, breakdown kualitas, warning stok menipis, penyesuaian/opname
5. **Telur Keluar** — CRUD dengan **5 tipe**: Penjualan (JUAL), Telur Pecah (PECAH), Retur (RETUR), Hadiah (HADIAH), Konsumsi Internal (KONSUMSI)
6. **Riwayat Pendataan** — timeline gabungan produksi + outgoing + adjustment, filter & search, export CSV
7. **Laporan** — harian/bulanan, **export PDF & Excel**, cetak browser
8. **Pengguna** — CRUD user, role (ADMIN/OPERATOR/VIEWER), aktivasi/penonaktifan akun

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript 5, Tailwind CSS 4, shadcn/ui, Lucide icons, Recharts, Framer Motion
- **Backend**: Next.js API Routes (App Router)
- **Database**: Prisma ORM + PostgreSQL (Neon / Supabase / Vercel Postgres)
- **Auth**: NextAuth.js v4 (JWT session, bcrypt password hash)
- **State**: Zustand (UI) + TanStack Query (server)
- **Export**: jsPDF + jspdf-autotable (PDF), xlsx (Excel)

## Database Schema

| Tabel | Field Utama |
|-------|-------------|
| **User** | id, username, name, email, password (hash), role, active, lastLoginAt |
| **Production** | code (PRD-XXXXXX), date, qty, quality, note, userId |
| **Outgoing** | code (OUT-XXXXXX), date, qty, type (JUAL/PECAH/RETUR/HADIAH/KONSUMSI), recipient, note, userId |
| **StockAdjustment** | code (ADJ-XXXXXX), date, qty (+/-), reason (OPENING_BALANCE/OPNAME/CORRECTION/WRITE_OFF), note, userId |
| **ActivityLog** | userId, action, entityType, entityId, description, metadata (JSON) |

**Computed Stock** = `sum(StockAdjustment.qty) + sum(Production.qty) - sum(Outgoing.qty)`

## Struktur Folder

```
src/
├── app/
│   ├── api/                # API routes (auth, productions, outgoings, stock, reports, users, logs, dashboard)
│   ├── layout.tsx          # Root layout + Providers
│   └── page.tsx            # Auth wrapper (login / dashboard)
├── components/
│   ├── login/login-page.tsx
│   ├── dashboard/          # 7 modul + sidebar + header + shell
│   ├── shared/stat-card.tsx
│   └── ui/                 # shadcn/ui components
├── hooks/                  # TanStack Query hooks
└── lib/                    # auth, db, format, providers, store
prisma/
├── schema.prisma           # PostgreSQL schema
└── seed.ts                 # Seed admin + data demo
```

## Catatan Keamanan

- Password di-hash dengan bcrypt (10 rounds)
- Session JWT dengan secret key (NEXTAUTH_SECRET)
- Role-based access: hanya ADMIN yang bisa kelola user
- Activity log untuk audit trail
- **Ganti NEXTAUTH_SECRET dengan nilai random yang kuat untuk produksi**
- **Ganti password default admin setelah deploy pertama**

## Lisensi

© 2026 TelurTernak. Sistem Informasi Pendataan Produksi & Stok Telur Bebek.
