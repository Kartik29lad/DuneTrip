import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'
import { authSecret } from '@/lib/authSecret'

export default withAuth(
  function middleware(req) {
    return NextResponse.next()
  },
  {
    secret: authSecret,
    cookies: {
      sessionToken: { name: '__DT-admin-session' },
    },
    callbacks: {
      authorized({ token, req }) {
        const { pathname } = req.nextUrl
        // Always allow the login page and NextAuth API routes
        if (pathname === '/login' || pathname.startsWith('/api/auth')) return true
        // Strictly require the admin role for everything else
        return (token as { role?: string })?.role === 'admin'
      },
    },
  }
)

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
