import '@/lib/loadEnv'
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import dbConnect from '@/middleware/dbConnect'
import User from '@/models/User'
import { authSecret } from '@/lib/authSecret'
import { sendEmail } from '@/services/emailService'
import { getWelcomeBackLoginHtml } from '@/services/emailTemplates'

const FALLBACK_ADMIN_EMAIL    = process.env.DEFAULT_ADMIN_EMAIL    ?? 'Dunetrip84@gmail.com'
const FALLBACK_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD ?? 'Admin@DuneTrip2025'

const DEV_BOOT_ID =
  process.env.NODE_ENV === 'development'
    ? (
        (globalThis as typeof globalThis & { __DT_DEV_BOOT_ID?: string }).__DT_DEV_BOOT_ID ??
        ((globalThis as typeof globalThis & { __DT_DEV_BOOT_ID?: string }).__DT_DEV_BOOT_ID = `${Date.now()}`)
      )
    : undefined

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email:    { label: 'Email',    type: 'email'    },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        let dbOk = true
        try {
          await dbConnect()
        } catch {
          dbOk = false
        }

        let user = dbOk
          ? await User.findOne({ email: credentials.email.toLowerCase() }).select('+password')
          : null

        // Fallback dev/admin seed user
        if (!user && credentials.email.toLowerCase() === FALLBACK_ADMIN_EMAIL.toLowerCase()) {
          if (dbOk) {
            user = await User.create({
              name:     'Admin',
              email:    FALLBACK_ADMIN_EMAIL.toLowerCase(),
              password: FALLBACK_ADMIN_PASSWORD,
              role:     'admin',
              isActive: true,
            })
          } else if (credentials.password === FALLBACK_ADMIN_PASSWORD) {
            // Allow offline fallback when DB is down
            return {
              id:    'fallback-admin',
              email: FALLBACK_ADMIN_EMAIL.toLowerCase(),
              name:  'Admin',
              role:  'admin',
            }
          }
        }

        if (!user || !user.isActive) return null

        const ok = await user.comparePassword(credentials.password)
        if (!ok) return null

        return {
          id:    user._id.toString(),
          email: user.email,
          name:  user.name,
          role:  user.role,
          phone: user.phone,
          image: user.avatar,
        }
      },
    }),
  ],

  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 },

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
        token.phone = (user as typeof user & { phone?: string }).phone
        token.email = (user as typeof user & { email?: string }).email
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as typeof session.user & { id: string; role: string; phone?: string }).id    = token.id as string
        ;(session.user as typeof session.user & { id: string; role: string; phone?: string }).role  = token.role as string
        ;(session.user as typeof session.user & { id: string; role: string; phone?: string }).phone = token.phone as string | undefined
        ;(session.user as typeof session.user & { email?: string }).email = token.email as string | undefined
      }
      return session
    },
  },

  events: {
    async signIn({ user }) {
      const recipient = user.email?.toLowerCase?.()
      if (!recipient) return

      try {
        const loginTime = new Date().toLocaleString('en-AE', {
          timeZone: 'Asia/Dubai',
          dateStyle: 'full',
          timeStyle: 'short',
        })

        const html = getWelcomeBackLoginHtml({
          customerName: user.name || 'Guest',
          loginTime,
          supportEmail: 'concierge@dunetrip.ae',
          accountUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'https://dunetrip.ae'}/dashboard`,
        })

        await sendEmail({
          to: recipient,
          subject: 'Welcome back to DuneTrip',
          html,
        })
      } catch (err) {
        // Auth must remain successful even if email delivery fails.
        console.error('[Auth/LoginEmail] Failed to send welcome-back email:', err)
      }
    },
  },

  secret: authSecret,
  debug:  process.env.NODE_ENV === 'development',
  pages: {
    signIn:  '/login',
    signOut: '/',
    error: '/login',
  },
  useSecureCookies: false,
  cookies: {
    sessionToken: {
      name: `__DT-web-session`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: false,
      },
    },
    callbackUrl: {
      name: `__DT-web-callback`,
      options: {
        path: '/',
        secure: false,
      },
    },
    csrfToken: {
      name: `__DT-web-csrf`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: false,
      },
    },
  },
}
