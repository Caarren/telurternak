import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getUserOrThrow, errorResponse } from '@/lib/auth-helpers'

// GET /api/logs — activity log dengan filter
export async function GET(req: NextRequest) {
  try {
    await getUserOrThrow()
    const url = new URL(req.url)
    const search = url.searchParams.get('search') ?? ''
    const action = url.searchParams.get('action')
    const entityType = url.searchParams.get('entityType')
    const startDate = url.searchParams.get('startDate')
    const endDate = url.searchParams.get('endDate')
    const limit = parseInt(url.searchParams.get('limit') ?? '100', 10)

    const where: any = {}
    if (search) {
      where.OR = [
        { description: { contains: search } },
        { user: { name: { contains: search } } },
        { user: { username: { contains: search } } },
      ]
    }
    if (action && action !== 'ALL') where.action = action
    if (entityType && entityType !== 'ALL') where.entityType = entityType
    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) where.createdAt.gte = new Date(startDate)
      if (endDate) where.createdAt.lte = new Date(endDate)
    }

    const logs = await db.activityLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        user: { select: { name: true, username: true, role: true } },
      },
    })
    return Response.json({ logs })
  } catch (e) {
    return errorResponse(e)
  }
}
