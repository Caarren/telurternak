'use client'

import { useState } from 'react'
import { Plus, X, Check, Search, SlidersHorizontal, Pencil, Trash2 } from 'lucide-react'
import { useProductions, useCreateProduction, useUpdateProduction, useDeleteProduction } from '@/hooks/use-productions'
import { useUIStore } from '@/lib/store'
import { formatNumber, formatDate, formatDateISO, getQualityMeta } from '@/lib/format'
import { Skeleton } from '@/components/ui/skeleton'

export function ProductionsPage() {
  const globalSearch = useUIStore((s) => s.globalSearch)
  const [localSearch, setLocalSearch] = useState('')
  const [qualityFilter, setQualityFilter] = useState('ALL')
  const search = localSearch || globalSearch
  const { data, isLoading } = useProductions({ search, quality: qualityFilter })
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ date: formatDateISO(new Date()), qty: '', quality: 'LAYAK_JUAL', note: '' })

  const createMut = useCreateProduction()
  const updateMut = useUpdateProduction()
  const deleteMut = useDeleteProduction()

  const openCreate = () => {
    setEditId(null)
    setForm({ date: formatDateISO(new Date()), qty: '', quality: 'LAYAK_JUAL', note: '' })
    setShowForm(true)
  }

  const openEdit = (item: any) => {
    setEditId(item.id)
    setForm({
      date: formatDateISO(item.date),
      qty: String(item.qty),
      quality: item.quality,
      note: item.note ?? '',
    })
    setShowForm(true)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const qty = Number(form.qty)
    if (!qty || qty < 1) return
    if (editId) {
      updateMut.mutate({ id: editId, date: form.date, qty, quality: form.quality, note: form.note })
    } else {
      createMut.mutate({ date: form.date, qty, quality: form.quality, note: form.note })
    }
    setShowForm(false)
  }

  const onDelete = (id: string) => {
    if (confirm('Hapus data produksi ini?')) deleteMut.mutate(id)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Produksi"
        description="Catat dan kelola hasil produksi telur harian."
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6F9475] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#6F9475]/20 hover:bg-[#5E8465]"
          >
            <Plus size={16} /> Tambah produksi
          </button>
        }
      />

      {showForm && (
        <form onSubmit={submit} className="rounded-2xl border border-[#DCE8D9] bg-white p-5 shadow-[0_8px_30px_rgba(38,51,43,.05)] sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div className="font-bold text-[#26332B]">
              {editId ? 'Edit produksi telur' : 'Form produksi telur'}
            </div>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg p-1 text-[#8B948D] hover:bg-[#F5F1E8]">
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
              Jumlah telur (butir)
              <input
                required
                min="1"
                type="number"
                value={form.qty}
                onChange={(e) => setForm({ ...form, qty: e.target.value })}
                placeholder="Contoh: 250"
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
              />
            </label>
            <label className="text-xs font-semibold text-[#59665B]">
              Kualitas
              <select
                value={form.quality}
                onChange={(e) => setForm({ ...form, quality: e.target.value })}
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
              >
                <option value="LAYAK_JUAL">Layak Jual</option>
                <option value="PERLU_SORTIR">Perlu Sortir</option>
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
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-xs font-semibold text-[#59665B]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={createMut.isPending || updateMut.isPending}
              className="rounded-xl bg-[#355E3B] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#294A30] disabled:opacity-60"
            >
              {createMut.isPending || updateMut.isPending ? 'Menyimpan...' : 'Simpan data'}
            </button>
          </div>
        </form>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_8px_30px_rgba(38,51,43,.035)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
          <div>
            <div className="text-sm font-bold text-[#26332B]">Daftar produksi telur</div>
            <p className="mt-1 text-xs text-[#8B948D]">Semua catatan produksi dari database</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 rounded-xl border border-[#E5E7EB] px-3 py-2 text-[#8B948D]">
              <Search size={14} />
              <input
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Cari catatan..."
                className="w-28 bg-transparent text-xs text-[#26332B] outline-none sm:w-36"
              />
            </label>
            <select
              value={qualityFilter}
              onChange={(e) => setQualityFilter(e.target.value)}
              className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#59665B] outline-none"
            >
              <option value="ALL">Semua kualitas</option>
              <option value="LAYAK_JUAL">Layak Jual</option>
              <option value="PERLU_SORTIR">Perlu Sortir</option>
            </select>
            <button className="rounded-xl border border-[#E5E7EB] p-2 text-[#59665B] hover:bg-[#F5F1E8]">
              <SlidersHorizontal size={15} />
            </button>
          </div>
        </div>

        <div className="custom-scrollbar overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-y border-[#F0F1ED] bg-[#FAFBF8] text-[10px] uppercase tracking-[.12em] text-[#929B93]">
                <th className="px-6 py-3 font-semibold">Kode / Tanggal</th>
                <th className="px-4 py-3 font-semibold">Jumlah</th>
                <th className="px-4 py-3 font-semibold">Kualitas</th>
                <th className="px-4 py-3 font-semibold">Keterangan</th>
                <th className="px-4 py-3 font-semibold">Diinput Oleh</th>
                <th className="px-6 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [0, 1, 2, 3].map((i) => (
                  <tr key={i} className="border-b border-[#F2F3F0]">
                    <td className="px-6 py-4"><Skeleton className="h-8 w-24" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-16" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-20" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-32" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-24" /></td>
                    <td className="px-6 py-4 text-right"><Skeleton className="ml-auto h-6 w-16" /></td>
                  </tr>
                ))
              ) : !data?.items || data.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-[#8B948D]">
                    Belum ada data produksi. Klik "Tambah produksi" untuk memulai.
                  </td>
                </tr>
              ) : (
                data.items.map((item) => {
                  const q = getQualityMeta(item.quality)
                  return (
                    <tr key={item.id} className="border-b border-[#F2F3F0] last:border-0 hover:bg-[#FCFDFB]">
                      <td className="px-6 py-4">
                        <div className="text-xs font-bold text-[#35483A]">{item.code}</div>
                        <div className="mt-1 text-[11px] text-[#9AA39B]">{formatDate(item.date)}</div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-xs font-bold text-[#26332B]">
                          +{formatNumber(item.qty)} <span className="font-normal text-[#9AA39B]">butir</span>
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-semibold"
                          style={{ background: `${q.color}20`, color: q.color }}
                        >
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: q.color }} />
                          {q.label}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-[#7B857C]">{item.note ?? '-'}</td>
                      <td className="px-4 py-4 text-xs text-[#7B857C]">{item.user?.name ?? '-'}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => openEdit(item)}
                            className="rounded-lg p-1.5 text-[#59665B] hover:bg-[#F5F1E8]"
                            aria-label="Edit"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => onDelete(item.id)}
                            className="rounded-lg p-1.5 text-[#A76B12] hover:bg-[#FFF5DE]"
                            aria-label="Hapus"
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
          <span>{data?.items?.length ?? 0} catatan ditemukan</span>
          <span className="flex items-center gap-1">
            <Check size={12} /> Data database
          </span>
        </div>
      </section>
    </div>
  )
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF3E9] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.12em] text-[#355E3B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6F9475]" /> Modul aktif
        </div>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#26332B]">{title}</h2>
        <p className="mt-1.5 text-sm text-[#7B857C]">{description}</p>
      </div>
      {action}
    </div>
  )
}
