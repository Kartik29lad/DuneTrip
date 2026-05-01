// For absolute isolation, we check for a unique env var first, fallback to NEXTAUTH_SECRET
const baseSecret = process.env.ADMIN_NEXTAUTH_SECRET || process.env.NEXTAUTH_SECRET

if (!baseSecret) {
  throw new Error('ADMIN_NEXTAUTH_SECRET or NEXTAUTH_SECRET is not defined')
}

export const authSecret = baseSecret
