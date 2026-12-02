'use client'

import { ArrowDownRight, ArrowUpRight, MoreHorizontal } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  unit?: string
  change?: string
  changeType?: 'up' | 'down' | 'neutral'
  detail?: string
  icon: LucideIcon
  tone: string
}

export function StatCard({
  title,
  value,
  unit,
  change,
  changeType = 'up',
  detail,
  icon: Icon,
  tone,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_8px_30px_rgba(38,51,43,.035)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_40px_rgba(38,51,43,.06)] sm:p-5">
      <div className="flex items-start justify-between">
        <div className={`grid h-11 w-11 place-items-center rounded-2xl ${tone}`}>
          <Icon size={20} />
        </div>
        <button className="rounded-lg p-1 text-[#A1AAA2] hover:bg-[#F5F1E8]">
          <MoreHorizontal size={18} />
        </button>
      </div>
      <div className="mt-5 text-[13px] font-medium text-[#7B857C]">{title}</div>
      <div className="mt-1.5 flex items-baseline gap-2">
        <span className="text-[30px] font-bold tracking-[-.04em] text-[#26332B]">{value}</span>
        {unit && <span className="text-xs text-[#8B948D]">{unit}</span>}
      </div>
      {(change || detail) && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
          {change && (
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-1.5 py-1 font-semibold ${
                changeType === 'up'
                  ? 'bg-[#EAF3E9] text-[#2E7D32]'
                  : changeType === 'down'
                    ? 'bg-[#FFF5DE] text-[#A76B12]'
                    : 'bg-[#F0F1ED] text-[#59665B]'
              }`}
            >
              {changeType === 'up' ? (
                <ArrowUpRight size={12} />
              ) : changeType === 'down' ? (
                <ArrowDownRight size={12} />
              ) : null}
              {change}
            </span>
          )}
          {detail && <span className="text-[#9AA39B]">{detail}</span>}
        </div>
      )}
    </div>
  )
}
