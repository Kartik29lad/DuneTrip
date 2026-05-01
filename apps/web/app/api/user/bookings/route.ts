import { NextRequest } from 'next/server'
import { getRequiredSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import TransferBooking from '@/models/TransferBooking'
import '@/models/RideType' // Register model for population
import '@/models/Driver'   // Register model for population
import {
  paginatedResponse, handleApiError,
} from '@/middleware/errorHandler'

export async function GET(req: NextRequest) {
  try {
    const session = await getRequiredSession()

    const { searchParams } = new URL(req.url)
    const page   = Math.max(1, parseInt(searchParams.get('page')  ?? '1'))
    const limit  = Math.min(50, parseInt(searchParams.get('limit') ?? '10'))
    const status = searchParams.get('status')
    const skip   = (page - 1) * limit

    await dbConnect()
    const mongoose = require('mongoose')

    const userId = session.user.id
    const userEmail = session.user.email?.toLowerCase?.()

    // Safe ID casting to prevent 500 error if ID is invalid hex
    const isMainIdValid = mongoose.Types.ObjectId.isValid(userId)
    
    const query: Record<string, unknown> = {
      $or: [
        ...(isMainIdValid ? [{ userId: new mongoose.Types.ObjectId(userId) }] : []),
        ...(userEmail ? [{ guestEmail: userEmail }] : [])
      ]
    }
    
    if (status && status !== 'all') {
      query.status = status
    }

    const [bookings, total, statusCounts] = await Promise.all([
      TransferBooking.find(query)
        .populate('rideTypeId', 'name slug icon')
        .populate('driverId',   'name phone avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      TransferBooking.countDocuments(query),
      // Get summary stats for the user across ALL statuses
      TransferBooking.aggregate([
        { 
          $match: {
            $or: [
              ...(isMainIdValid ? [{ userId: new mongoose.Types.ObjectId(userId) }] : []),
              ...(userEmail ? [{ guestEmail: userEmail }] : [])
            ]
          }
        },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ])
    ])

    const summary = statusCounts.reduce((acc, curr) => {
      acc[curr._id] = curr.count
      return acc
    }, {} as Record<string, number>)

    return paginatedResponse(bookings, total, page, limit, 'Success', { summary })
  } catch (e: any) {
    console.error('[API/UserBookings] CRASH:', e)
    return handleApiError(e)
  }
}
