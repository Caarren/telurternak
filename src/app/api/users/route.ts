import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse, logActivity } from '@/lib/auth-helpers'
import bcrypt from 'bcryptjs'

// GET /api/users — list (semua user sudah admin)
export async function GET() {
  try {
    await getUserOrThrow()
    const users = await db.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        role: true,
        active: true,
        lastLoginAt: true,
        createdAt: true,
      },
    })
    return Response.json({ users })
  } catch (e) {
    return errorResponse(e)
  }
}

// POST /api/users — tambah admin baru
export async function POST(req: NextRequest) {
  try {
    const user = await getUserOrThrow()
    const body = await req.json()
    const { username, name, email, password } = body

    if (!username || !name || !password) {
      return Response.json({ error: 'Username, nama, dan password wajib diisi' }, { status: 400 })
    }
    if (password.length < 6) {
      return Response.json({ error: 'Password minimal 6 karakter' }, { status: 400 })
    }

    const exists = await db.user.findUnique({ where: { username } })
    if (exists) {
      return Response.json({ error: 'Username sudah digunakan' }, { status: 400 })
    }

    const hashed = await bcrypt.hash(password, 10)
    const newUser = await db.user.create({
      data: {
        username,
        name,
        email: email || null,
        password: hashed,
        role: 'ADMIN', // selalu ADMIN
        active: true,
      },
      select: {
        id: true, username: true, name: true, email: true, role: true, active: true, lastLoginAt: true, createdAt: true,
      },
    })

    await logActivity({
      userId: user.id,
      action: 'CREATE',
      entityType: 'USER',
      entityId: newUser.id,
      description: `Tambah admin baru ${username}`,
      metadata: { username, name },
    })

    return Response.json({ user: newUser }, { status: 201 })
  } catch (e) {
    return errorResponse(e)
  }
}
