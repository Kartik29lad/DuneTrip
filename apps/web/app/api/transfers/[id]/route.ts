import { NextRequest } from 'next/server'
import { getRequiredSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import TransferBooking from '@/models/TransferBooking'
import {
  successResponse, handleApiError,
  NotFoundError, ForbiddenError, AppError,
} from '@/middleware/errorHandler'

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getRequiredSession()

    await dbConnect()
    const booking = await TransferBooking.findById(params.id)
      .populate('rideTypeId', 'name icon passengerCapacity luggageCapacity features')
      .populate('driverId',   'name phone avatar rating')
      .populate('vehicleId',  'make model year color plateNumber')
      .lean()

    if (!booking) throw new NotFoundError('Booking')

    const userId = session.user.id
    const role   = session.user.role
    if (!booking.userId || booking.userId.toString() !== userId && role !== 'admin') {
      throw new ForbiddenError()
    }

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
    const session = await getRequiredSession()

    await dbConnect()
    const booking = await TransferBooking.findById(params.id)
    if (!booking) throw new NotFoundError('Booking')

    const userId = session.user.id
    if (!booking.userId || booking.userId.toString() !== userId) throw new ForbiddenError()

    if (booking.status !== 'scheduled') {
      throw new AppError(400, 'Only scheduled bookings can be cancelled', 'INVALID_STATUS')
    }

    // Must cancel at least 1 hour before pickup
    const msUntilPickup = new Date(booking.pickupTime).getTime() - Date.now()
    if (msUntilPickup < 3600 * 1000) {
      throw new AppError(400, 'Cannot cancel within 1 hour of pickup', 'TOO_LATE_TO_CANCEL')
    }

    booking.status = 'cancelled'
    await booking.save()

    return successResponse({ _id: booking._id, status: booking.status }, 'Booking cancelled')
  } catch (e) {
    return handleApiError(e)
  }
}
