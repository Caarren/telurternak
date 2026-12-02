import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse, logActivity } from '@/lib/auth-helpers'
import { OUTGOING_TYPES } from '@/lib/format'

// PUT /api/outgoings/[id]
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getUserOrThrow()
    const { id } = await params
    const body = await req.json()
    const { date, qty, type, recipient, note } = body

    const existing = await db.outgoing.findUnique({ where: { id } })
    if (!existing) return Response.json({ error: 'Data tidak ditemukan' }, { status: 404 })

    if (qty !== undefined && qty < 1) {
      return Response.json({ error: 'Jumlah minimal 1' }, { status: 400 })
    }
    if (type) {
      const validTypes = OUTGOING_TYPES.map((t) => t.value)
      if (!validTypes.includes(type)) {
        return Response.json({ error: 'Tipe tidak valid' }, { status: 400 })
      }
    }

    const item = await db.outgoing.update({
      where: { id },
      data: {
        ...(date && { date: new Date(date) }),
        ...(qty !== undefined && { qty: Number(qty) }),
        ...(type && { type }),
        ...(recipient !== undefined && { recipient: recipient || null }),
        ...(note !== undefined && { note: note || null }),
      },
      include: { user: { select: { name: true, username: true } } },
    })

    await logActivity({
      userId: user.id,
      action: 'UPDATE',
      entityType: 'OUTGOING',
      entityId: item.id,
      description: `Update telur keluar ${item.code}`,
      metadata: { before: existing, after: body },
    })

    return Response.json({ item })
  } catch (e) {
    return errorResponse(e)
  }
}

// DELETE /api/outgoings/[id]
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getUserOrThrow()
    const { id } = await params

    const existing = await db.outgoing.findUnique({ where: { id } })
    if (!existing) return Response.json({ error: 'Data tidak ditemukan' }, { status: 404 })

    await db.outgoing.delete({ where: { id } })

    await logActivity({
      userId: user.id,
      action: 'DELETE',
      entityType: 'OUTGOING',
      entityId: id,
      description: `Hapus telur keluar ${existing.code}`,
      metadata: { deleted: existing },
    })

    return Response.json({ ok: true })
  } catch (e) {
    return errorResponse(e)
  }
}
