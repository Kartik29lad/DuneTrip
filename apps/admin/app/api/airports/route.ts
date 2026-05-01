import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Airport from '@web/models/Airport'
import { paginatedResponse, handleApiError, successResponse } from '@web/middleware/errorHandler'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10))
    const limit = Math.min(100, Number.parseInt(searchParams.get('limit') ?? '50', 10))
    const search = searchParams.get('search')?.trim()
    const skip = (page - 1) * limit

    await dbConnect()

    const query: Record<string, unknown> = {}
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { code: new RegExp(search, 'i') },
        { city: new RegExp(search, 'i') },
        { country: new RegExp(search, 'i') },
      ]
    }

    const [airports, total] = await Promise.all([
      Airport.find(query).sort({ name: 1 }).skip(skip).limit(limit).lean(),
      Airport.countDocuments(query),
    ])

    return paginatedResponse(airports, total, page, limit, 'Airports loaded')
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    await dbConnect()
    const created = await Airport.create(body)
    return successResponse(created, 'Airport created', 201)
  } catch (error) {
    return handleApiError(error)
  }
}
