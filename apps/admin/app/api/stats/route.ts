import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import TransferBooking from '../../../../web/models/TransferBooking'
import User from '../../../../web/models/User'
import Driver from '../../../../web/models/Driver'
import Vehicle from '../../../../web/models/Vehicle'
import Hotel from '../../../../web/models/Hotel'
import Attraction from '../../../../web/models/Attraction'
import { successResponse, handleApiError } from '../../../../web/middleware/errorHandler'
import { ACTIVE_TRANSFER_STATUSES } from '@/lib/fleetRules'

export async function GET(_req: NextRequest) {
  try {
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
      vehicleAssignedDrivers,
      onJobDrivers,
      totalHotels,
      totalAttractions,
      transferSpark,
      userSpark,
      fleetStats,
      topLocations,
      revenueSplit,
    ] = await Promise.all([
      TransferBooking.countDocuments(),
      TransferBooking.countDocuments({ createdAt: { $gte: today, $lte: todayEnd } }),
      TransferBooking.countDocuments({
        status: 'scheduled',
        $or: [
          { driverId: { $exists: false } },
          { driverId: null },
        ],
      }),
      TransferBooking.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$price' } } },
      ]),
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'user', createdAt: { $gte: thisMonth } }),
      Driver.countDocuments(),
      Driver.countDocuments({ isAvailable: true, isVerified: true }),
      Driver.countDocuments({ vehicleId: { $exists: true, $ne: null } }),
      TransferBooking.aggregate([
        { $match: { status: { $in: ACTIVE_TRANSFER_STATUSES }, driverId: { $exists: true, $ne: null } } },
        { $group: { _id: '$driverId' } },
        { $count: 'count' },
      ]),
      Hotel.countDocuments({ isActive: true }),
      Attraction.countDocuments({ isActive: true }),
      // Last 7 days sparklines
      TransferBooking.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 3600 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      User.aggregate([
        { $match: { role: 'user', createdAt: { $gte: new Date(Date.now() - 7 * 24 * 3600 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      // Fleet status distribution
      Vehicle.aggregate([
        { $group: { _id: '$maintenanceStatus', count: { $sum: 1 } } }
      ]),
      // Top destinations
      TransferBooking.aggregate([
        { $group: { _id: '$destination.name', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ]),
      // Revenue by transfer category
      TransferBooking.aggregate([
        { $match: { status: 'completed' } },
        {
          $group: {
            _id: {
              $cond: [
                { $regexMatch: { input: '$transferType', regex: /airport/i } },
                'Airport',
                'City'
              ]
            },
            revenue: { $sum: '$price' }
          }
        }
      ]),
    ])

    // Convert fleet array to map
    const fleetMap = fleetStats.reduce((acc: any, curr: any) => {
      acc[curr._id] = curr.count; return acc
    }, { ready: 0, service_due: 0, in_service: 0 })

    // Fill missing days with 0
    const fillSpark = (data: { _id: string; count: number }[]) => {
      const map = new Map(data.map(d => [d._id, d.count]))
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(Date.now() - (6 - i) * 24 * 3600 * 1000).toISOString().split('T')[0]
        return map.get(d) ?? 0
      })
    }

    return successResponse({
      transfers: {
        total:   totalTransfers,
        today:   todayTransfers,
        pending: pendingTransfers,
        revenue: revenueResult[0]?.total ?? 0,
        spark:   fillSpark(transferSpark),
        split:   revenueSplit.reduce((acc: any, curr: any) => { acc[curr._id] = curr.revenue; return acc }, { Airport: 0, City: 0 })
      },
      users: {
        total: totalUsers,
        new:   newUsersThisMonth,
        spark: fillSpark(userSpark),
      },
      drivers: {
        total:     totalDrivers,
        available: availableDrivers,
        vehicleAssigned: vehicleAssignedDrivers,
        onJob: onJobDrivers[0]?.count ?? 0,
        noVehicle: Math.max(totalDrivers - vehicleAssignedDrivers, 0),
      },
      fleet:       fleetMap,
      locations:   topLocations.map(l => ({ name: l._id, count: l.count })),
      hotels:      { total: totalHotels },
      attractions: { total: totalAttractions },
    })
  } catch (e) {
    return handleApiError(e)
  }
}
