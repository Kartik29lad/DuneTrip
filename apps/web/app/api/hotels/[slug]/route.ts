import { NextRequest } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import Hotel from '@/models/Hotel'
import { successResponse, handleApiError, NotFoundError } from '@/middleware/errorHandler'

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    await dbConnect()
    const hotel = await Hotel.findOne({ slug: params.slug, isActive: true }).lean()
    if (!hotel) throw new NotFoundError('Hotel')
    return successResponse(hotel)
  } catch (e) {
    return handleApiError(e)
  }
}
