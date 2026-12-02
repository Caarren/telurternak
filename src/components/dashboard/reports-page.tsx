'use client'

import { useState } from 'react'
import { FileBarChart, Filter, Check, Download, FileText, FileSpreadsheet, Printer } from 'lucide-react'
import { useDailyReport, useMonthlyReport } from '@/hooks/use-reports'
import { useStock } from '@/hooks/use-stock'
import { PageHeader } from '@/components/dashboard/productions-page'
import { StatCard } from '@/components/shared/stat-card'
import { Package, ArrowDownRight, ArrowUpRight, Egg, Truck } from 'lucide-react'
import { formatNumber, formatDate, formatDateISO, OUTGOING_TYPES, getOutgoingTypeMeta } from '@/lib/format'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'

export function ReportsPage() {
  const today = new Date()
  const [periodType, setPeriodType] = useState<'daily' | 'monthly'>('daily')
  const [dailyDate, setDailyDate] = useState(formatDateISO(today))
  const [monthDate, setMonthDate] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  )

  const year = parseInt(monthDate.slice(0, 4), 10)
  const month = parseInt(monthDate.slice(5, 7), 10)

  const daily = useDailyReport(dailyDate)
  const monthly = useMonthlyReport(year, month)
  const stockAll = useStock('all')

  const current = periodType === 'daily' ? daily.data : monthly.data
  const isLoading = periodType === 'daily' ? daily.isLoading : monthly.isLoading

  const handleExport = async (format: 'pdf' | 'excel') => {
    const date = periodType === 'daily' ? dailyDate : `${year}-${String(month).padStart(2, '0')}-01`
    try {
      toast.info(`Menyiapkan ${format.toUpperCase()}...`)
      const res = await fetch(
        `/api/reports/export?format=${format}&period=${periodType}&date=${date}`
      )
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Gagal export')
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const disposition = res.headers.get('Content-Disposition') ?? ''
      const filename = disposition.match(/filename="?(.+?)"?$/)?.[1] ?? `laporan.${format === 'pdf' ? 'pdf' : 'xlsx'}`
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
      toast.success(`File ${format.toUpperCase()} berhasil diunduh`)
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan"
        description="Ringkasan data produksi dan stok berdasarkan periode."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleExport('pdf')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6F9475] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#6F9475]/20 hover:bg-[#5E8465]"
            >
              <FileText size={15} /> Download PDF
            </button>
            <button
              onClick={() => handleExport('excel')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#355E3B] bg-white px-4 py-2.5 text-xs font-bold text-[#355E3B] hover:bg-[#F5F8F3]"
            >
              <FileSpreadsheet size={15} /> Download Excel
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs font-bold text-[#59665B] hover:bg-[#F5F1E8]"
            >
              <Printer size={15} /> Cetak
            </button>
          </div>
        }
      />

      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="mr-auto flex items-center gap-2 text-xs font-bold text-[#26332B]">
            <Filter size={15} /> Filter periode
          </div>
          <div className="flex rounded-xl border border-[#E5E7EB] p-0.5">
            <button
              onClick={() => setPeriodType('daily')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                periodType === 'daily' ? 'bg-[#355E3B] text-white' : 'text-[#59665B] hover:bg-[#F5F1E8]'
              }`}
            >
              Harian
            </button>
            <button
              onClick={() => setPeriodType('monthly')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                periodType === 'monthly' ? 'bg-[#355E3B] text-white' : 'text-[#59665B] hover:bg-[#F5F1E8]'
              }`}
            >
              Bulanan
            </button>
          </div>
          {periodType === 'daily' ? (
            <input
              type="date"
              value={dailyDate}
              onChange={(e) => setDailyDate(e.target.value)}
              className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#59665B] outline-none"
            />
          ) : (
            <input
              type="month"
              value={monthDate}
              onChange={(e) => setMonthDate(e.target.value)}
              className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#59665B] outline-none"
            />
          )}
        </div>
      </section>

      {isLoading || !current ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-36 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : (
        <>
          <div>
            <div className="mb-3 text-xs font-bold uppercase tracking-[.12em] text-[#6F9475]">
              {current.period.label}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Stok Awal"
                value={formatNumber(current.openingStock)}
                unit="butir"
                change="Awal periode"
                changeType="neutral"
                detail={periodType === 'daily' ? 'hari ini' : 'bulan ini'}
                icon={Package}
                tone="bg-[#EAF3E9] text-[#355E3B]"
              />
              <StatCard
                title="Total Produksi"
                value={formatNumber(current.totalProduction)}
                unit="butir"
                change="Masuk"
                changeType="up"
                detail={periodType === 'daily' ? 'hari ini' : 'bulan ini'}
                icon={ArrowDownRight}
                tone="bg-[#EAF3E9] text-[#2E7D32]"
              />
              <StatCard
                title="Total Telur Keluar"
                value={formatNumber(current.totalOutgoing)}
                unit="butir"
                change="Keluar"
                changeType="down"
                detail={periodType === 'daily' ? 'hari ini' : 'bulan ini'}
                icon={ArrowUpRight}
                tone="bg-[#FFF5DE] text-[#A76B12]"
              />
              <StatCard
                title="Stok Akhir"
                value={formatNumber(current.closingStock)}
                unit="butir"
                change={current.closingStock < 200 ? 'Menipis' : 'Tersedia'}
                changeType={current.closingStock < 200 ? 'down' : 'up'}
                detail="saat ini"
                icon={Egg}
                tone={
                  current.closingStock < 200
                    ? 'bg-[#FFF5DE] text-[#A76B12]'
                    : 'bg-[#EAF3E9] text-[#355E3B]'
                }
              />
            </div>
          </div>

          {/* Outgoing by type */}
          <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_8px_30px_rgba(38,51,43,.035)] sm:p-6">
            <div className="text-sm font-bold text-[#26332B]">Rincian telur keluar per tipe</div>
            <p className="mt-1 text-xs text-[#8B948D]">Breakdown pengeluaran telur berdasarkan kategori</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-5">
              {OUTGOING_TYPES.map((t) => {
                const val = current.outgoingByType[t.value] ?? 0
                const total = current.totalOutgoing || 1
                const pct = Math.round((val / total) * 100)
                return (
                  <div key={t.value} className="rounded-xl border border-[#E5E7EB] p-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ background: t.color }} />
                      <span className="text-[11px] font-semibold text-[#59665B]">{t.label}</span>
                    </div>
                    <div className="mt-2 text-lg font-bold text-[#26332B]">{formatNumber(val)}</div>
                    <div className="mt-0.5 text-[10px] text-[#9AA39B]">{pct}% dari total</div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Detail table */}
          <section className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_8px_30px_rgba(38,51,43,.035)]">
            <div className="px-5 py-5 sm:px-6">
              <div className="text-sm font-bold text-[#26332B]">
                Laporan {periodType === 'daily' ? 'harian' : 'bulanan'} {current.period.label.toLowerCase()}
              </div>
              <p className="mt-1 text-xs text-[#8B948D]">Detail transaksi periode ini</p>
            </div>
            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-y border-[#F0F1ED] bg-[#FAFBF8] text-[10px] uppercase tracking-[.12em] text-[#929B93]">
                    <th className="px-6 py-3 font-semibold">Kode / Tanggal</th>
                    <th className="px-4 py-3 font-semibold">Jenis</th>
                    <th className="px-4 py-3 font-semibold">Sub Tipe</th>
                    <th className="px-4 py-3 font-semibold">Keterangan</th>
                    <th className="px-6 py-3 text-right font-semibold">Jumlah</th>
                  </tr>
                </thead>
                <tbody>
                  {current.productions.map((p: any) => (
                    <tr key={`p-${p.id}`} className="border-b border-[#F2F3F0] hover:bg-[#FCFDFB]">
                      <td className="px-6 py-4">
                        <div className="text-xs font-bold text-[#35483A]">{p.code}</div>
                        <div className="mt-1 text-[11px] text-[#9AA39B]">{formatDate(p.date)}</div>
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-[#355E3B]">Produksi</td>
                      <td className="px-4 py-4 text-xs text-[#7B857C]">
                        {p.quality === 'LAYAK_JUAL' ? 'Layak Jual' : 'Perlu Sortir'}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#7B857C]">{p.note ?? '-'}</td>
                      <td className="px-6 py-4 text-right text-xs font-bold text-[#26332B]">
                        +{formatNumber(p.qty)} <span className="font-normal text-[#9AA39B]">butir</span>
                      </td>
                    </tr>
                  ))}
                  {current.outgoings.map((o: any) => {
                    const t = getOutgoingTypeMeta(o.type)
                    return (
                      <tr key={`o-${o.id}`} className="border-b border-[#F2F3F0] hover:bg-[#FCFDFB]">
                        <td className="px-6 py-4">
                          <div className="text-xs font-bold text-[#35483A]">{o.code}</div>
                          <div className="mt-1 text-[11px] text-[#9AA39B]">{formatDate(o.date)}</div>
                        </td>
                        <td className="px-4 py-4 text-xs font-medium text-[#A76B12]">Telur Keluar</td>
                        <td className="px-4 py-4">
                          <span
                            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-semibold"
                            style={{ background: `${t.color}20`, color: t.color }}
                          >
                            <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.color }} />
                            {t.label}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-xs text-[#7B857C]">{o.note ?? o.recipient ?? '-'}</td>
                        <td className="px-6 py-4 text-right text-xs font-bold text-[#A76B12]">
                          −{formatNumber(o.qty)} <span className="font-normal text-[#9AA39B]">butir</span>
                        </td>
                      </tr>
                    )
                  })}
                  {current.productions.length === 0 && current.outgoings.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-sm text-[#8B948D]">
                        Tidak ada transaksi pada periode ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-[#F0F1ED] px-6 py-3 text-[11px] text-[#929B93]">
              <span>
                {current.productions.length + current.outgoings.length} transaksi pada periode ini
              </span>
              <span className="flex items-center gap-1">
                <Check size={12} /> Data database
              </span>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
