import { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import Vehicle from '@/models/Vehicle'
import {
  successResponse, handleApiError,
  NotFoundError,
} from '@/middleware/errorHandler'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await getAdminSession(req)
    const body    = await req.json()
    await dbConnect()
    const vehicle = await Vehicle.findByIdAndUpdate(params.id, { $set: body }, { new: true, runValidators: true })
      .populate('rideTypeId', 'name slug')
    if (!vehicle) throw new NotFoundError('Vehicle')
    return successResponse(vehicle, 'Vehicle updated')
  } catch (e) {
    return handleApiError(e)
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await getAdminSession(req)
    await dbConnect()
    const vehicle = await Vehicle.findByIdAndDelete(params.id)
    if (!vehicle) throw new NotFoundError('Vehicle')
    return successResponse(null, 'Vehicle deleted')
  } catch (e) {
    return handleApiError(e)
  }
}
