import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse, logActivity } from '@/lib/auth-helpers'
import { generateCode } from '@/lib/format'

// POST /api/stock/adjustments — tambah stock adjustment (opening balance / opname / koreksi)
export async function POST(req: NextRequest) {
  try {
    const user = await getUserOrThrow()
    const body = await req.json()
    const { date, qty, reason, note } = body

    if (!date || qty === undefined || qty === 0) {
      return Response.json({ error: 'Tanggal & jumlah (bukan 0) wajib diisi' }, { status: 400 })
    }
    const validReasons = ['OPENING_BALANCE', 'OPNAME', 'CORRECTION', 'WRITE_OFF']
    if (!reason || !validReasons.includes(reason)) {
      return Response.json({ error: 'Alasan tidak valid' }, { status: 400 })
    }

    const code = await generateCode('ADJ', 'stockAdjustment')
    const item = await db.stockAdjustment.create({
      data: {
        code,
        date: new Date(date),
        qty: Number(qty),
        reason,
        note: note ?? null,
        userId: user.id,
      },
      include: { user: { select: { name: true, username: true } } },
    })

    await logActivity({
      userId: user.id,
      action: 'CREATE',
      entityType: 'STOCK_ADJUSTMENT',
      entityId: item.id,
      description: `Adjustment stok ${code} (${qty > 0 ? '+' : ''}${qty} butir, ${reason})`,
      metadata: { qty, reason, date },
    })

    return Response.json({ item }, { status: 201 })
  } catch (e) {
    return errorResponse(e)
  }
}

// GET /api/stock/adjustments — list
export async function GET(req: NextRequest) {
  try {
    await getUserOrThrow()
    const url = new URL(req.url)
    const limit = parseInt(url.searchParams.get('limit') ?? '50', 10)

    const items = await db.stockAdjustment.findMany({
      orderBy: { date: 'desc' },
      take: limit,
      include: { user: { select: { name: true, username: true } } },
    })
    return Response.json({ items })
  } catch (e) {
    return errorResponse(e)
  }
}
