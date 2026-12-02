import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse } from '@/lib/auth-helpers'
import {
  startOfDay, endOfDay, last7Days, dayShortLabel, formatDateISO,
  startOfMonth, endOfMonth,
} from '@/lib/format'

// GET /api/dashboard — ringkasan untuk dashboard
export async function GET() {
  try {
    await getUserOrThrow()

    const today = new Date()
    const days = last7Days()
    const monthStart = startOfMonth()
    const monthEnd = endOfMonth()

    // Produksi hari ini
    const productionToday = await db.production.aggregate({
      _sum: { qty: true },
      where: { date: { gte: startOfDay(), lte: endOfDay() } },
    })

    // Telur keluar hari ini
    const outgoingToday = await db.outgoing.aggregate({
      _sum: { qty: true },
      where: { date: { gte: startOfDay(), lte: endOfDay() } },
    })

    // Count produksi bulan ini
    const productionCountThisMonth = await db.production.count({
      where: { date: { gte: monthStart, lte: monthEnd } },
    })

    // Total stok
    const [adjSum, prodSum, outSum] = await Promise.all([
      db.stockAdjustment.aggregate({ _sum: { qty: true } }),
      db.production.aggregate({ _sum: { qty: true } }),
      db.outgoing.aggregate({ _sum: { qty: true } }),
    ])
    const totalStock =
      (adjSum._sum.qty ?? 0) + (prodSum._sum.qty ?? 0) - (outSum._sum.qty ?? 0)

    // Komposisi stok
    const [prodLayak, prodSortir, outByType] = await Promise.all([
      db.production.aggregate({ _sum: { qty: true }, where: { quality: 'LAYAK_JUAL' } }),
      db.production.aggregate({ _sum: { qty: true }, where: { quality: 'PERLU_SORTIR' } }),
      db.outgoing.groupBy({ by: ['type'], _sum: { qty: true } }),
    ])
    const totalOutgoingNonPecah = outByType
      .filter((o) => o.type !== 'PECAH')
      .reduce((s, o) => s + (o._sum.qty ?? 0), 0)
    const totalPecah = outByType.find((o) => o.type === 'PECAH')?._sum.qty ?? 0
    const layakJualStock = Math.max(0, (prodLayak._sum.qty ?? 0) + (adjSum._sum.qty ?? 0) - totalOutgoingNonPecah)
    const perluSortirStock = Math.max(0, (prodSortir._sum.qty ?? 0) - totalPecah)

    // 7-day trend
    const trend: { day: string; eggs: number; date: string }[] = []
    for (const d of days) {
      const dayStart = new Date(d)
      dayStart.setHours(0, 0, 0, 0)
      const dayEnd = new Date(d)
      dayEnd.setHours(23, 59, 59, 999)
      const agg = await db.production.aggregate({
        _sum: { qty: true },
        where: { date: { gte: dayStart, lte: dayEnd } },
      })
      trend.push({
        day: dayShortLabel(d),
        eggs: agg._sum.qty ?? 0,
        date: formatDateISO(d),
      })
    }

    // Recent activities (5 terbaru)
    const [recentProductions, recentOutgoings] = await Promise.all([
      db.production.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true, username: true } } },
      }),
      db.outgoing.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true, username: true } } },
      }),
    ])

    const recentActivities = [
      ...recentProductions.map((p) => ({
        id: p.code,
        date: p.date,
        type: 'Produksi',
        note: p.note ?? 'Produksi harian',
        qty: p.qty,
        status: 'Tercatat',
        quality: p.quality,
        user: p.user,
        createdAt: p.createdAt,
      })),
      ...recentOutgoings.map((o) => ({
        id: o.code,
        date: o.date,
        type: 'Telur keluar',
        outgoingType: o.type,
        note: o.note ?? o.recipient ?? 'Pengeluaran telur',
        qty: -o.qty,
        status: 'Selesai',
        user: o.user,
        createdAt: o.createdAt,
      })),
    ]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 6)

    // Yesterday's production for change %
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStart = new Date(yesterday)
    yesterdayStart.setHours(0, 0, 0, 0)
    const yesterdayEnd = new Date(yesterday)
    yesterdayEnd.setHours(23, 59, 59, 999)
    const productionYesterday = await db.production.aggregate({
      _sum: { qty: true },
      where: { date: { gte: yesterdayStart, lte: yesterdayEnd } },
    })
    const productionTodayQty = productionToday._sum.qty ?? 0
    const productionYesterdayQty = productionYesterday._sum.qty ?? 0
    const productionChangePct =
      productionYesterdayQty > 0
        ? ((productionTodayQty - productionYesterdayQty) / productionYesterdayQty) * 100
        : 0

    // Yesterday's outgoing
    const outgoingYesterday = await db.outgoing.aggregate({
      _sum: { qty: true },
      where: { date: { gte: yesterdayStart, lte: yesterdayEnd } },
    })
    const outgoingChangePct =
      (outgoingYesterday._sum.qty ?? 0) > 0
        ? (((outgoingToday._sum.qty ?? 0) - (outgoingYesterday._sum.qty ?? 0)) /
            (outgoingYesterday._sum.qty ?? 1)) * 100
        : 0

    // Weekly total
    const weekStart = new Date(days[0])
    weekStart.setHours(0, 0, 0, 0)
    const weeklyTotal = await db.production.aggregate({
      _sum: { qty: true },
      where: { date: { gte: weekStart, lte: endOfDay() } },
    })

    return Response.json({
      stats: {
        productionToday: productionTodayQty,
        totalStock,
        outgoingToday: outgoingToday._sum.qty ?? 0,
        productionCountThisMonth,
        productionChangePct,
        outgoingChangePct,
      },
      composition: {
        layakJual: layakJualStock,
        perluSortir: perluSortirStock,
        stokMenipis: 0, // diisi oleh client berdasarkan threshold
        total: totalStock,
      },
      trend,
      recentActivities,
      weeklyTotal: weeklyTotal._sum.qty ?? 0,
    })
  } catch (e) {
    return errorResponse(e)
  }
}
