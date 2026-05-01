import { NextResponse } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import '@/lib/loadEnv'

export async function GET() {
  const result = { api: 'ok', db: 'unknown', auth: 'unknown' as 'ok' | 'missing' | 'unknown' }

  // Check DB
  try {
    await dbConnect()
    result.db = 'ok'
  } catch {
    result.db = 'missing'
  }

  // Check auth secret presence
  result.auth = process.env.NEXTAUTH_SECRET ? 'ok' : 'missing'

  const healthy = result.api === 'ok' && result.db === 'ok'
  return NextResponse.json(result, { status: healthy ? 200 : 503 })
}
