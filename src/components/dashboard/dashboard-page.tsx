'use client'

import {
  Egg, Package, Truck, ClipboardList, Activity, CalendarDays,
  ChevronDown, Plus, ShieldCheck, MoreHorizontal, Check,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { useDashboard } from '@/hooks/use-dashboard'
import { useUIStore } from '@/lib/store'
import { StatCard } from '@/components/shared/stat-card'
import { formatNumber, formatDate, formatRelative, getOutgoingTypeMeta, LOW_STOCK_THRESHOLD } from '@/lib/format'
import { Skeleton } from '@/components/ui/skeleton'

export function DashboardPage() {
  const { data, isLoading } = useDashboard()
  const setActive = useUIStore((s) => s.setActiveModule)

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
          <Skeleton className="h-[300px] rounded-2xl" />
          <Skeleton className="h-[300px] rounded-2xl" />
        </div>
        <Skeleton className="h-[400px] rounded-2xl" />
      </div>
    )
  }

  const hour = new Date().getHours()
  const greeting = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam'

  const prodChangePct = data.stats.productionChangePct
  const outChangePct = data.stats.outgoingChangePct

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8D9] bg-[#EAF3E9] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.12em] text-[#355E3B]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2E7D32]" /> Sistem aktif
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#26332B] sm:text-[28px]">
            {greeting}, Admin <span>👋</span>
          </h2>
          <p className="mt-1.5 text-sm text-[#7B857C]">
            Berikut ringkasan aktivitas peternakan hari ini.
          </p>
        </div>
        <button
          onClick={() => setActive('Data Produksi')}
          className="inline-flex items-center gap-2 rounded-xl bg-[#6F9475] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#6F9475]/20 transition hover:bg-[#5E8465]"
        >
          <Plus size={16} /> Catat produksi
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Produksi hari ini"
          value={formatNumber(data.stats.productionToday)}
          unit="butir"
          change={`${prodChangePct >= 0 ? '+' : ''}${prodChangePct.toFixed(1).replace('.', ',')}%`}
          changeType={prodChangePct >= 0 ? 'up' : 'down'}
          detail="dari kemarin"
          icon={Egg}
          tone="bg-[#EAF3E9] text-[#355E3B]"
        />
        <StatCard
          title="Total stok tersedia"
          value={formatNumber(data.stats.totalStock)}
          unit="butir"
          change={data.stats.totalStock < LOW_STOCK_THRESHOLD ? 'Stok menipis' : 'Tersedia'}
          changeType={data.stats.totalStock < LOW_STOCK_THRESHOLD ? 'down' : 'up'}
          detail="saat ini"
          icon={Package}
          tone="bg-[#EEF2E9] text-[#607C51]"
        />
        <StatCard
          title="Telur keluar hari ini"
          value={formatNumber(data.stats.outgoingToday)}
          unit="butir"
          change={`${outChangePct >= 0 ? '+' : ''}${outChangePct.toFixed(1).replace('.', ',')}%`}
          changeType={outChangePct >= 0 ? 'down' : 'up'}
          detail="dari kemarin"
          icon={Truck}
          tone="bg-[#FFF5DE] text-[#A76B12]"
        />
        <StatCard
          title="Data produksi"
          value={formatNumber(data.stats.productionCountThisMonth)}
          unit="catatan"
          change={`${data.stats.productionCountThisMonth} catatan`}
          changeType="neutral"
          detail="bulan ini"
          icon={ClipboardList}
          tone="bg-[#EEF0FA] text-[#6670A6]"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <ChartPanel trend={data.trend} weeklyTotal={data.weeklyTotal} />
        <StockPanel composition={data.composition} totalStock={data.stats.totalStock} />
      </div>

      <RecentTable activities={data.recentActivities} />
      <div className="flex items-center justify-between gap-3 px-1 pb-2 text-[10px] text-[#9AA39B]">
        <span>© 2026 TelurTernak · Sistem Informasi Peternakan</span>
        <span className="flex items-center gap-1">
          <ShieldCheck size={12} /> Data tersimpan di database
        </span>
      </div>
    </div>
  )
}

function ChartPanel({
  trend,
  weeklyTotal,
}: {
  trend: { day: string; eggs: number; date: string }[]
  weeklyTotal: number
}) {
  return (
    <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_8px_30px_rgba(38,51,43,.035)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-[#26332B]">Tren produksi telur</div>
          <p className="mt-1 text-xs text-[#8B948D]">Jumlah telur yang dihasilkan selama 7 hari terakhir</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl border border-[#E5E7EB] px-3 py-2 text-xs font-semibold text-[#59665B] hover:bg-[#F9FAF7]">
          <CalendarDays size={14} /> 7 hari terakhir <ChevronDown size={13} />
        </button>
      </div>
      <div className="mt-5 h-[235px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="eggGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6F9475" stopOpacity={0.24} />
                <stop offset="95%" stopColor="#6F9475" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#EEF0EB" strokeDasharray="4 5" vertical={false} />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#98A198', fontSize: 11 }}
              dy={10}
            />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#98A198', fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #E5E7EB',
                fontSize: 12,
                boxShadow: '0 8px 24px rgba(0,0,0,.06)',
              }}
              formatter={(value: number) => [`${value} butir`, 'Produksi']}
            />
            <Area
              type="monotone"
              dataKey="eggs"
              stroke="#6F9475"
              strokeWidth={2.5}
              fill="url(#eggGradient)"
              activeDot={{ r: 5, fill: '#355E3B', stroke: '#fff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-[#F0F1ED] pt-4">
        <div className="flex items-center gap-2 text-xs text-[#7B857C]">
          <span className="h-2 w-2 rounded-full bg-[#6F9475]" /> Produksi harian
        </div>
        <div className="text-xs text-[#7B857C]">
          Total minggu ini{' '}
          <span className="ml-1 font-bold text-[#26332B]">{formatNumber(weeklyTotal)} butir</span>
        </div>
      </div>
    </section>
  )
}

function StockPanel({
  composition,
  totalStock,
}: {
  composition: { layakJual: number; perluSortir: number; stokMenipis: number; total: number }
  totalStock: number
}) {
  const total = composition.total || totalStock || 1
  const layakPct = Math.round((composition.layakJual / total) * 100)
  const sortirPct = Math.round((composition.perluSortir / total) * 100)
  const menipisPct = Math.max(0, 100 - layakPct - sortirPct)
  const isLow = totalStock < LOW_STOCK_THRESHOLD

  return (
    <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_8px_30px_rgba(38,51,43,.035)] sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm font-bold text-[#26332B]">Komposisi stok</div>
          <p className="mt-1 text-xs text-[#8B948D]">Status persediaan saat ini</p>
        </div>
        <button className="rounded-lg p-1 text-[#9AA39B] hover:bg-[#F5F1E8]">
          <MoreHorizontal size={18} />
        </button>
      </div>
      <div className="mt-6 flex items-center gap-5">
        <div
          className="relative grid h-[128px] w-[128px] shrink-0 place-items-center rounded-full"
          style={{
            background: `conic-gradient(#355E3B 0 ${layakPct}%, #A7BDA5 ${layakPct}% ${layakPct + sortirPct}%, #F4B942 ${layakPct + sortirPct}% 100%)`,
          }}
        >
          <div className="grid h-[91px] w-[91px] place-items-center rounded-full bg-white">
            <div className="text-center">
              <div className="text-2xl font-bold tracking-tight text-[#26332B]">
                {formatNumber(totalStock)}
              </div>
              <div className="mt-0.5 text-[10px] text-[#8B948D]">Total butir</div>
            </div>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <StockLegend
            label="Layak jual"
            value={composition.layakJual}
            color="bg-[#355E3B]"
          />
          <StockLegend
            label="Perlu sortir"
            value={composition.perluSortir}
            color="bg-[#A7BDA5]"
          />
          <StockLegend
            label={isLow ? 'Stok menipis' : 'Stok aman'}
            value={isLow ? totalStock : 0}
            color="bg-[#F4B942]"
          />
        </div>
      </div>
      {isLow && (
        <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#FFF7E3] p-3.5">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#F4B942]/20 text-[#9A6A08]">
            <Activity size={16} />
          </div>
          <div>
            <div className="text-xs font-bold text-[#795719]">Perhatian stok</div>
            <p className="mt-1 text-[11px] leading-relaxed text-[#927744]">
              Stok di bawah ambang batas {LOW_STOCK_THRESHOLD} butir. Segera tambah produksi atau kurangi pengeluaran.
            </p>
          </div>
        </div>
      )}
    </section>
  )
}

function StockLegend({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-2 w-2 shrink-0 rounded-full ${color}`} />
      <div className="min-w-0 flex-1 text-[11px] text-[#7B857C]">{label}</div>
      <div className="text-xs font-bold text-[#26332B]">{formatNumber(value)}</div>
    </div>
  )
}

function RecentTable({
  activities,
}: {
  activities: {
    id: string
    date: string
    type: string
    note: string
    qty: number
    status: string
    outgoingType?: string
    quality?: string
    user: { name: string; username: string }
    createdAt: string
  }[]
}) {
  const setActive = useUIStore((s) => s.setActiveModule)
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_8px_30px_rgba(38,51,43,.035)]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
        <div>
          <div className="text-sm font-bold text-[#26332B]">Aktivitas terbaru</div>
          <p className="mt-1 text-xs text-[#8B948D]">Catatan produksi dan pergerakan stok terbaru</p>
        </div>
        <button
          onClick={() => setActive('Riwayat Pendataan')}
          className="rounded-xl border border-[#E5E7EB] px-3 py-2 text-xs font-semibold text-[#355E3B] transition hover:bg-[#F5F8F3]"
        >
          Lihat semua <span className="ml-1">→</span>
        </button>
      </div>
      <div className="custom-scrollbar overflow-x-auto">
        <table className="w-full min-w-[650px] border-collapse text-left">
          <thead>
            <tr className="border-y border-[#F0F1ED] bg-[#FAFBF8] text-[10px] uppercase tracking-[.12em] text-[#929B93]">
              <th className="px-6 py-3 font-semibold">ID / Tanggal</th>
              <th className="px-4 py-3 font-semibold">Jenis aktivitas</th>
              <th className="px-4 py-3 font-semibold">Keterangan</th>
              <th className="px-4 py-3 text-right font-semibold">Jumlah</th>
              <th className="px-6 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {activities.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-sm text-[#8B948D]">
                  Belum ada aktivitas tercatat.
                </td>
              </tr>
            ) : (
              activities.slice(0, 5).map((row) => {
                const typeLabel =
                  row.type === 'Telur keluar' && row.outgoingType
                    ? `Telur keluar · ${getOutgoingTypeMeta(row.outgoingType).label}`
                    : row.type
                return (
                  <tr key={row.id} className="border-b border-[#F2F3F0] last:border-0 hover:bg-[#FCFDFB]">
                    <td className="px-6 py-4">
                      <div className="text-xs font-bold text-[#35483A]">{row.id}</div>
                      <div className="mt-1 text-[11px] text-[#9AA39B]">
                        {formatDate(row.date)} · {formatRelative(row.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          row.qty < 0 ? 'text-[#A76B12]' : 'text-[#355E3B]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${row.qty < 0 ? 'bg-[#F4B942]' : 'bg-[#6F9475]'}`}
                        />
                        {typeLabel}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#7B857C]">{row.note}</td>
                    <td
                      className={`px-4 py-4 text-right text-xs font-bold ${
                        row.qty < 0 ? 'text-[#A76B12]' : 'text-[#26332B]'
                      }`}
                    >
                      {row.qty > 0 ? '+' : '−'}
                      {formatNumber(Math.abs(row.qty))} <span className="font-normal text-[#9AA39B]">butir</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#EAF3E9] px-2 py-1 text-[10px] font-semibold text-[#2E7D32]">
                        <Check size={11} />
                        {row.status}
                      </span>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-[#F0F1ED] px-6 py-3 text-[11px] text-[#929B93]">
        <span>Menampilkan {Math.min(activities.length, 5)} dari {activities.length} aktivitas</span>
        <span className="flex items-center gap-1">
          <ShieldCheck size={12} /> Data real-time
        </span>
      </div>
    </section>
  )
}
