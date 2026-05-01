import { NextRequest } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import Attraction from '@/models/Attraction'
import { successResponse, handleApiError, NotFoundError } from '@/middleware/errorHandler'

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    await dbConnect()
    const attraction = await Attraction.findOne({ slug: params.slug, isActive: true }).lean()
    if (!attraction) throw new NotFoundError('Attraction')
    return successResponse(attraction)
  } catch (e) {
    return handleApiError(e)
  }
}
