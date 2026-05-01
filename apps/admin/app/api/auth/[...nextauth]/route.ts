import '@/lib/loadEnv'
/**
 * Admin NextAuth route.
 * Uses the same CredentialsProvider as the web app — only admin-role users
 * are allowed through (enforced in the admin layout's useSession check).
 *
 * NEXT_PUBLIC_WEB_URL must point to the running web app (default: http://localhost:3000)
 * so that MongoDB is only opened once (in the web process).
 */
import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { authSecret } from '@/lib/authSecret'

const WEB_URL = process.env.NEXT_PUBLIC_WEB_URL ?? 'http://localhost:3000'
const DEV_BOOT_ID =
  process.env.NODE_ENV === 'development'
    ? (
        (globalThis as typeof globalThis & { __DT_ADMIN_DEV_BOOT_ID?: string }).__DT_ADMIN_DEV_BOOT_ID ??
        ((globalThis as typeof globalThis & { __DT_ADMIN_DEV_BOOT_ID?: string }).__DT_ADMIN_DEV_BOOT_ID = `${Date.now()}`)
      )
    : undefined

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email:    { label: 'Email',    type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        // Delegate auth to the web app's register/login logic via internal API
        try {
          const res = await fetch(`${WEB_URL}/api/auth/verify`, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({
              email:    credentials.email,
              password: credentials.password,
              adminOnly: true,
            }),
          })

          if (!res.ok) return null
          const data = await res.json()
          if (!data.success || !data.data) return null

          const user = data.data
          // Only allow admin users into the admin panel
          if (user.role !== 'admin') return null

          return {
            id:    user._id,
            email: user.email,
            name:  user.name,
            role:  user.role,
          }
        } catch {
          return null
        }
      },
    }),
  ],

  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 }, // 8 hours

  callbacks: {
    async jwt({ token, user }) {
      if (process.env.NODE_ENV === 'development') {
        const current = (token as typeof token & { devBootId?: string }).devBootId
        if (current && DEV_BOOT_ID && current !== DEV_BOOT_ID) {
          return null as unknown as typeof token
        }
        (token as typeof token & { devBootId?: string }).devBootId = DEV_BOOT_ID
      }

      if (user) {
        token.id    = user.id
        token.role  = (user as typeof user & { role: string }).role
        token.email = (user as typeof user & { email?: string }).email
        token.name  = (user as typeof user & { name?: string }).name
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as typeof session.user & { id: string; role: string }).id   = token.id as string
        ;(session.user as typeof session.user & { id: string; role: string }).role = token.role as string
        ;(session.user as typeof session.user & { email?: string }).email = token.email as string | undefined
        ;(session.user as typeof session.user & { name?: string }).name = token.name as string | undefined
      }
      return session
    },
  },

  pages: {
    signIn:  '/login',
    signOut: '/login',
  },

  useSecureCookies: false, // For localhost dev consistency
  cookies: {
    sessionToken: {
      name: `__DT-admin-session`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: false, // Force false for local dev to avoid issues
      },
    },
    callbackUrl: {
      name: `__DT-admin-callback`,
      options: {
        path: '/',
        secure: false,
      },
    },
    csrfToken: {
      name: `__DT-admin-csrf`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: false,
      },
    },
  },

  secret: authSecret,
})

export { handler as GET, handler as POST }
