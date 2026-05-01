import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import TransferBooking from '../../../../../web/models/TransferBooking'
import '../../../../../web/models/User'
import '../../../../../web/models/RideType'
import Driver from '../../../../../web/models/Driver'
import '../../../../../web/models/Vehicle'
import { successResponse, handleApiError, NotFoundError } from '../../../../../web/middleware/errorHandler'

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    const booking = await TransferBooking.findById(params.id)
      .populate('userId', 'name email phone')
      .populate('rideTypeId', 'name slug passengerCapacity luggageCapacity pricingRule')
      .populate('driverId', 'name email phone licenseNumber vehicleId')
      .populate('vehicleId', 'make model year color plateNumber')
      .lean()
    if (!booking) throw new NotFoundError('Transfer')

    if ((booking as any).driverId && typeof (booking as any).driverId === 'string') {
      const driver = await Driver.findById((booking as any).driverId).select('name email phone licenseNumber vehicleId').lean()
      ;(booking as any).driverId = driver ?? null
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
    const body = await req.json()
    await dbConnect()
    const booking = await TransferBooking.findById(params.id)
    if (!booking) throw new NotFoundError('Transfer')
    const originalStatus = String(booking.status ?? '')
    const originalDriverId = booking.driverId ? String(booking.driverId) : ''

    // Phase 2 integrity: when assigning a driver, keep transfer status + vehicle in sync.
    const driverIdInBody = Object.prototype.hasOwnProperty.call(body, 'driverId')
    const vehicleIdInBody = Object.prototype.hasOwnProperty.call(body, 'vehicleId')
    const statusInBody = Object.prototype.hasOwnProperty.call(body, 'status')

    if (driverIdInBody) {
      const nextDriverId = body.driverId ? String(body.driverId) : ''

      if (nextDriverId) {
        booking.set({ ...body, driverId: nextDriverId })

        // Auto-fill vehicle from driver profile if transfer has none and caller didn't set one.
        const shouldAutofillVehicle =
          !vehicleIdInBody && (!booking.vehicleId || String(booking.vehicleId) === '')
        if (shouldAutofillVehicle) {
          const driver = await Driver.findById(nextDriverId).select('vehicleId').lean()
          if (driver?.vehicleId) {
            booking.vehicleId = driver.vehicleId as any
          }
        }

        // If admin assigns a driver and didn't explicitly set status, move to driver_assigned.
        if (!statusInBody && booking.status === 'scheduled') {
          booking.status = 'driver_assigned'
        }
      } else {
        // Unassign driver; if caller didn't specify vehicle, clear it too to avoid stale linkage.
        booking.set({ ...body, driverId: undefined })
        if (!vehicleIdInBody) booking.vehicleId = undefined
        if (!statusInBody && booking.status === 'driver_assigned') {
          booking.status = 'scheduled'
        }
      }
    } else {
      booking.set(body)
    }
    await booking.save()

    const completedNow =
      originalStatus !== 'completed' &&
      String(booking.status ?? '') === 'completed' &&
      (booking.driverId ? String(booking.driverId) : originalDriverId)

    if (completedNow) {
      const completedDriverId = booking.driverId ? String(booking.driverId) : originalDriverId
      if (completedDriverId) {
        await Driver.findByIdAndUpdate(completedDriverId, {
          $inc: { totalTrips: 1 },
        })
      }
    }

    const populated = await TransferBooking.findById(booking._id)
      .populate('userId', 'name email phone')
      .populate('rideTypeId', 'name slug passengerCapacity luggageCapacity pricingRule')
      .populate('driverId', 'name email phone licenseNumber vehicleId')
      .populate('vehicleId', 'make model year color plateNumber')
      .lean()

    if (populated && (populated as any).driverId && typeof (populated as any).driverId === 'string') {
      const driver = await Driver.findById((populated as any).driverId).select('name email phone licenseNumber vehicleId').lean()
      ;(populated as any).driverId = driver ?? null
    }

    return successResponse(populated, 'Transfer updated')
  } catch (e) {
    return handleApiError(e)
  }
}
