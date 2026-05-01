import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'
import { authSecret } from '@/lib/authSecret'

export default withAuth(
  function middleware(req) {
    const token    = req.nextauth.token
    const pathname = req.nextUrl.pathname
    const origin = req.headers.get('origin')
    const adminOrigin = process.env.NEXT_PUBLIC_ADMIN_URL ?? 'http://localhost:3001'
    const isAdminApiRequest = pathname.startsWith('/api/admin')
    const allowAdminCors = isAdminApiRequest || pathname === '/api/ride-types'

    const applyCors = (response: NextResponse) => {
      if (allowAdminCors && origin === adminOrigin) {
        response.headers.set('Access-Control-Allow-Origin', adminOrigin)
        response.headers.set('Access-Control-Allow-Credentials', 'true')
        response.headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
        response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        response.headers.set('Vary', 'Origin')
      }
      return response
    }

    if (req.method === 'OPTIONS' && allowAdminCors) {
      return applyCors(new NextResponse(null, { status: 204 }))
    }

    // Admin panel: require admin role
    if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
      if (!token || (token as { role?: string }).role !== 'admin') {
        const loginUrl = new URL('/login', req.url)
        loginUrl.searchParams.set('callbackUrl', pathname)
        loginUrl.searchParams.set('error', 'AccessDenied')
        return applyCors(NextResponse.redirect(loginUrl))
      }
    }

    return applyCors(NextResponse.next())
  },
  {
    secret: authSecret,
    cookies: {
      sessionToken: { name: '__DT-web-session' },
    },
    callbacks: {
      authorized({ token, req }) {
        const { pathname } = req.nextUrl
        // Public paths — always allow
        const PUBLIC = [
          '/', '/login', '/register', '/forgot-password',
          '/hotels', '/attractions', '/airports', '/trip-planner',
          '/api/auth', '/api/hotels', '/api/attractions', '/api/airports',
          '/api/ride-types', '/api/trip-planner', '/api/driver/jobs',
          '/_next', '/favicon', '/icons',
        ]
        if (PUBLIC.some(p => pathname.startsWith(p))) return true
        // Protected paths — require session
        return !!token
      },
    },
  }
)

export const config = {
  matcher: [
    '/((?!_next/static(?!/css)|_next/image|favicon.ico|icons|images).*)',
  ],
}
