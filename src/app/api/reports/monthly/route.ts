import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse } from '@/lib/auth-helpers'
import { startOfMonth, endOfMonth } from '@/lib/format'

// GET /api/reports/monthly?year=2026&month=10 (1-12)
export async function GET(req: NextRequest) {
  try {
    await getUserOrThrow()
    const url = new URL(req.url)
    const now = new Date()
    const year = parseInt(url.searchParams.get('year') ?? String(now.getFullYear()), 10)
    const month = parseInt(url.searchParams.get('month') ?? String(now.getMonth() + 1), 10)
    const monthStart = new Date(year, month - 1, 1, 0, 0, 0, 0)
    const monthEnd = new Date(year, month, 0, 23, 59, 59, 999)

    const [productions, outgoings, adjustments] = await Promise.all([
      db.production.findMany({
        where: { date: { gte: monthStart, lte: monthEnd } },
        orderBy: { date: 'asc' },
        include: { user: { select: { name: true, username: true } } },
      }),
      db.outgoing.findMany({
        where: { date: { gte: monthStart, lte: monthEnd } },
        orderBy: { date: 'asc' },
        include: { user: { select: { name: true, username: true } } },
      }),
      db.stockAdjustment.findMany({
        where: { date: { gte: monthStart, lte: monthEnd } },
        orderBy: { date: 'asc' },
      }),
    ])

    // Opening stock = everything before monthStart
    const [openingAgg, prodBeforeAgg, outBeforeAgg] = await Promise.all([
      db.stockAdjustment.aggregate({ _sum: { qty: true }, where: { date: { lt: monthStart } } }),
      db.production.aggregate({ _sum: { qty: true }, where: { date: { lt: monthStart } } }),
      db.outgoing.aggregate({ _sum: { qty: true }, where: { date: { lt: monthStart } } }),
    ])
    const openingStock =
      (openingAgg._sum.qty ?? 0) + (prodBeforeAgg._sum.qty ?? 0) - (outBeforeAgg._sum.qty ?? 0)

    const totalProduction = productions.reduce((s, p) => s + p.qty, 0)
    const totalOutgoing = outgoings.reduce((s, o) => s + o.qty, 0)
    const totalAdjustment = adjustments.reduce((s, a) => s + a.qty, 0)
    const closingStock = openingStock + totalProduction - totalOutgoing + totalAdjustment

    // Group by day
    const byDay: Record<string, { production: number; outgoing: number }> = {}
    for (const p of productions) {
      const d = p.date.toISOString().slice(0, 10)
      if (!byDay[d]) byDay[d] = { production: 0, outgoing: 0 }
      byDay[d].production += p.qty
    }
    for (const o of outgoings) {
      const d = o.date.toISOString().slice(0, 10)
      if (!byDay[d]) byDay[d] = { production: 0, outgoing: 0 }
      byDay[d].outgoing += o.qty
    }

    // Breakdown outgoing by type
    const outgoingByType: Record<string, number> = {}
    for (const o of outgoings) {
      outgoingByType[o.type] = (outgoingByType[o.type] ?? 0) + o.qty
    }

    const monthLabel = new Date(year, month - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

    return Response.json({
      period: { type: 'monthly', year, month, label: monthLabel },
      openingStock,
      closingStock,
      totalProduction,
      totalOutgoing,
      totalAdjustment,
      outgoingByType,
      productionsCount: productions.length,
      outgoingsCount: outgoings.length,
      byDay: Object.entries(byDay)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, val]) => ({ date, ...val })),
      productions,
      outgoings,
    })
  } catch (e) {
    return errorResponse(e)
  }
}
