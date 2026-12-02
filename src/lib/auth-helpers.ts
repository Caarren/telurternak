import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export { authOptions, requireUser, requireAdmin } from '@/lib/auth'

// Helper untuk API routes: dapatkan user atau kembalikan 401
export async function getUserOrThrow() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    const err = new Error('UNAUTHORIZED')
    ;(err as any).status = 401
    throw err
  }
  return session.user as any
}

// Helper untuk API routes: admin only
export async function getAdminOrThrow() {
  const user = await getUserOrThrow()
  if (user.role !== 'ADMIN') {
    const err = new Error('FORBIDDEN')
    ;(err as any).status = 403
    throw err
  }
  return user
}

// Standard error response
export function errorResponse(error: unknown) {
  const msg = error instanceof Error ? error.message : 'Internal server error'
  if (msg === 'UNAUTHORIZED') {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (msg === 'FORBIDDEN') {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }
  console.error('[API Error]', error)
  return Response.json({ error: msg }, { status: 500 })
}

// Catat aktivitas user
export async function logActivity(params: {
  userId?: string
  action: string
  entityType: string
  entityId?: string
  description: string
  metadata?: any
}) {
  try {
    const { db } = await import('@/lib/db')
    await db.activityLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        description: params.description,
        metadata: params.metadata ? JSON.stringify(params.metadata) : null,
      },
    })
  } catch (e) {
    console.error('[logActivity] failed:', e)
  }
}
