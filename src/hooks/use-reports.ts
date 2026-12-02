'use client'

import { useQuery } from '@tanstack/react-query'

export interface DailyReport {
  period: { type: string; date: string; label: string }
  openingStock: number
  closingStock: number
  totalProduction: number
  totalOutgoing: number
  totalAdjustment: number
  outgoingByType: Record<string, number>
  productions: any[]
  outgoings: any[]
  adjustments: any[]
}

export function useDailyReport(date?: string) {
  return useQuery<DailyReport>({
    queryKey: ['report-daily', date],
    queryFn: async () => {
      const res = await fetch(`/api/reports/daily?date=${date ?? ''}`)
      if (!res.ok) throw new Error('Gagal memuat laporan harian')
      return res.json()
    },
    enabled: !!date,
  })
}

export interface MonthlyReport {
  period: { type: string; year: number; month: number; label: string }
  openingStock: number
  closingStock: number
  totalProduction: number
  totalOutgoing: number
  totalAdjustment: number
  outgoingByType: Record<string, number>
  productionsCount: number
  outgoingsCount: number
  byDay: { date: string; production: number; outgoing: number }[]
  productions: any[]
  outgoings: any[]
}

export function useMonthlyReport(year?: number, month?: number) {
  return useQuery<MonthlyReport>({
    queryKey: ['report-monthly', year, month],
    queryFn: async () => {
      const res = await fetch(`/api/reports/monthly?year=${year ?? ''}&month=${month ?? ''}`)
      if (!res.ok) throw new Error('Gagal memuat laporan bulanan')
      return res.json()
    },
    enabled: !!year && !!month,
  })
}
