'use client'

import { useState, useMemo } from 'react'
import { Search, Check, Filter, Download } from 'lucide-react'
import { useProductions } from '@/hooks/use-productions'
import { useOutgoings } from '@/hooks/use-outgoings'
import { useStockAdjustments } from '@/hooks/use-stock'
import { PageHeader } from '@/components/dashboard/productions-page'
import { formatNumber, formatDate, getOutgoingTypeMeta, getQualityMeta } from '@/lib/format'
import { Skeleton } from '@/components/ui/skeleton'

type ActivityType = 'ALL' | 'PRODUCTION' | 'OUTGOING' | 'ADJUSTMENT'

interface CombinedRow {
  id: string
  code: string
  date: string
  activityType: 'Produksi' | 'Telur keluar' | 'Penyesuaian'
  subType?: string
  note: string
  qty: number
  status: string
  user?: { name: string; username: string }
  createdAt: string
}

export function HistoryPage() {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<ActivityType>('ALL')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const { data: prodData, isLoading: prodLoading } = useProductions({ search, startDate, endDate })
  const { data: outData, isLoading: outLoading } = useOutgoings({ search, startDate, endDate })
  const { data: adjData, isLoading: adjLoading } = useStockAdjustments()

  const rows: CombinedRow[] = useMemo(() => {
    const all: CombinedRow[] = []
    if (typeFilter === 'ALL' || typeFilter === 'PRODUCTION') {
      for (const p of prodData?.items ?? []) {
        all.push({
          id: p.id,
          code: p.code,
          date: p.date,
          activityType: 'Produksi',
          subType: getQualityMeta(p.quality).label,
          note: p.note ?? 'Produksi harian',
          qty: p.qty,
          status: 'Tercatat',
          user: p.user,
          createdAt: p.createdAt,
        })
      }
    }
    if (typeFilter === 'ALL' || typeFilter === 'OUTGOING') {
      for (const o of outData?.items ?? []) {
        all.push({
          id: o.id,
          code: o.code,
          date: o.date,
          activityType: 'Telur keluar',
          subType: getOutgoingTypeMeta(o.type).label,
          note: o.note ?? o.recipient ?? 'Pengeluaran telur',
          qty: -o.qty,
          status: 'Selesai',
          user: o.user,
          createdAt: o.createdAt,
        })
      }
    }
    if (typeFilter === 'ALL' || typeFilter === 'ADJUSTMENT') {
      const filteredAdj = (adjData?.items ?? []).filter((a) => {
        if (startDate && new Date(a.date) < new Date(startDate)) return false
        if (endDate && new Date(a.date) > new Date(endDate)) return false
        if (search) {
          const s = search.toLowerCase()
          return (
            a.code.toLowerCase().includes(s) ||
            (a.note ?? '').toLowerCase().includes(s)
          )
        }
        return true
      })
      for (const a of filteredAdj) {
        all.push({
          id: a.id,
          code: a.code,
          date: a.date,
          activityType: 'Penyesuaian',
          subType: a.reason,
          note: a.note ?? 'Penyesuaian stok',
          qty: a.qty,
          status: 'Tercatat',
          user: a.user,
          createdAt: (a as any).createdAt ?? a.date,
        })
      }
    }
    return all.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [prodData, outData, adjData, typeFilter, search, startDate, endDate])

  const exportCsv = () => {
    const headers = ['Kode', 'Tanggal', 'Jenis Aktivitas', 'Sub Tipe', 'Keterangan', 'Jumlah', 'Status', 'User']
    const lines = [headers.join(',')]
    for (const r of rows) {
      lines.push([
        r.code,
        formatDate(r.date),
        r.activityType,
        r.subType ?? '',
        `"${(r.note ?? '').replace(/"/g, '""')}"`,
        String(r.qty),
        r.status,
        r.user?.name ?? '',
      ].join(','))
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `riwayat_pendataan_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const isLoading = prodLoading || outLoading || adjLoading

  return (
    <div className="space-y-6">
      <PageHeader
        title="Riwayat Pendataan"
        description="Telusuri catatan aktivitas produksi dan pergerakan stok dalam satu timeline."
        action={
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs font-bold text-[#355E3B] hover:bg-[#F5F8F3]"
          >
            <Download size={15} /> Export CSV
          </button>
        }
      />

      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="mr-auto flex items-center gap-2 text-xs font-bold text-[#26332B]">
            <Filter size={15} /> Filter
          </div>
          <label className="flex items-center gap-2 rounded-xl border border-[#E5E7EB] px-3 py-2 text-[#8B948D]">
            <Search size={14} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode / keterangan..."
              className="w-40 bg-transparent text-xs text-[#26332B] outline-none"
            />
          </label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as ActivityType)}
            className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#59665B] outline-none"
          >
            <option value="ALL">Semua jenis</option>
            <option value="PRODUCTION">Produksi</option>
            <option value="OUTGOING">Telur Keluar</option>
            <option value="ADJUSTMENT">Penyesuaian</option>
          </select>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#59665B] outline-none"
          />
          <span className="text-xs text-[#9AA39B]">s/d</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#59665B] outline-none"
          />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_8px_30px_rgba(38,51,43,.035)]">
        <div className="px-5 py-5 sm:px-6">
          <div className="text-sm font-bold text-[#26332B]">Semua riwayat pendataan</div>
          <p className="mt-1 text-xs text-[#8B948D]">
            {rows.length} catatan ditemukan
          </p>
        </div>
        <div className="custom-scrollbar overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse text-left">
            <thead>
              <tr className="border-y border-[#F0F1ED] bg-[#FAFBF8] text-[10px] uppercase tracking-[.12em] text-[#929B93]">
                <th className="px-6 py-3 font-semibold">Kode / Tanggal</th>
                <th className="px-4 py-3 font-semibold">Jenis Aktivitas</th>
                <th className="px-4 py-3 font-semibold">Sub Tipe</th>
                <th className="px-4 py-3 font-semibold">Keterangan</th>
                <th className="px-4 py-3 text-right font-semibold">Jumlah</th>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-6 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [0, 1, 2, 3, 4].map((i) => (
                  <tr key={i} className="border-b border-[#F2F3F0]">
                    <td className="px-6 py-4"><Skeleton className="h-8 w-24" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-24" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-20" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-32" /></td>
                    <td className="px-4 py-4 text-right"><Skeleton className="ml-auto h-6 w-16" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-20" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-6 w-16" /></td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-sm text-[#8B948D]">
                    Tidak ada data dengan filter ini.
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const isNeg = row.qty < 0
                  const isAdj = row.activityType === 'Penyesuaian'
                  return (
                    <tr key={`${row.activityType}-${row.id}`} className="border-b border-[#F2F3F0] last:border-0 hover:bg-[#FCFDFB]">
                      <td className="px-6 py-4">
                        <div className="text-xs font-bold text-[#35483A]">{row.code}</div>
                        <div className="mt-1 text-[11px] text-[#9AA39B]">{formatDate(row.date)}</div>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                            isNeg ? 'text-[#A76B12]' : isAdj ? 'text-[#59665B]' : 'text-[#355E3B]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isNeg ? 'bg-[#F4B942]' : isAdj ? 'bg-[#9AA39B]' : 'bg-[#6F9475]'
                            }`}
                          />
                          {row.activityType}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-[#7B857C]">{row.subType ?? '-'}</td>
                      <td className="px-4 py-4 text-xs text-[#7B857C]">{row.note}</td>
                      <td
                        className={`px-4 py-4 text-right text-xs font-bold ${
                          isNeg ? 'text-[#A76B12]' : isAdj && row.qty < 0 ? 'text-[#A76B12]' : 'text-[#26332B]'
                        }`}
                      >
                        {isNeg || (isAdj && row.qty < 0) ? '−' : '+'}
                        {formatNumber(Math.abs(row.qty))}{' '}
                        <span className="font-normal text-[#9AA39B]">butir</span>
                      </td>
                      <td className="px-4 py-4 text-xs text-[#7B857C]">{row.user?.name ?? '-'}</td>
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
          <span>{rows.length} catatan ditemukan</span>
          <span className="flex items-center gap-1">
            <Check size={12} /> Data database
          </span>
        </div>
      </section>
    </div>
  )
}
