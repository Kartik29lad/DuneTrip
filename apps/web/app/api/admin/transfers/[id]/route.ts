import { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import TransferBooking from '@/models/TransferBooking'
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
    const booking = await TransferBooking.findById(params.id)
      .populate('userId',    'name email phone')
      .populate('rideTypeId','name icon passengerCapacity luggageCapacity')
      .populate('driverId',  'name phone avatar rating vehicleId')
      .populate('vehicleId', 'make model year color plateNumber')
      .lean()

    if (!booking) throw new NotFoundError('Booking')
    return successResponse(booking)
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

    const body    = await req.json()
    await dbConnect()

    const booking = await TransferBooking.findById(params.id)
    if (!booking) throw new NotFoundError('Booking')

    if ('status' in body) {
      booking.status = body.status
    }

    if ('driverId' in body) {
      booking.driverId = body.driverId || undefined
    }

    if ('vehicleId' in body) {
      booking.vehicleId = body.vehicleId || undefined
    }

    await booking.save()

    const populated = await TransferBooking.findById(booking._id)
      .populate('userId',    'name email')
      .populate('rideTypeId','name')
      .populate('driverId',  'name phone')
      .lean()

    return successResponse(populated, 'Transfer updated')
  } catch (e) {
    return handleApiError(e)
  }
}
