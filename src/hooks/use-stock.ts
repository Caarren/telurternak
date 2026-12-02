'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export interface StockData {
  period: string
  openingBalance: number
  totalProduction: number
  totalOutgoing: number
  totalStock: number
  composition: {
    layakJual: number
    perluSortir: number
    stokMenipis: number
  }
  isLowStock: boolean
  lowStockThreshold: number
  outgoingByType: Record<string, number>
  adjustmentInPeriod: number
}

export function useStock(period: 'all' | 'today' | 'month' = 'all') {
  return useQuery<StockData>({
    queryKey: ['stock', period],
    queryFn: async () => {
      const res = await fetch(`/api/stock?period=${period}`)
      if (!res.ok) throw new Error('Gagal memuat data stok')
      return res.json()
    },
  })
}

export interface StockAdjustment {
  id: string
  code: string
  date: string
  qty: number
  reason: string
  note: string | null
  user: { name: string; username: string }
}

export function useStockAdjustments() {
  return useQuery<{ items: StockAdjustment[] }>({
    queryKey: ['stock-adjustments'],
    queryFn: async () => {
      const res = await fetch('/api/stock/adjustments')
      if (!res.ok) throw new Error('Gagal memuat penyesuaian stok')
      return res.json()
    },
  })
}

export function useCreateAdjustment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: { date: string; qty: number; reason: string; note?: string }) => {
      const res = await fetch('/api/stock/adjustments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal menambah penyesuaian')
      return data.item
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-adjustments'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Penyesuaian stok dicatat')
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useUpdateAdjustment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: { id: string; date?: string; qty?: number; reason?: string; note?: string }) => {
      const res = await fetch(`/api/stock/adjustments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal update penyesuaian')
      return data.item
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-adjustments'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Penyesuaian stok diperbarui')
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useDeleteAdjustment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/stock/adjustments/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal hapus penyesuaian')
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['stock-adjustments'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Penyesuaian stok dihapus')
    },
    onError: (e: Error) => toast.error(e.message),
  })
}
