import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Driver from '../../../../../web/models/Driver'
import TransferBooking from '../../../../../web/models/TransferBooking'
import { successResponse, handleApiError, NotFoundError } from '../../../../../web/middleware/errorHandler'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const { id } = await params
    await dbConnect()
    const driver = await Driver.findById(id).populate('vehicleId').lean()
    if (!driver) throw new NotFoundError('Driver')

    const lastTrip = await TransferBooking.findOne({ driverId: driver._id }).sort({ pickupTime: -1 }).select('pickupTime').lean()

    return successResponse({ ...driver, lastTripTime: lastTrip?.pickupTime ?? null })
  } catch (e) {
    return handleApiError(e)
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const { id } = await params
    const body = await req.json()
    const payload =
      typeof body?.isAvailable === 'boolean'
        ? { ...body, status: body.isAvailable ? 'online' : 'offline' }
        : body
    await dbConnect()
    const driver = await Driver.findByIdAndUpdate(id, { $set: payload }, { new: true, runValidators: true })
      .populate('vehicleId', 'make model year plateNumber')
    if (!driver) throw new NotFoundError('Driver')
    const lastTrip = await TransferBooking.findOne({ driverId: driver._id }).sort({ pickupTime: -1 }).select('pickupTime').lean()
    return successResponse({ ...driver.toObject(), lastTripTime: lastTrip?.pickupTime ?? null }, 'Driver updated')
  } catch (e) {
    return handleApiError(e)
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const { id } = await params
    await dbConnect()
    const driver = await Driver.findByIdAndDelete(id)
    if (!driver) throw new NotFoundError('Driver')
    return successResponse(null, 'Driver deleted')
  } catch (e) {
    return handleApiError(e)
  }
}
