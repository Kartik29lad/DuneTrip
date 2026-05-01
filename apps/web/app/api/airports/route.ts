import { NextRequest } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import Airport from '@/models/Airport'
import { successResponse, handleApiError } from '@/middleware/errorHandler'

export async function GET(_req: NextRequest) {
  try {
    await dbConnect()
    const airports = await Airport.find({ isActive: true }).sort({ code: 1 }).lean()
    const resp = successResponse(airports)
    resp.headers.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=1200')
    return resp
  } catch (e) {
    return handleApiError(e)
  }
}
