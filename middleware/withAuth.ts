import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../apps/web/lib/auth'
import { UnauthorizedError, ForbiddenError, handleApiError } from './errorHandler'

type RouteHandler = (
  req:     NextRequest,
  context: { params: Record<string, string>; session: Awaited<ReturnType<typeof getServerSession>> }
) => Promise<Response>

export function withAuth(handler: RouteHandler) {
  return async (req: NextRequest, { params }: { params: Record<string, string> }) => {
    try {
      const session = await getServerSession(authOptions)
      if (!session?.user) throw new UnauthorizedError()
      return handler(req, { params, session })
    } catch (e) {
      return handleApiError(e)
    }
  }
}

export function withAdminAuth(handler: RouteHandler) {
  return async (req: NextRequest, { params }: { params: Record<string, string> }) => {
    try {
      const session = await getServerSession(authOptions)
      if (!session?.user) throw new UnauthorizedError()
      const role = (session.user as { role?: string }).role
      if (role !== 'admin') throw new ForbiddenError('Admin access required')
      return handler(req, { params, session })
    } catch (e) {
      return handleApiError(e)
    }
  }
}

export function withOptionalAuth(handler: RouteHandler) {
  return async (req: NextRequest, { params }: { params: Record<string, string> }) => {
    try {
      const session = await getServerSession(authOptions)
      return handler(req, { params, session })
    } catch (e) {
      return handleApiError(e)
    }
  }
}
