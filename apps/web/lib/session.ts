import type { DefaultSession, Session } from 'next-auth'
import { getServerSession } from 'next-auth'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { authOptions } from '@/lib/auth'
import { authSecret } from '@/lib/authSecret'
import { ForbiddenError, UnauthorizedError } from '@/middleware/errorHandler'

export type AppUser = DefaultSession['user'] & {
  id: string
  role: string
  phone?: string
}

export type AppSession = Session & {
  user: AppUser
}

export async function getSession(): Promise<AppSession | null> {
  return await getServerSession(authOptions) as AppSession | null
}

export async function getRequiredSession(): Promise<AppSession> {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    throw new UnauthorizedError()
  }

  return session as AppSession
}

export async function getAdminSession(req?: NextRequest): Promise<AppSession> {
  try {
    const session = await getRequiredSession()
    if (session.user.role === 'admin') {
      return session
    }
  } catch {
    // Fall through to admin-token check below
  }

  if (req) {
    const token = await getToken({ req, secret: authSecret, cookieName: '__DT-admin-session' })
    if (token && (token as typeof token & { role?: string }).role === 'admin') {
      return {
        user: {
          id: token.id as string,
          role: (token as typeof token & { role: string }).role,
          email: (token as typeof token & { email?: string }).email,
          name: (token as typeof token & { name?: string }).name,
          phone: (token as typeof token & { phone?: string }).phone,
        },
      } as AppSession
    }
  }

  throw new ForbiddenError()
}
