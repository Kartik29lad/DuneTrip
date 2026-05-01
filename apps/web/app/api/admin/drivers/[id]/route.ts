import { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import Driver from '@/models/Driver'
import {
  successResponse, handleApiError,
  NotFoundError,
} from '@/middleware/errorHandler'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await getAdminSession(req)
    await dbConnect()
    const driver = await Driver.findById(params.id).populate('vehicleId').lean()
    if (!driver) throw new NotFoundError('Driver')
    return successResponse(driver)
  } catch (e) {
    return handleApiError(e)
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await getAdminSession(req)
    const body = await req.json()
    await dbConnect()
    const driver = await Driver.findByIdAndUpdate(params.id, { $set: body }, { new: true, runValidators: true })
      .populate('vehicleId', 'make model year plateNumber')
    if (!driver) throw new NotFoundError('Driver')
    return successResponse(driver, 'Driver updated')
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
    const driver = await Driver.findByIdAndDelete(params.id)
    if (!driver) throw new NotFoundError('Driver')
    return successResponse(null, 'Driver deleted')
  } catch (e) {
    return handleApiError(e)
  }
}
