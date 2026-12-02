'use client'

import { useQuery } from '@tanstack/react-query'

export interface ActivityLog {
  id: string
  userId: string | null
  action: string
  entityType: string
  entityId: string | null
  description: string
  metadata: string | null
  createdAt: string
  user: { name: string; username: string; role: string } | null
}

export function useLogs(params?: { search?: string; action?: string; entityType?: string; startDate?: string; endDate?: string }) {
  const query = new URLSearchParams()
  if (params?.search) query.set('search', params.search)
  if (params?.action) query.set('action', params.action)
  if (params?.entityType) query.set('entityType', params.entityType)
  if (params?.startDate) query.set('startDate', params.startDate)
  if (params?.endDate) query.set('endDate', params.endDate)

  return useQuery<{ logs: ActivityLog[] }>({
    queryKey: ['logs', params],
    queryFn: async () => {
      const res = await fetch(`/api/logs?${query.toString()}`)
      if (!res.ok) throw new Error('Gagal memuat activity log')
      return res.json()
    },
  })
}
