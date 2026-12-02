import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse, logActivity } from '@/lib/auth-helpers'
import { generateCode, endOfDay, OUTGOING_TYPES } from '@/lib/format'

// GET /api/outgoings
export async function GET(req: NextRequest) {
  try {
    await getUserOrThrow()
    const url = new URL(req.url)
    const search = url.searchParams.get('search') ?? ''
    const startDate = url.searchParams.get('startDate')
    const endDate = url.searchParams.get('endDate')
    const type = url.searchParams.get('type')
    const limit = parseInt(url.searchParams.get('limit') ?? '100', 10)

    const where: any = {}
    if (search) {
      where.OR = [
        { code: { contains: search } },
        { note: { contains: search } },
        { recipient: { contains: search } },
      ]
    }
    if (type && type !== 'ALL') {
      where.type = type
    }
    if (startDate || endDate) {
      where.date = {}
      if (startDate) where.date.gte = new Date(startDate)
      if (endDate) where.date.lte = endOfDay(new Date(endDate))
    }

    const items = await db.outgoing.findMany({
      where,
      orderBy: { date: 'desc' },
      take: limit,
      include: { user: { select: { name: true, username: true } } },
    })
    return Response.json({ items })
  } catch (e) {
    return errorResponse(e)
  }
}

// POST /api/outgoings — tambah telur keluar
export async function POST(req: NextRequest) {
  try {
    const user = await getUserOrThrow()
    const body = await req.json()
    const { date, qty, type, recipient, note } = body

    if (!date || !qty || qty < 1) {
      return Response.json({ error: 'Tanggal & jumlah (min 1) wajib diisi' }, { status: 400 })
    }
    const validTypes = OUTGOING_TYPES.map((t) => t.value)
    if (!type || !validTypes.includes(type)) {
      return Response.json({ error: 'Tipe telur keluar wajib diisi' }, { status: 400 })
    }

    // cek stok cukup (kecuali RETUR sebenarnya tetap mengurangi stok)
    const stock = await computeStock()
    if (qty > stock.total) {
      return Response.json(
        { error: `Jumlah melebihi stok tersedia (${stock.total} butir)` },
        { status: 400 }
      )
    }

    const code = await generateCode('OUT', 'outgoing')
    const item = await db.outgoing.create({
      data: {
        code,
        date: new Date(date),
        qty: Number(qty),
        type,
        recipient: recipient ?? null,
        note: note ?? null,
        userId: user.id,
      },
      include: { user: { select: { name: true, username: true } } },
    })

    await logActivity({
      userId: user.id,
      action: 'CREATE',
      entityType: 'OUTGOING',
      entityId: item.id,
      description: `Tambah telur keluar ${code} (${qty} butir, tipe ${type})`,
      metadata: { qty, type, recipient, date },
    })

    return Response.json({ item }, { status: 201 })
  } catch (e) {
    return errorResponse(e)
  }
}

// Helper compute stok
async function computeStock() {
  const [adjSum, prodSum, outSum] = await Promise.all([
    db.stockAdjustment.aggregate({ _sum: { qty: true } }),
    db.production.aggregate({ _sum: { qty: true } }),
    db.outgoing.aggregate({ _sum: { qty: true } }),
  ])
  const total =
    (adjSum._sum.qty ?? 0) + (prodSum._sum.qty ?? 0) - (outSum._sum.qty ?? 0)
  return { total }
}
