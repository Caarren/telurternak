'use client'

import { useState } from 'react'
import { Users, Plus, X, Pencil, Ban, Check, ShieldCheck } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser, type User } from '@/hooks/use-users'
import { PageHeader } from '@/components/dashboard/productions-page'
import { formatDate, formatRelative } from '@/lib/format'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'

export function UsersPage() {
  const { data: session } = useSession()
  const { data, isLoading } = useUsers()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({
    username: '',
    name: '',
    email: '',
    password: '',
    active: true,
  })
  const [resetPassword, setResetPassword] = useState('')

  const createMut = useCreateUser()
  const updateMut = useUpdateUser()
  const deleteMut = useDeleteUser()

  const openCreate = () => {
    setEditId(null)
    setForm({
      username: '',
      name: '',
      email: '',
      password: '',
      active: true,
    })
    setResetPassword('')
    setShowForm(true)
  }

  const openEdit = (u: User) => {
    setEditId(u.id)
    setForm({
      username: u.username,
      name: u.name,
      email: u.email ?? '',
      password: '',
      active: u.active,
    })
    setResetPassword('')
    setShowForm(true)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editId) {
      const payload: any = {
        id: editId,
        name: form.name,
        email: form.email,
        active: form.active,
      }
      if (resetPassword) payload.password = resetPassword
      updateMut.mutate(payload)
    } else {
      if (!form.password || form.password.length < 6) {
        toast.error('Password minimal 6 karakter')
        return
      }
      createMut.mutate({
        username: form.username,
        name: form.name,
        email: form.email,
        password: form.password,
      })
    }
    setShowForm(false)
  }

  const onDelete = (u: User) => {
    if (confirm(`Nonaktifkan akun ${u.username}? Akun bisa diaktifkan kembali nanti.`)) {
      deleteMut.mutate(u.id)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengguna"
        description="Kelola akun administrator yang dapat mengakses sistem."
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6F9475] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#6F9475]/20 hover:bg-[#5E8465]"
          >
            <Plus size={16} /> Tambah admin
          </button>
        }
      />

      {showForm && (
        <form
          onSubmit={submit}
          className="rounded-2xl border border-[#DCE8D9] bg-white p-5 shadow-[0_8px_30px_rgba(38,51,43,.05)] sm:p-6"
        >
          <div className="mb-5 flex items-center justify-between">
            <div className="font-bold text-[#26332B]">
              {editId ? `Edit akun: ${form.username}` : 'Form tambah administrator'}
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-[#8B948D] hover:bg-[#F5F1E8]"
            >
              <X size={17} />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#59665B]">
              Username *
              <input
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                disabled={!!editId}
                placeholder="contoh: admin2"
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475] disabled:bg-[#F5F1E8] disabled:text-[#9AA39B]"
              />
            </label>
            <label className="text-xs font-semibold text-[#59665B]">
              Nama Lengkap *
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nama lengkap"
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
              />
            </label>
            <label className="text-xs font-semibold text-[#59665B]">
              Email
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="opsional"
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
              />
            </label>
            <div className="flex items-end gap-2 rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-xs font-semibold text-[#355E3B]">
              <ShieldCheck size={14} />
              <span>Role: Administrator</span>
              <span className="ml-auto text-[10px] font-normal text-[#9AA39B]">(otomatis)</span>
            </div>
            {!editId && (
              <label className="text-xs font-semibold text-[#59665B]">
                Password *
                <input
                  required={!editId}
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimal 6 karakter"
                  className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
                />
              </label>
            )}
            {editId && (
              <label className="text-xs font-semibold text-[#59665B]">
                Reset Password (kosongkan jika tidak ubah)
                <input
                  type="password"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  placeholder="Password baru"
                  className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FCFCFA] px-3 py-2.5 text-sm outline-none focus:border-[#6F9475]"
                />
              </label>
            )}
            {editId && (
              <label className="flex items-center gap-2 text-xs font-semibold text-[#59665B]">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="accent-[#355E3B] h-4 w-4"
                />
                Akun aktif
              </label>
            )}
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
              {createMut.isPending || updateMut.isPending ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_8px_30px_rgba(38,51,43,.035)]">
        <div className="px-5 py-5 sm:px-6">
          <div className="text-sm font-bold text-[#26332B]">Daftar administrator sistem</div>
          <p className="mt-1 text-xs text-[#8B948D]">Semua akun administrator yang terdaftar di database</p>
        </div>
        <div className="custom-scrollbar overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-y border-[#F0F1ED] bg-[#FAFBF8] text-[10px] uppercase tracking-[.12em] text-[#929B93]">
                <th className="px-6 py-3 font-semibold">Username / Nama</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Login Terakhir</th>
                <th className="px-6 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [0, 1, 2].map((i) => (
                  <tr key={i} className="border-b border-[#F2F3F0]">
                    <td className="px-6 py-4"><Skeleton className="h-8 w-32" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-40" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-24" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-16" /></td>
                    <td className="px-4 py-4"><Skeleton className="h-6 w-24" /></td>
                    <td className="px-6 py-4 text-right"><Skeleton className="ml-auto h-6 w-16" /></td>
                  </tr>
                ))
              ) : !data?.users || data.users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-[#8B948D]">
                    Belum ada administrator terdaftar.
                  </td>
                </tr>
              ) : (
                data.users.map((u) => {
                  const initials = u.name
                    .split(' ')
                    .map((s) => s[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()
                  return (
                    <tr key={u.id} className="border-b border-[#F2F3F0] last:border-0 hover:bg-[#FCFDFB]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#DDE8D9] text-xs font-bold text-[#355E3B]">
                            {initials}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-[#35483A]">{u.username}</div>
                            <div className="mt-1 text-[11px] text-[#9AA39B]">{u.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-[#7B857C]">{u.email ?? '-'}</td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-semibold bg-[#EAF3E9] text-[#355E3B]">
                          <ShieldCheck size={11} />
                          Administrator
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        {u.active ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#EAF3E9] px-2 py-1 text-[10px] font-semibold text-[#2E7D32]">
                            <Check size={11} /> Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFF5DE] px-2 py-1 text-[10px] font-semibold text-[#A76B12]">
                            <Ban size={11} /> Nonaktif
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#7B857C]">
                        {u.lastLoginAt ? (
                          <div>
                            <div>{formatDate(u.lastLoginAt)}</div>
                            <div className="mt-0.5 text-[10px] text-[#9AA39B]">
                              {formatRelative(u.lastLoginAt)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[#9AA39B]">Belum pernah</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => openEdit(u)}
                            className="rounded-lg p-1.5 text-[#59665B] hover:bg-[#F5F1E8]"
                            aria-label="Edit"
                          >
                            <Pencil size={14} />
                          </button>
                          {u.id !== session?.user?.id && u.active && (
                            <button
                              onClick={() => onDelete(u)}
                              className="rounded-lg p-1.5 text-[#A76B12] hover:bg-[#FFF5DE]"
                              aria-label="Nonaktifkan"
                            >
                              <Ban size={14} />
                            </button>
                          )}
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
          <span>{data?.users?.length ?? 0} administrator terdaftar</span>
          <span className="flex items-center gap-1">
            <ShieldCheck size={12} /> Password ter-hash bcrypt
          </span>
        </div>
      </section>
    </div>
  )
}
