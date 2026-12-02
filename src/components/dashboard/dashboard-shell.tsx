'use client'

import { useUIStore } from '@/lib/store'
import { Sidebar } from '@/components/dashboard/sidebar'
import { Header } from '@/components/dashboard/header'
import { DashboardPage } from '@/components/dashboard/dashboard-page'
import { ProductionsPage } from '@/components/dashboard/productions-page'
import { StockPage } from '@/components/dashboard/stock-page'
import { OutgoingsPage } from '@/components/dashboard/outgoings-page'
import { HistoryPage } from '@/components/dashboard/history-page'
import { ReportsPage } from '@/components/dashboard/reports-page'
import { UsersPage } from '@/components/dashboard/users-page'

export function DashboardShell() {
  const active = useUIStore((s) => s.activeModule)

  return (
    <div className="min-h-screen bg-[#F5F1E8]">
      <Sidebar />
      <div className="min-h-screen lg:pl-[264px]">
        <Header />
        <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-7 sm:py-8 xl:px-10">
          {active === 'Dashboard' && <DashboardPage />}
          {active === 'Data Produksi' && <ProductionsPage />}
          {active === 'Data Stok' && <StockPage />}
          {active === 'Telur Keluar' && <OutgoingsPage />}
          {active === 'Riwayat Pendataan' && <HistoryPage />}
          {active === 'Laporan' && <ReportsPage />}
          {active === 'Pengguna' && <UsersPage />}
        </main>
      </div>
    </div>
  )
}
