import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Driver from '../../../../../web/models/Driver'
import TransferBooking from '../../../../../web/models/TransferBooking'
import { successResponse, handleApiError } from '../../../../../web/middleware/errorHandler'

/**
 * Returns a "Live Tactical State" of the fleet for the Radar UI.
 * Since we don't have real GPS telemetry, we simulate stable X,Y coordinates
 * based on the ObjectID to give the radar a "positional" feel.
 */
export async function GET(req: NextRequest) {
  try {
    await dbConnect()

    // 1. Get Online/Busy Drivers
    // We only show drivers who are 'online' or 'busy' on the radar
    const drivers = await Driver.find({ 
      status: { $in: ['online', 'busy'] } 
    }).populate('vehicleId', 'plateNumber make model').lean()

    // 2. Get Upcoming Unassigned Bookings
    // Only 'scheduled' bookings without a driverId
    const now = new Date()
    const upcoming = await TransferBooking.find({
      status: 'scheduled',
      $or: [
        { driverId: { $exists: false } },
        { driverId: null },
      ],
      pickupTime: { $gte: now }
    }).sort({ pickupTime: 1 }).limit(10).lean()

    // Helper to generate a stable pseudo-random position (0 to 1) based on ID string
    const getPos = (id: string) => {
      let hash = 0
      for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash)
      const x = (Math.abs(hash % 1000) / 1000)
      const y = (Math.abs((hash >> 5) % 1000) / 1000)
      return { x, y }
    }

    const radarDrivers = drivers.map(d => ({
      _id: d._id,
      name: d.name,
      status: d.status,
      rating: d.rating,
      vehicle: d.vehicleId ? `${(d.vehicleId as any).make} ${(d.vehicleId as any).model}` : 'No Vehicle',
      plate: (d.vehicleId as any)?.plateNumber || 'N/A',
      ...getPos(String(d._id))
    }))

    const radarBookings = upcoming.map(b => ({
      _id: b._id,
      ref: b.bookingRef,
      pickup: b.pickupLocation.name,
      time: b.pickupTime,
      ...getPos(String(b._id))
    }))

    return successResponse({
      drivers: radarDrivers,
      bookings: radarBookings,
      timestamp: new Date().toISOString()
    })

  } catch (e) {
    return handleApiError(e)
  }
}
