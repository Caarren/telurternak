import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse, logActivity } from '@/lib/auth-helpers'
import { generateCode, startOfDay, endOfDay } from '@/lib/format'

// GET /api/productions — list dengan filter & search
export async function GET(req: NextRequest) {
  try {
    await getUserOrThrow()
    const url = new URL(req.url)
    const search = url.searchParams.get('search') ?? ''
    const startDate = url.searchParams.get('startDate')
    const endDate = url.searchParams.get('endDate')
    const quality = url.searchParams.get('quality')
    const limit = parseInt(url.searchParams.get('limit') ?? '100', 10)

    const where: any = {}
    if (search) {
      where.OR = [
        { code: { contains: search } },
        { note: { contains: search } },
      ]
    }
    if (quality && quality !== 'ALL') {
      where.quality = quality
    }
    if (startDate || endDate) {
      where.date = {}
      if (startDate) where.date.gte = new Date(startDate)
      if (endDate) where.date.lte = endOfDay(new Date(endDate))
    }

    const items = await db.production.findMany({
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

// POST /api/productions — tambah produksi
export async function POST(req: NextRequest) {
  try {
    const user = await getUserOrThrow()
    const body = await req.json()
    const { date, qty, quality, note } = body

    if (!date || !qty || qty < 1) {
      return Response.json({ error: 'Tanggal & jumlah (min 1) wajib diisi' }, { status: 400 })
    }
    if (quality && !['LAYAK_JUAL', 'PERLU_SORTIR'].includes(quality)) {
      return Response.json({ error: 'Kualitas tidak valid' }, { status: 400 })
    }

    const code = await generateCode('PRD', 'production')
    const item = await db.production.create({
      data: {
        code,
        date: new Date(date),
        qty: Number(qty),
        quality: quality ?? 'LAYAK_JUAL',
        note: note ?? null,
        userId: user.id,
      },
      include: { user: { select: { name: true, username: true } } },
    })

    await logActivity({
      userId: user.id,
      action: 'CREATE',
      entityType: 'PRODUCTION',
      entityId: item.id,
      description: `Tambah produksi ${code} (${qty} butir)`,
      metadata: { qty, quality, date },
    })

    return Response.json({ item }, { status: 201 })
  } catch (e) {
    return errorResponse(e)
  }
}
