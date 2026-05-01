import { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import TransferBooking from '@/models/TransferBooking'
import User from '@/models/User'
import Driver from '@/models/Driver'
import Hotel from '@/models/Hotel'
import Attraction from '@/models/Attraction'
import { successResponse, handleApiError } from '@/middleware/errorHandler'

export async function GET(req: NextRequest) {
  try {
    await getAdminSession(req)

    await dbConnect()

    const today      = new Date(); today.setHours(0, 0, 0, 0)
    const todayEnd   = new Date(); todayEnd.setHours(23, 59, 59, 999)
    const thisMonth  = new Date(); thisMonth.setDate(1); thisMonth.setHours(0, 0, 0, 0)

    const [
      totalTransfers,
      todayTransfers,
      pendingTransfers,
      revenueResult,
      totalUsers,
      newUsersThisMonth,
      totalDrivers,
      availableDrivers,
      totalHotels,
      totalAttractions,
    ] = await Promise.all([
      TransferBooking.countDocuments(),
      TransferBooking.countDocuments({ createdAt: { $gte: today, $lte: todayEnd } }),
      TransferBooking.countDocuments({ status: 'scheduled' }),
      TransferBooking.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$price' } } },
      ]),
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'user', createdAt: { $gte: thisMonth } }),
      Driver.countDocuments(),
      Driver.countDocuments({ isAvailable: true, isVerified: true }),
      Hotel.countDocuments({ isActive: true }),
      Attraction.countDocuments({ isActive: true }),
    ])

    return successResponse({
      transfers: {
        total:   totalTransfers,
        today:   todayTransfers,
        pending: pendingTransfers,
        revenue: revenueResult[0]?.total ?? 0,
      },
      users: {
        total: totalUsers,
        new:   newUsersThisMonth,
      },
      drivers: {
        total:     totalDrivers,
        available: availableDrivers,
      },
      hotels:      { total: totalHotels },
      attractions: { total: totalAttractions },
    })
  } catch (e) {
    return handleApiError(e)
  }
}
