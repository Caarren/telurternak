'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export interface Production {
  id: string
  code: string
  date: string
  qty: number
  quality: string
  note: string | null
  userId: string
  user: { name: string; username: string }
  createdAt: string
  updatedAt: string
}

interface ProductionInput {
  date: string
  qty: number
  quality?: string
  note?: string
}

export function useProductions(params?: { search?: string; startDate?: string; endDate?: string; quality?: string }) {
  const query = new URLSearchParams()
  if (params?.search) query.set('search', params.search)
  if (params?.startDate) query.set('startDate', params.startDate)
  if (params?.endDate) query.set('endDate', params.endDate)
  if (params?.quality) query.set('quality', params.quality)

  return useQuery<{ items: Production[] }>({
    queryKey: ['productions', params],
    queryFn: async () => {
      const res = await fetch(`/api/productions?${query.toString()}`)
      if (!res.ok) throw new Error('Gagal memuat data produksi')
      return res.json()
    },
  })
}

export function useCreateProduction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: ProductionInput) => {
      const res = await fetch('/api/productions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal menambah produksi')
      return data.item
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['productions'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['logs'] })
      toast.success('Data produksi berhasil ditambahkan')
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useUpdateProduction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...input }: ProductionInput & { id: string }) => {
      const res = await fetch(`/api/productions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal update produksi')
      return data.item
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['productions'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      toast.success('Data produksi diperbarui')
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useDeleteProduction() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/productions/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal hapus produksi')
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['productions'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      toast.success('Data produksi dihapus')
    },
    onError: (e: Error) => toast.error(e.message),
  })
}
