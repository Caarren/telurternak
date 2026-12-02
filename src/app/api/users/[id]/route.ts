import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse, logActivity } from '@/lib/auth-helpers'
import bcrypt from 'bcryptjs'

// PUT /api/users/[id] — update user
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const currentUser = await getUserOrThrow()
    const { id } = await params
    const body = await req.json()
    const { name, email, active, password } = body

    const existing = await db.user.findUnique({ where: { id } })
    if (!existing) return Response.json({ error: 'User tidak ditemukan' }, { status: 404 })

    const data: any = {}
    if (name !== undefined) data.name = name
    if (email !== undefined) data.email = email || null
    if (active !== undefined) data.active = active
    // role tidak bisa diubah — semua user adalah ADMIN
    if (password) {
      if (password.length < 6) {
        return Response.json({ error: 'Password minimal 6 karakter' }, { status: 400 })
      }
      data.password = await bcrypt.hash(password, 10)
    }

    const user = await db.user.update({
      where: { id },
      data,
      select: {
        id: true, username: true, name: true, email: true, role: true, active: true, lastLoginAt: true, createdAt: true,
      },
    })

    await logActivity({
      userId: currentUser.id,
      action: 'UPDATE',
      entityType: 'USER',
      entityId: id,
      description: `Update user ${existing.username}`,
      metadata: { before: { name: existing.name, active: existing.active }, after: body },
    })

    return Response.json({ user })
  } catch (e) {
    return errorResponse(e)
  }
}

// DELETE /api/users/[id] — nonaktifkan (soft delete)
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const currentUser = await getUserOrThrow()
    const { id } = await params

    const existing = await db.user.findUnique({ where: { id } })
    if (!existing) return Response.json({ error: 'User tidak ditemukan' }, { status: 404 })

    if (existing.id === currentUser.id) {
      return Response.json({ error: 'Tidak bisa menonaktifkan akun sendiri' }, { status: 400 })
    }

    await db.user.update({
      where: { id },
      data: { active: false },
    })

    await logActivity({
      userId: currentUser.id,
      action: 'DELETE',
      entityType: 'USER',
      entityId: id,
      description: `Nonaktifkan admin ${existing.username}`,
    })

    return Response.json({ ok: true })
  } catch (e) {
    return errorResponse(e)
  }
}
