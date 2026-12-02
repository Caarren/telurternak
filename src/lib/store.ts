'use client'

import { create } from 'zustand'

export type ModuleId =
  | 'Dashboard'
  | 'Data Produksi'
  | 'Data Stok'
  | 'Telur Keluar'
  | 'Riwayat Pendataan'
  | 'Laporan'
  | 'Pengguna'

interface UIState {
  activeModule: ModuleId
  sidebarOpen: boolean
  globalSearch: string
  setActiveModule: (m: ModuleId) => void
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  setGlobalSearch: (q: string) => void
}

export const useUIStore = create<UIState>((set) => ({
  activeModule: 'Dashboard',
  sidebarOpen: false,
  globalSearch: '',
  setActiveModule: (m) => set({ activeModule: m, sidebarOpen: false }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setGlobalSearch: (q) => set({ globalSearch: q }),
}))
