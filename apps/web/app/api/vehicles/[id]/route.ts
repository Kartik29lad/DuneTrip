import { NextRequest } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import Vehicle from '@/models/Vehicle'
import { successResponse, handleApiError, NotFoundError } from '@/middleware/errorHandler'

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    await dbConnect()

    const vehicle = await Vehicle.findById(id)
      .populate('rideTypeId', 'name slug pricingRule description features')
      .lean()

    if (!vehicle) {
      return handleApiError(new NotFoundError('Vehicle'))
    }

    const resp = successResponse(vehicle)
    resp.headers.set('Cache-Control', 'no-store, max-age=0')
    return resp
  } catch (e) {
    return handleApiError(e)
  }
}
