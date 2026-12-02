'use client'

import { useState } from 'react'
import { Package, ArrowDownRight, ArrowUpRight, X, Plus, AlertTriangle, Check, Pencil, Trash2 } from 'lucide-react'
import { useStock, useStockAdjustments, useCreateAdjustment, useUpdateAdjustment, useDeleteAdjustment, type StockAdjustment } from '@/hooks/use-stock'
import { PageHeader } from '@/components/dashboard/productions-page'
import { StatCard } from '@/components/shared/stat-card'
import { formatNumber, formatDate, formatDateISO, LOW_STOCK_THRESHOLD } from '@/lib/format'
import { Skeleton } from '@/components/ui/skeleton'

const REASON_LABELS: Record<string, { label: string; color: string }> = {
  OPENING_BALANCE: { label: 'Saldo Awal', color: '#355E3B' },
  OPNAME: { label: 'Stock Opname', color: '#6F9475' },
  CORRECTION: { label: 'Koreksi', color: '#F4B942' },
  WRITE_OFF: { label: 'Hapus Stok', color: '#DC2626' },
}

export function StockPage() {
  const { data: stockAll, isLoading: loadingAll } = useStock('all')
  const { data: stockMonth, isLoading: loadingMonth } = useStock('month')
  const { data: adjData, isLoading: loadingAdj } = useStockAdjustments()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({
    date: formatDateISO(new Date()),
    qty: '',
    reason: 'OPNAME',
    note: '',
  })

  const createMut = useCreateAdjustment()
  const updateMut = useUpdateAdjustment()
  const deleteMut = useDeleteAdjustment()

  const openCreate = () => {
    setEditId(null)
    setForm({
      date: formatDateISO(new Date()),
      qty: '',
      reason: 'OPNAME',
      note: '',
    })
    setShowForm(true)
  }

  const openEdit = (adj: StockAdjustment) => {
    setEditId(adj.id)
    setForm({
      date: formatDateISO(adj.date),
      qty: String(adj.qty),
      reason: adj.reason,
      note: adj.note ?? '',
    })
    setShowForm(true)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const qty = Number(form.qty)
    if (!qty) return
    if (editId) {
      updateMut.mutate({
        id: editId,
        date: form.date,
        qty,
        reason: form.reason,
        note: form.note,
      })
    } else {
      createMut.mutate({ date: form.date, qty, reason: form.reason, note: form.note })
    }
    setShowForm(false)
    setEditId(null)
    setForm({ date: formatDateISO(new Date()), qty: '', reason: 'OPNAME', note: '' })
  }

  const onDelete = (adj: StockAdjustment) => {
    if (confirm(`Hapus penyesuaian stok ${adj.code}? Stok akan dihitung ulang.`)) {
      deleteMut.mutate(adj.id)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Stok"
        description="Pantau stok awal, telur masuk, telur keluar, dan stok akhir."
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6F9475] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#6F9475]/20 hover:bg-[#5E8465]"
          >
            <Plus size={16} /> Catat opname
          </button>
        }
      />

      {showForm && (
        <form onSubmit={submit} className="rounded-2xl border border-[#DCE8D9] bg-white p-5 shadow-[0_8px_30px_rgba(38,51,43,.05)] sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div className="font-bold text-[#26332B]">
              {editId ? `Edit penyesuaian stok` : 'Form penyesuaian stok'}
            </div>
            <button
              type="button"
              onClick={() => { setShowForm(false); setEditId(null) }}
              className="rounded-lg p-1 text-[#8B948D] hover:bg-[#F5F1E8]"
            >
              <X size={17} />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <label className="text-xs font-semibold text-[#59665B]">
              Tanggal
              <input
                required
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
              />
            </label>
            <label className="text-xs font-semibold text-[#59665B]">
              Jumlah (+/- butir)
              <input
                required
                type="number"
                value={form.qty}
                onChange={(e) => setForm({ ...form, qty: e.target.value })}
                placeholder="Contoh: 50 atau -20"
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
              />
            </label>
            <label className="text-xs font-semibold text-[#59665B]">
              Alasan
              <select
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
              >
                <option value="OPNAME">Stock Opname</option>
                <option value="CORRECTION">Koreksi</option>
                <option value="WRITE_OFF">Hapus Stok</option>
                <option value="OPENING_BALANCE">Saldo Awal</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-[#59665B]">
              Keterangan
              <input
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Catatan tambahan"
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
              />
            </label>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => { setShowForm(false); setEditId(null) }}
              className="rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-xs font-semibold text-[#59665B]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={createMut.isPending || updateMut.isPending}
              className="rounded-xl bg-[#355E3B] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#294A30] disabled:opacity-60"
            >
              {createMut.isPending || updateMut.isPending
                ? 'Menyimpan...'
                : editId
                  ? 'Update penyesuaian'
                  : 'Simpan penyesuaian'}
            </button>
          </div>
        </form>
      )}

      {loadingAll || loadingMonth || !stockAll || !stockMonth ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              title="Stok awal"
              value={formatNumber(stockAll.openingBalance)}
              unit="butir"
              change="Total"
              changeType="neutral"
              detail="saldo awal tercatat"
              icon={Package}
              tone="bg-[#EAF3E9] text-[#355E3B]"
            />
            <StatCard
              title="Telur masuk"
              value={formatNumber(stockMonth.totalProduction)}
              unit="butir"
              change="Produksi"
              changeType="up"
              detail="bulan ini"
              icon={ArrowDownRight}
              tone="bg-[#EAF3E9] text-[#2E7D32]"
            />
            <StatCard
              title="Stok akhir"
              value={formatNumber(stockAll.totalStock)}
              unit="butir"
              change={stockAll.isLowStock ? 'Menipis' : 'Tersedia'}
              changeType={stockAll.isLowStock ? 'down' : 'up'}
              detail="saat ini"
              icon={Package}
              tone={stockAll.isLowStock ? 'bg-[#FFF5DE] text-[#A76B12]' : 'bg-[#EAF3E9] text-[#355E3B]'}
            />
          </div>

          {stockAll.isLowStock && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#F4B942]/40 bg-[#FFF7E3] p-4">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#F4B942]/20 text-[#9A6A08]">
                <AlertTriangle size={18} />
              </div>
              <div>
                <div className="text-sm font-bold text-[#795719]">Stok menipis!</div>
                <p className="mt-1 text-xs leading-relaxed text-[#927744]">
                  Total stok saat ini {formatNumber(stockAll.totalStock)} butir, di bawah ambang batas {LOW_STOCK_THRESHOLD} butir.
                  Segera tambah produksi atau audit stok via menu opname.
                </p>
              </div>
            </div>
          )}

          <section className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_8px_30px_rgba(38,51,43,.035)]">
            <div className="px-5 py-5 sm:px-6">
              <div className="text-sm font-bold text-[#26332B]">Komposisi stok saat ini</div>
              <p className="mt-1 text-xs text-[#8B948D]">Berdasarkan kualitas & status telur</p>
            </div>
            <div className="grid gap-4 px-5 pb-5 sm:grid-cols-3 sm:px-6">
              <CompositionBox
                label="Layak Jual"
                value={stockAll.composition.layakJual}
                color="#355E3B"
                bg="#EAF3E9"
              />
              <CompositionBox
                label="Perlu Sortir"
                value={stockAll.composition.perluSortir}
                color="#A76B12"
                bg="#FFF5DE"
              />
              <CompositionBox
                label="Total Tersedia"
                value={stockAll.totalStock}
                color="#26332B"
                bg="#F5F1E8"
              />
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_8px_30px_rgba(38,51,43,.035)]">
            <div className="px-5 py-5 sm:px-6">
              <div className="text-sm font-bold text-[#26332B]">Riwayat penyesuaian stok</div>
              <p className="mt-1 text-xs text-[#8B948D]">Catatan saldo awal, opname, koreksi, dan write-off — bisa di-edit atau dihapus</p>
            </div>
            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="border-y border-[#F0F1ED] bg-[#FAFBF8] text-[10px] uppercase tracking-[.12em] text-[#929B93]">
                    <th className="px-6 py-3 font-semibold">Kode / Tanggal</th>
                    <th className="px-4 py-3 font-semibold">Alasan</th>
                    <th className="px-4 py-3 text-right font-semibold">Jumlah</th>
                    <th className="px-4 py-3 font-semibold">Keterangan</th>
                    <th className="px-4 py-3 font-semibold">Oleh</th>
                    <th className="px-6 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingAdj ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-sm text-[#8B948D]">Memuat...</td>
                    </tr>
                  ) : !adjData?.items || adjData.items.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-sm text-[#8B948D]">
                        Belum ada penyesuaian stok. Klik "Catat opname" untuk memulai.
                      </td>
                    </tr>
                  ) : (
                    adjData.items.map((adj) => {
                      const r = REASON_LABELS[adj.reason] ?? { label: adj.reason, color: '#59665B' }
                      return (
                        <tr key={adj.id} className="border-b border-[#F2F3F0] last:border-0 hover:bg-[#FCFDFB]">
                          <td className="px-6 py-4">
                            <div className="text-xs font-bold text-[#35483A]">{adj.code}</div>
                            <div className="mt-1 text-[11px] text-[#9AA39B]">{formatDate(adj.date)}</div>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-semibold"
                              style={{ background: `${r.color}20`, color: r.color }}
                            >
                              <span className="h-1.5 w-1.5 rounded-full" style={{ background: r.color }} />
                              {r.label}
                            </span>
                          </td>
                          <td className={`px-4 py-4 text-right text-xs font-bold ${adj.qty < 0 ? 'text-[#A76B12]' : 'text-[#2E7D32]'}`}>
                            {adj.qty > 0 ? '+' : ''}{formatNumber(adj.qty)} <span className="font-normal text-[#9AA39B]">butir</span>
                          </td>
                          <td className="px-4 py-4 text-xs text-[#7B857C]">{adj.note ?? '-'}</td>
                          <td className="px-4 py-4 text-xs text-[#7B857C]">{adj.user?.name ?? '-'}</td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-1">
                              <button
                                onClick={() => openEdit(adj)}
                                className="rounded-lg p-1.5 text-[#59665B] hover:bg-[#F5F1E8]"
                                aria-label="Edit"
                                title="Edit penyesuaian"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                onClick={() => onDelete(adj)}
                                className="rounded-lg p-1.5 text-[#A76B12] hover:bg-[#FFF5DE]"
                                aria-label="Hapus"
                                title="Hapus penyesuaian"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-[#F0F1ED] px-6 py-3 text-[11px] text-[#929B93]">
              <span>{adjData?.items?.length ?? 0} penyesuaian</span>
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

function CompositionBox({ label, value, color, bg }: { label: string; value: number; color: string; bg: string }) {
  return (
    <div className="rounded-xl border border-[#E5E7EB] p-4" style={{ background: bg }}>
      <div className="flex items-center gap-2 text-xs font-semibold" style={{ color }}>
        <span className="h-2 w-2 rounded-full" style={{ background: color }} />
        {label}
      </div>
      <div className="mt-3 text-2xl font-bold tracking-tight text-[#26332B]">
        {formatNumber(value)}
        <span className="ml-1.5 text-xs font-normal text-[#9AA39B]">butir</span>
      </div>
    </div>
  )
}
