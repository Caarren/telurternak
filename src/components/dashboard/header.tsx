'use client'

import { Bell, Menu, ChevronRight, ChevronDown, Search } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { useUIStore } from '@/lib/store'

interface HeaderProps {
  query?: string
  setQuery?: (q: string) => void
}

export function Header({ query, setQuery }: HeaderProps) {
  const { data: session } = useSession()
  const active = useUIStore((s) => s.activeModule)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const globalSearch = useUIStore((s) => s.globalSearch)
  const setGlobalSearch = useUIStore((s) => s.setGlobalSearch)

  const searchValue = query ?? globalSearch
  const onSearchChange = setQuery ?? setGlobalSearch

  const user = session?.user
  const initials = (user?.name ?? 'AD')
    .split(' ')
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#E5E7EB] bg-[#F5F1E8]/90 px-4 backdrop-blur-xl sm:px-7 xl:px-10">
      <div className="flex min-w-0 items-center gap-3">
        <button
          aria-label="Buka menu"
          onClick={toggleSidebar}
          className="rounded-xl border border-[#E5E7EB] bg-white p-2 text-[#355E3B] lg:hidden"
        >
          <Menu size={18} />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#7B857C]">
            <span>Workspace</span>
            <ChevronRight size={12} />
            <span className="truncate text-[#355E3B]">{active}</span>
          </div>
          <h1 className="mt-1 truncate text-lg font-bold tracking-tight text-[#26332B] sm:text-xl">
            {active}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <label className="hidden h-10 items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3 text-[#8B948D] md:flex">
          <Search size={16} />
          <input
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari data..."
            className="w-32 bg-transparent text-xs text-[#26332B] outline-none placeholder:text-[#9CA59D] lg:w-40"
          />
          <kbd className="rounded border border-[#E5E7EB] px-1.5 py-0.5 text-[10px]">⌘ K</kbd>
        </label>
        <button
          aria-label="Notifikasi"
          className="relative grid h-10 w-10 place-items-center rounded-xl border border-[#E5E7EB] bg-white text-[#59665B] transition hover:text-[#355E3B]"
        >
          <Bell size={17} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#F4B942] ring-2 ring-white" />
        </button>
        <div className="hidden h-9 w-px bg-[#E5E7EB] sm:block" />
        <button className="flex items-center gap-2 rounded-xl p-1.5 pr-0.5 hover:bg-white/70">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#DDE8D9] text-xs font-bold text-[#355E3B]">
            {initials}
          </div>
          <div className="hidden text-left sm:block">
            <div className="text-xs font-semibold text-[#26332B]">{user?.name ?? 'Admin'}</div>
            <div className="mt-0.5 text-[10px] text-[#8B948D]">Administrator</div>
          </div>
          <ChevronDown size={14} className="hidden text-[#8B948D] sm:block" />
        </button>
      </div>
    </header>
  )
}
