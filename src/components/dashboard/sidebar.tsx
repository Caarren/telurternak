'use client'

import {
  Egg, LayoutDashboard, Package, Truck, ClipboardList,
  FileBarChart, Users, LogOut, Sparkles, X, ChevronDown,
} from 'lucide-react'
import { signOut } from 'next-auth/react'
import { useSession } from 'next-auth/react'
import { useUIStore, type ModuleId } from '@/lib/store'
import { toast } from 'sonner'

interface NavItem {
  id: ModuleId
  label: string
  icon: typeof Egg
}

const menuUtama: NavItem[] = [
  { id: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'Data Produksi', label: 'Data Produksi', icon: Egg },
  { id: 'Data Stok', label: 'Data Stok', icon: Package },
  { id: 'Telur Keluar', label: 'Telur Keluar', icon: Truck },
]

const manajemenData: NavItem[] = [
  { id: 'Riwayat Pendataan', label: 'Riwayat Pendataan', icon: ClipboardList },
  { id: 'Laporan', label: 'Laporan', icon: FileBarChart },
  { id: 'Pengguna', label: 'Pengguna', icon: Users },
]

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/12 text-white ring-1 ring-white/15">
        <Egg size={22} strokeWidth={1.8} />
      </div>
      <div>
        <div className="font-bold tracking-tight text-white">
          TelurTernak<span className="text-[#BBD2B9]">.</span>
        </div>
        <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[.16em] text-white/55">
          Farm management
        </div>
      </div>
    </div>
  )
}

function NavButton({ item }: { item: NavItem }) {
  const active = useUIStore((s) => s.activeModule === item.id)
  const setActive = useUIStore((s) => s.setActiveModule)
  const Icon = item.icon
  return (
    <button
      onClick={() => setActive(item.id)}
      className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition ${
        active
          ? 'bg-white text-[#355E3B] shadow-lg shadow-black/5'
          : 'text-white/70 hover:bg-white/10 hover:text-white'
      }`}
    >
      <Icon size={17} strokeWidth={active ? 2.3 : 1.8} />
      <span className="flex-1">{item.label}</span>
      {item.id === 'Data Stok' && <span className="h-1.5 w-1.5 rounded-full bg-[#F4B942]" />}
    </button>
  )
}

export function Sidebar() {
  const { data: session } = useSession()
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen)
  const setActive = useUIStore((s) => s.setActiveModule)

  const user = session?.user
  const initials = (user?.name ?? 'AD')
    .split(' ')
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const handleLogout = async () => {
    await signOut({ redirect: false })
    toast.success('Berhasil keluar dari sistem')
  }

  return (
    <>
      {sidebarOpen && (
        <button
          aria-label="Tutup menu"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col bg-[#355E3B] px-5 py-6 text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-1">
          <Brand />
          <button
            className="rounded-lg p-1 text-white/70 hover:bg-white/10 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-9 rounded-2xl border border-white/10 bg-white/[.07] p-3">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#6F9475] text-sm font-bold">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{user?.name ?? 'Admin'}</div>
              <div className="mt-0.5 text-xs text-white/55">Administrator</div>
            </div>
            <ChevronDown size={15} className="text-white/55" />
          </div>
        </div>

        <nav className="custom-scrollbar mt-8 flex-1 space-y-5 overflow-y-auto">
          <div>
            <div className="mb-2 px-3 text-[10px] font-bold tracking-[.18em] text-white/40">
              MENU UTAMA
            </div>
            <div className="space-y-1">
              {menuUtama.map((item) => (
                <NavButton key={item.id} item={item} />
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 px-3 text-[10px] font-bold tracking-[.18em] text-white/40">
              MANAJEMEN DATA
            </div>
            <div className="space-y-1">
              {manajemenData.map((item) => (
                <NavButton key={item.id} item={item} />
              ))}
            </div>
          </div>
        </nav>

        <div className="mt-5 rounded-2xl border border-white/10 bg-[#294A30] p-4">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-white">
            <Sparkles size={14} className="text-[#D8E7D3]" /> Ringkasan peternakan
          </div>
          <p className="text-[11px] leading-relaxed text-white/60">
            Data tersimpan di database aman. Gunakan menu Laporan untuk cetak & export data.
          </p>
          <button
            onClick={() => setActive('Laporan')}
            className="mt-3 text-xs font-semibold text-[#D8E7D3] hover:text-white"
          >
            Lihat laporan <span aria-hidden>→</span>
          </button>
        </div>

        <button
          onClick={handleLogout}
          className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/65 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut size={17} /> Keluar dari akun
        </button>
      </aside>
    </>
  )
}
