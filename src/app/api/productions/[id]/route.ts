import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse, logActivity } from '@/lib/auth-helpers'

// PUT /api/productions/[id] — update
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getUserOrThrow()
    const { id } = await params
    const body = await req.json()
    const { date, qty, quality, note } = body

    const existing = await db.production.findUnique({ where: { id } })
    if (!existing) return Response.json({ error: 'Data tidak ditemukan' }, { status: 404 })

    if (qty !== undefined && (qty < 1)) {
      return Response.json({ error: 'Jumlah minimal 1' }, { status: 400 })
    }
    if (quality && !['LAYAK_JUAL', 'PERLU_SORTIR'].includes(quality)) {
      return Response.json({ error: 'Kualitas tidak valid' }, { status: 400 })
    }

    const item = await db.production.update({
      where: { id },
      data: {
        ...(date && { date: new Date(date) }),
        ...(qty !== undefined && { qty: Number(qty) }),
        ...(quality && { quality }),
        ...(note !== undefined && { note: note || null }),
      },
      include: { user: { select: { name: true, username: true } } },
    })

    await logActivity({
      userId: user.id,
      action: 'UPDATE',
      entityType: 'PRODUCTION',
      entityId: item.id,
      description: `Update produksi ${item.code}`,
      metadata: { before: existing, after: body },
    })

    return Response.json({ item })
  } catch (e) {
    return errorResponse(e)
  }
}

// DELETE /api/productions/[id]
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getUserOrThrow()
    const { id } = await params

    const existing = await db.production.findUnique({ where: { id } })
    if (!existing) return Response.json({ error: 'Data tidak ditemukan' }, { status: 404 })

    await db.production.delete({ where: { id } })

    await logActivity({
      userId: user.id,
      action: 'DELETE',
      entityType: 'PRODUCTION',
      entityId: id,
      description: `Hapus produksi ${existing.code}`,
      metadata: { deleted: existing },
    })

    return Response.json({ ok: true })
  } catch (e) {
    return errorResponse(e)
  }
}
