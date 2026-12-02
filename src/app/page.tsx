'use client'

import { useSession } from 'next-auth/react'
import { LoginPage } from '@/components/login/login-page'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { useEffect } from 'react'

export default function Home() {
  const { data: session, status } = useSession()

  // Hindari flicker saat load session
  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F1E8]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#6F9475]/30 border-t-[#355E3B]" />
          <div className="text-xs font-semibold text-[#7B857C]">Memuat TelurTernak...</div>
        </div>
      </div>
    )
  }

  if (!session) {
    return <LoginPage />
  }

  return <DashboardShell />
}
