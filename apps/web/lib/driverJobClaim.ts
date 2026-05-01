import crypto from 'node:crypto'
import { authSecret } from '@/lib/authSecret'

const TOKEN_VERSION = 'v1'

type DriverJobClaimPayload = {
  bookingId: string
  driverId: string
  exp: number
}

function toBase64Url(input: Buffer | string) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function fromBase64Url(input: string) {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/')
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4))
  return Buffer.from(`${normalized}${padding}`, 'base64').toString('utf8')
}

function sign(content: string) {
  return toBase64Url(crypto.createHmac('sha256', authSecret).update(content).digest())
}

export function createDriverJobClaimToken(payload: DriverJobClaimPayload) {
  const serializedPayload = toBase64Url(JSON.stringify({ ...payload, v: TOKEN_VERSION }))
  const signature = sign(serializedPayload)
  return `${serializedPayload}.${signature}`
}

export function verifyDriverJobClaimToken(token: string): DriverJobClaimPayload | null {
  const [encodedPayload, signature] = token.split('.')
  if (!encodedPayload || !signature) return null

  const expectedSig = sign(encodedPayload)
  if (expectedSig !== signature) return null

  try {
    const parsed = JSON.parse(fromBase64Url(encodedPayload)) as DriverJobClaimPayload & { v?: string }
    if (parsed.v !== TOKEN_VERSION) return null
    if (!parsed.bookingId || !parsed.driverId || typeof parsed.exp !== 'number') return null
    if (Date.now() > parsed.exp) return null
    return { bookingId: parsed.bookingId, driverId: parsed.driverId, exp: parsed.exp }
  } catch {
    return null
  }
}
