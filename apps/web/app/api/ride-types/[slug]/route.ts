import { NextRequest } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import RideType from '@/models/RideType'
import { successResponse, handleApiError, NotFoundError } from '@/middleware/errorHandler'

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    await dbConnect()
    const rideType = await RideType.findOne({ slug: params.slug.toLowerCase() }).lean()
    
    if (!rideType) {
      throw new NotFoundError('Vehicle Category')
    }
    
    return successResponse(rideType)
  } catch (e) {
    return handleApiError(e)
  }
}
