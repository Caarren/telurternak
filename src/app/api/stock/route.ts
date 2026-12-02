import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse } from '@/lib/auth-helpers'
import { startOfDay, endOfDay, startOfMonth, endOfMonth, LOW_STOCK_THRESHOLD } from '@/lib/format'

// GET /api/stock — computed stock dengan breakdown
export async function GET(req: NextRequest) {
  try {
    await getUserOrThrow()
    const url = new URL(req.url)
    const period = url.searchParams.get('period') ?? 'all' // all|today|month

    let dateFilter: any = {}
    if (period === 'today') {
      dateFilter = { gte: startOfDay(), lte: endOfDay() }
    } else if (period === 'month') {
      dateFilter = { gte: startOfMonth(), lte: endOfMonth() }
    }

    let prodFilter: any = {}
    let outFilter: any = {}
    if (period !== 'all') {
      prodFilter = { date: dateFilter }
      outFilter = { date: dateFilter }
    }

    const [adjSum, prodSum, outSum, prodLayak, prodSortir, outByType, adjInPeriod] = await Promise.all([
      db.stockAdjustment.aggregate({ _sum: { qty: true } }),
      db.production.aggregate({ _sum: { qty: true }, where: prodFilter }),
      db.outgoing.aggregate({ _sum: { qty: true }, where: outFilter }),
      db.production.aggregate({
        _sum: { qty: true },
        where: { ...prodFilter, quality: 'LAYAK_JUAL' },
      }),
      db.production.aggregate({
        _sum: { qty: true },
        where: { ...prodFilter, quality: 'PERLU_SORTIR' },
      }),
      db.outgoing.groupBy({
        by: ['type'],
        _sum: { qty: true },
        where: outFilter,
      }),
      db.stockAdjustment.aggregate({
        _sum: { qty: true },
        where: period !== 'all' ? { date: dateFilter } : {},
      }),
    ])

    const openingBalance = adjSum._sum.qty ?? 0
    const totalProduction = prodSum._sum.qty ?? 0
    const totalOutgoing = outSum._sum.qty ?? 0
    const totalStock = openingBalance + totalProduction - totalOutgoing

    // Untuk komposisi stok (seluruh periode), hitung berdasarkan kualitas produksi yang masih ada
    // Simplified: layakJual = produksi LAYAK_JUAL - outgoing yang mengurangi layak jual
    //           perluSortir = produksi PERLU_SORTIR
    const totalLayakJualProduced = prodLayak._sum.qty ?? 0
    const totalPerluSortirProduced = prodSortir._sum.qty ?? 0

    // Asumsi: outgoing JUAL/PECAH/HADIAH/KONSUMSI mengurangi layak jual; RETUR juga
    const totalOutgoingDeductLayak = outByType
      .filter((o) => o.type !== 'PECAH')
      .reduce((s, o) => s + (o._sum.qty ?? 0), 0)
    const totalPecah = outByType.find((o) => o.type === 'PECAH')?._sum.qty ?? 0

    // Sisa stok layak jual
    const layakJualStock = Math.max(0, totalLayakJualProduced - totalOutgoingDeductLayak + (period === 'all' ? openingBalance : 0))
    // Sisa stok perlu sortir (outgoing PECAH mengurangi perlu sortir)
    const perluSortirStock = Math.max(0, totalPerluSortirProduced - totalPecah)

    const isLowStock = totalStock < LOW_STOCK_THRESHOLD

    return Response.json({
      period,
      openingBalance,
      totalProduction,
      totalOutgoing,
      totalStock,
      composition: {
        layakJual: layakJualStock,
        perluSortir: perluSortirStock,
        stokMenipis: isLowStock ? totalStock : 0,
      },
      isLowStock,
      lowStockThreshold: LOW_STOCK_THRESHOLD,
      outgoingByType: outByType.reduce((acc, o) => {
        acc[o.type] = o._sum.qty ?? 0
        return acc
      }, {} as Record<string, number>),
      adjustmentInPeriod: adjInPeriod._sum.qty ?? 0,
    })
  } catch (e) {
    return errorResponse(e)
  }
}
