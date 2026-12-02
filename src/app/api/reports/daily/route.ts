import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse } from '@/lib/auth-helpers'
import { startOfDay, endOfDay, startOfMonth, endOfMonth } from '@/lib/format'

// GET /api/reports/daily?date=YYYY-MM-DD
export async function GET(req: NextRequest) {
  try {
    await getUserOrThrow()
    const url = new URL(req.url)
    const dateParam = url.searchParams.get('date') ?? new Date().toISOString().slice(0, 10)
    const date = new Date(dateParam)
    const dayStart = startOfDay(date)
    const dayEnd = endOfDay(date)

    const [productions, outgoings, adjustments, openingBalanceAgg] = await Promise.all([
      db.production.findMany({
        where: { date: { gte: dayStart, lte: dayEnd } },
        orderBy: { date: 'asc' },
        include: { user: { select: { name: true, username: true } } },
      }),
      db.outgoing.findMany({
        where: { date: { gte: dayStart, lte: dayEnd } },
        orderBy: { date: 'asc' },
        include: { user: { select: { name: true, username: true } } },
      }),
      db.stockAdjustment.findMany({
        where: { date: { gte: dayStart, lte: dayEnd } },
        orderBy: { date: 'asc' },
      }),
      db.stockAdjustment.aggregate({
        _sum: { qty: true },
        where: { date: { lt: dayStart } },
      }),
    ])

    const productionBeforeToday = await db.production.aggregate({
      _sum: { qty: true },
      where: { date: { lt: dayStart } },
    })
    const outgoingBeforeToday = await db.outgoing.aggregate({
      _sum: { qty: true },
      where: { date: { lt: dayStart } },
    })

    const openingStock =
      (openingBalanceAgg._sum.qty ?? 0) +
      (productionBeforeToday._sum.qty ?? 0) -
      (outgoingBeforeToday._sum.qty ?? 0)

    const totalProduction = productions.reduce((s, p) => s + p.qty, 0)
    const totalOutgoing = outgoings.reduce((s, o) => s + o.qty, 0)
    const totalAdjustment = adjustments.reduce((s, a) => s + a.qty, 0)
    const closingStock = openingStock + totalProduction - totalOutgoing + totalAdjustment

    // Breakdown outgoing by type
    const outgoingByType: Record<string, number> = {}
    for (const o of outgoings) {
      outgoingByType[o.type] = (outgoingByType[o.type] ?? 0) + o.qty
    }

    return Response.json({
      period: { type: 'daily', date: dateParam, label: date.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }) },
      openingStock,
      closingStock,
      totalProduction,
      totalOutgoing,
      totalAdjustment,
      outgoingByType,
      productions,
      outgoings,
      adjustments,
    })
  } catch (e) {
    return errorResponse(e)
  }
}
