'use client'

import { useState } from 'react'
import { Plus, X, Check, Search, SlidersHorizontal, Pencil, Trash2, Truck } from 'lucide-react'
import { useOutgoings, useCreateOutgoing, useUpdateOutgoing, useDeleteOutgoing } from '@/hooks/use-outgoings'
import { useUIStore } from '@/lib/store'
import { PageHeader } from '@/components/dashboard/productions-page'
import { StatCard } from '@/components/shared/stat-card'
import { formatNumber, formatDate, formatDateISO, OUTGOING_TYPES, getOutgoingTypeMeta } from '@/lib/format'
import { Skeleton } from '@/components/ui/skeleton'

export function OutgoingsPage() {
  const globalSearch = useUIStore((s) => s.globalSearch)
  const [localSearch, setLocalSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const search = localSearch || globalSearch
  const { data, isLoading } = useOutgoings({ search, type: typeFilter })
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({
    date: formatDateISO(new Date()),
    qty: '',
    type: 'JUAL',
    recipient: '',
    note: '',
  })

  const createMut = useCreateOutgoing()
  const updateMut = useUpdateOutgoing()
  const deleteMut = useDeleteOutgoing()

  const openCreate = () => {
    setEditId(null)
    setForm({
      date: formatDateISO(new Date()),
      qty: '',
      type: 'JUAL',
      recipient: '',
      note: '',
    })
    setShowForm(true)
  }

  const openEdit = (item: any) => {
    setEditId(item.id)
    setForm({
      date: formatDateISO(item.date),
      qty: String(item.qty),
      type: item.type,
      recipient: item.recipient ?? '',
      note: item.note ?? '',
    })
    setShowForm(true)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const qty = Number(form.qty)
    if (!qty || qty < 1) return
    if (editId) {
      updateMut.mutate({
        id: editId,
        date: form.date,
        qty,
        type: form.type,
        recipient: form.recipient,
        note: form.note,
      })
    } else {
      createMut.mutate({
        date: form.date,
        qty,
        type: form.type,
        recipient: form.recipient,
        note: form.note,
      })
    }
    setShowForm(false)
  }

  const onDelete = (id: string) => {
    if (confirm('Hapus data telur keluar ini?')) deleteMut.mutate(id)
  }

  // Summary by type
  const summaryByType = OUTGOING_TYPES.map((t) => {
    const total = data?.items?.filter((o) => o.type === t.value).reduce((s, o) => s + o.qty, 0) ?? 0
    return { ...t, total }
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Telur Keluar"
        description="Catat telur yang dijual, pecah, diretur, atau dikeluarkan dengan tipe yang spesifik."
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6F9475] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#6F9475]/20 hover:bg-[#5E8465]"
          >
            <Plus size={16} /> Catat telur keluar
          </button>
        }
      />

      {/* Summary per tipe */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {summaryByType.map((t) => (
          <div
            key={t.value}
            className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_8px_30px_rgba(38,51,43,.035)]"
          >
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.color }} />
              <div className="text-xs font-semibold text-[#59665B]">{t.label}</div>
            </div>
            <div className="mt-2 text-xl font-bold tracking-tight text-[#26332B]">
              {formatNumber(t.total)}
              <span className="ml-1 text-[10px] font-normal text-[#9AA39B]">butir</span>
            </div>
            <div className="mt-1 text-[10px] text-[#9AA39B]">{t.description}</div>
          </div>
        ))}
      </div>

      {showForm && (
        <form
          onSubmit={submit}
          className="rounded-2xl border border-[#DCE8D9] bg-white p-5 shadow-[0_8px_30px_rgba(38,51,43,.05)] sm:p-6"
        >
          <div className="mb-5 flex items-center justify-between">
            <div className="font-bold text-[#26332B]">
              {editId ? 'Edit telur keluar' : 'Form telur keluar'}
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-[#8B948D] hover:bg-[#F5F1E8]"
            >
              <X size={17} />
            </button>
          </div>

          <div className="mb-4">
            <div className="text-xs font-semibold text-[#59665B]">Tipe telur keluar *</div>
            <div className="mt-2 grid gap-2 sm:grid-cols-5">
              {OUTGOING_TYPES.map((t) => {
                const selected = form.type === t.value
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setForm({ ...form, type: t.value })}
                    className={`flex flex-col items-start rounded-xl border-2 p-3 text-left transition ${
                      selected
                        ? 'border-[#355E3B] bg-[#EAF3E9]'
                        : 'border-[#E5E7EB] bg-white hover:border-[#6F9475]/50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: t.color }}
                      />
                      <span className="text-xs font-bold" style={{ color: selected ? t.color : '#26332B' }}>
                        {t.label}
                      </span>
                    </div>
                    <span className="mt-1 text-[10px] leading-tight text-[#7B857C]">
                      {t.description}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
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
                placeholder="Contoh: 50"
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
              />
            </label>
            <label className="text-xs font-semibold text-[#59665B]">
              Penerima / Tujuan
              <input
                value={form.recipient}
                onChange={(e) => setForm({ ...form, recipient: e.target.value })}
                placeholder={form.type === 'PECAH' ? 'Opsional' : 'Nama pelanggan / tujuan'}
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
              />
            </label>
          </div>
          <label className="mt-4 block text-xs font-semibold text-[#59665B]">
            Keterangan
            <input
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="Catatan tambahan"
              className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
            />
          </label>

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
            <div className="text-sm font-bold text-[#26332B]">Riwayat telur keluar</div>
            <p className="mt-1 text-xs text-[#8B948D]">Semua catatan telur keluar dengan tipe</p>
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
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-[#59665B] outline-none"
            >
              <option value="ALL">Semua tipe</option>
              {OUTGOING_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <button className="rounded-xl border border-[#E5E7EB] p-2 text-[#59665B] hover:bg-[#F5F1E8]">
              <SlidersHorizontal size={15} />
            </button>
          </div>
        </div>

        <div className="custom-scrollbar overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse text-left">
            <thead>
              <tr className="border-y border-[#F0F1ED] bg-[#FAFBF8] text-[10px] uppercase tracking-[.12em] text-[#929B93]">
                <th className="px-6 py-3 font-semibold">Kode / Tanggal</th>
                <th className="px-4 py-3 font-semibold">Tipe</th>
                <th className="px-4 py-3 font-semibold">Penerima</th>
                <th className="px-4 py-3 font-semibold">Keterangan</th>
                <th className="px-4 py-3 text-right font-semibold">Jumlah</th>
                <th className="px-6 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [0, 1, 2, 3].map((i) => (
                  <tr key={i} className="border-b border-[#F2F3F0]">
                    <td className="px-6 py-4"><Skeleton className="h-8 w-24" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-24" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-32" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-32" /></td>
                    <td className="px-4 py-4 text-right"><Skeleton className="ml-auto h-6 w-16" /></td>
                    <td className="px-6 py-4 text-right"><Skeleton className="ml-auto h-6 w-16" /></td>
                  </tr>
                ))
              ) : !data?.items || data.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-[#8B948D]">
                    Belum ada data telur keluar. Klik "Catat telur keluar" untuk memulai.
                  </td>
                </tr>
              ) : (
                data.items.map((item) => {
                  const t = getOutgoingTypeMeta(item.type)
                  return (
                    <tr key={item.id} className="border-b border-[#F2F3F0] last:border-0 hover:bg-[#FCFDFB]">
                      <td className="px-6 py-4">
                        <div className="text-xs font-bold text-[#35483A]">{item.code}</div>
                        <div className="mt-1 text-[11px] text-[#9AA39B]">{formatDate(item.date)}</div>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-semibold"
                          style={{ background: `${t.color}20`, color: t.color }}
                        >
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.color }} />
                          {t.label}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-[#7B857C]">{item.recipient ?? '-'}</td>
                      <td className="px-4 py-4 text-xs text-[#7B857C]">{item.note ?? '-'}</td>
                      <td className="px-4 py-4 text-right">
                        <span className="text-xs font-bold text-[#A76B12]">
                          −{formatNumber(item.qty)} <span className="font-normal text-[#9AA39B]">butir</span>
                        </span>
                      </td>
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
