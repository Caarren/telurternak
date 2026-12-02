// =====================================================
// Helper utilities untuk TelurTernak
// =====================================================
// Catatan: file ini di-import oleh client components (untuk konstanta
// OUTGOING_TYPES, formatNumber, dll). Jangan lakukan static import
// @/lib/db di top-level — gunakan dynamic import di dalam generateCode
// supaya Prisma client tidak ter-bundle ke browser.

// Format angka dengan separator ribuan id-ID
export function formatNumber(n: number): string {
  return new Intl.NumberFormat('id-ID').format(n)
}

// Format tanggal: 18 Okt 2026
export function formatDate(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// Format tanggal lengkap: 18 Oktober 2026
export function formatDateLong(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

// Format tanggal ISO: 2026-10-18 (untuk input type=date)
export function formatDateISO(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// Format waktu: 14:30
export function formatTime(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

// Format waktu relatif: "2 jam lalu"
export function formatRelative(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d
  const diff = Date.now() - date.getTime()
  const sec = Math.floor(diff / 1000)
  if (sec < 60) return 'baru saja'
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min} menit lalu`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr} jam lalu`
  const day = Math.floor(hr / 24)
  if (day < 30) return `${day} hari lalu`
  return formatDate(date)
}

// Generate code berurutan: PRD-000001
export async function generateCode(
  prefix: 'PRD' | 'OUT' | 'ADJ',
  model: 'production' | 'outgoing' | 'stockAdjustment'
): Promise<string> {
  const { db } = await import('@/lib/db')
  const last = await (db as any)[model].findFirst({
    orderBy: { code: 'desc' },
    select: { code: true },
  })
  let next = 1
  if (last?.code) {
    const match = last.code.match(/(\d+)$/)
    if (match) next = parseInt(match[1], 10) + 1
  }
  return `${prefix}-${String(next).padStart(6, '0')}`
}

// Awal hari (00:00:00)
export function startOfDay(d: Date = new Date()): Date {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

// Akhir hari (23:59:59)
export function endOfDay(d: Date = new Date()): Date {
  const x = new Date(d)
  x.setHours(23, 59, 59, 999)
  return x
}

// Awal bulan
export function startOfMonth(d: Date = new Date()): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

// Akhir bulan
export function endOfMonth(d: Date = new Date()): Date {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999)
}

// 7 hari terakhir (untuk chart trend)
export function last7Days(): Date[] {
  const days: Date[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d)
  }
  return days
}

// Label hari Indonesia: Sen, Sel, Rab, ...
export function dayShortLabel(d: Date): string {
  return ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][d.getDay()]
}

// Label hari lengkap
export function dayLongLabel(d: Date): string {
  return ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][d.getDay()]
}

// Label bulan Indonesia
export function monthLongLabel(monthIdx: number): string {
  return [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ][monthIdx]
}

// Konstanta tipe telur keluar
export const OUTGOING_TYPES = [
  { value: 'JUAL', label: 'Penjualan', color: '#355E3B', description: 'Telur terjual ke pelanggan' },
  { value: 'PECAH', label: 'Telur Pecah', color: '#DC2626', description: 'Telur pecah / rusak' },
  { value: 'RETUR', label: 'Retur', color: '#F4B942', description: 'Retur ke supplier' },
  { value: 'HADIAH', label: 'Hadiah', color: '#9333EA', description: 'Hadiah / sampel' },
  { value: 'KONSUMSI', label: 'Konsumsi Internal', color: '#2563EB', description: 'Konsumsi internal peternakan' },
] as const

export function getOutgoingTypeMeta(type: string) {
  return OUTGOING_TYPES.find((t) => t.value === type) ?? OUTGOING_TYPES[0]
}

// Konstanta kualitas telur
export const QUALITY_TYPES = [
  { value: 'LAYAK_JUAL', label: 'Layak Jual', color: '#355E3B' },
  { value: 'PERLU_SORTIR', label: 'Perlu Sortir', color: '#F4B942' },
] as const

export function getQualityMeta(q: string) {
  return QUALITY_TYPES.find((t) => t.value === q) ?? QUALITY_TYPES[0]
}

// Ambang batas stok menipis
export const LOW_STOCK_THRESHOLD = 200
