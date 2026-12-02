import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse, logActivity } from '@/lib/auth-helpers'

// PUT /api/stock/adjustments/[id] — update penyesuaian stok
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getUserOrThrow()
    const { id } = await params
    const body = await req.json()
    const { date, qty, reason, note } = body

    const existing = await db.stockAdjustment.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Data penyesuaian tidak ditemukan' }, { status: 404 })
    }

    // Validasi
    if (qty !== undefined && qty === 0) {
      return Response.json({ error: 'Jumlah tidak boleh 0' }, { status: 400 })
    }
    if (reason) {
      const validReasons = ['OPENING_BALANCE', 'OPNAME', 'CORRECTION', 'WRITE_OFF']
      if (!validReasons.includes(reason)) {
        return Response.json({ error: 'Alasan tidak valid' }, { status: 400 })
      }
    }

    const item = await db.stockAdjustment.update({
      where: { id },
      data: {
        ...(date && { date: new Date(date) }),
        ...(qty !== undefined && { qty: Number(qty) }),
        ...(reason && { reason }),
        ...(note !== undefined && { note: note || null }),
      },
      include: { user: { select: { name: true, username: true } } },
    })

    await logActivity({
      userId: user.id,
      action: 'UPDATE',
      entityType: 'STOCK_ADJUSTMENT',
      entityId: item.id,
      description: `Update penyesuaian stok ${item.code}`,
      metadata: { before: existing, after: body },
    })

    return Response.json({ item })
  } catch (e) {
    return errorResponse(e)
  }
}

// DELETE /api/stock/adjustments/[id]
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getUserOrThrow()
    const { id } = await params

    const existing = await db.stockAdjustment.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Data penyesuaian tidak ditemukan' }, { status: 404 })
    }

    await db.stockAdjustment.delete({ where: { id } })

    await logActivity({
      userId: user.id,
      action: 'DELETE',
      entityType: 'STOCK_ADJUSTMENT',
      entityId: id,
      description: `Hapus penyesuaian stok ${existing.code}`,
      metadata: { deleted: existing },
    })

    return Response.json({ ok: true })
  } catch (e) {
    return errorResponse(e)
  }
}
