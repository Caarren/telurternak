'use client'

import { useQuery } from '@tanstack/react-query'

export interface DashboardData {
  stats: {
    productionToday: number
    totalStock: number
    outgoingToday: number
    productionCountThisMonth: number
    productionChangePct: number
    outgoingChangePct: number
  }
  composition: {
    layakJual: number
    perluSortir: number
    stokMenipis: number
    total: number
  }
  trend: { day: string; eggs: number; date: string }[]
  recentActivities: {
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
  weeklyTotal: number
}

export function useDashboard() {
  return useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard')
      if (!res.ok) throw new Error('Gagal memuat dashboard')
      return res.json()
    },
    refetchInterval: 60 * 1000, // refresh tiap menit
  })
}
