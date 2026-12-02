'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export interface Outgoing {
  id: string
  code: string
  date: string
  qty: number
  type: string
  recipient: string | null
  note: string | null
  userId: string
  user: { name: string; username: string }
  createdAt: string
  updatedAt: string
}

interface OutgoingInput {
  date: string
  qty: number
  type: string
  recipient?: string
  note?: string
}

export function useOutgoings(params?: { search?: string; startDate?: string; endDate?: string; type?: string }) {
  const query = new URLSearchParams()
  if (params?.search) query.set('search', params.search)
  if (params?.startDate) query.set('startDate', params.startDate)
  if (params?.endDate) query.set('endDate', params.endDate)
  if (params?.type) query.set('type', params.type)

  return useQuery<{ items: Outgoing[] }>({
    queryKey: ['outgoings', params],
    queryFn: async () => {
      const res = await fetch(`/api/outgoings?${query.toString()}`)
      if (!res.ok) throw new Error('Gagal memuat data telur keluar')
      return res.json()
    },
  })
}

export function useCreateOutgoing() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: OutgoingInput) => {
      const res = await fetch('/api/outgoings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal menambah telur keluar')
      return data.item
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['outgoings'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['logs'] })
      toast.success('Telur keluar berhasil dicatat')
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useUpdateOutgoing() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...input }: OutgoingInput & { id: string }) => {
      const res = await fetch(`/api/outgoings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal update telur keluar')
      return data.item
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['outgoings'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      toast.success('Data telur keluar diperbarui')
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useDeleteOutgoing() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/outgoings/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal hapus telur keluar')
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['outgoings'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      toast.success('Data telur keluar dihapus')
    },
    onError: (e: Error) => toast.error(e.message),
  })
}
