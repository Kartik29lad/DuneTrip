import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Driver from '../../../../web/models/Driver'
import TransferBooking from '../../../../web/models/TransferBooking'
import { paginatedResponse, handleApiError, successResponse } from '../../../../web/middleware/errorHandler'
import { ACTIVE_TRANSFER_STATUSES, getDriverAssignmentLabel } from '@/lib/fleetRules'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page   = Math.max(1, parseInt(searchParams.get('page')  ?? '1'))
    const limit  = Math.min(100, parseInt(searchParams.get('limit') ?? '12'))
    const search = searchParams.get('search')
    const assignmentState = searchParams.get('assignmentState')
    const skip   = (page - 1) * limit

    await dbConnect()
    const query: Record<string, unknown> = {}
    if (search) query.$or = [
      { name:  new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
      { phone: new RegExp(search, 'i') },
    ]

    const [total, drivers] = await Promise.all([
      Driver.countDocuments(query),
      assignmentState
        ? Driver.find(query)
            .populate('vehicleId', 'make model year plateNumber')
            .sort({ createdAt: -1 })
            .lean()
        : Driver.find(query)
            .populate('vehicleId', 'make model year plateNumber')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
    ])

    // Last trip and active job counts per driver
    const driverIds = drivers.map(d => d._id)
    const lastTrips = driverIds.length
      ? await TransferBooking.aggregate([
          { $match: { driverId: { $in: driverIds } } },
          { $sort: { pickupTime: -1 } },
          { $group: { _id: '$driverId', lastTrip: { $first: '$pickupTime' } } },
        ])
      : []
    const activeJobAgg = driverIds.length
      ? await TransferBooking.aggregate([
          { $match: { driverId: { $in: driverIds }, status: { $in: ACTIVE_TRANSFER_STATUSES } } },
          { $group: { _id: '$driverId', activeJobCount: { $sum: 1 }, activeJobUpdatedAt: { $max: '$updatedAt' } } },
        ])
      : []
    const lastMap = new Map<string, Date>((lastTrips as any[]).map(t => [String(t._id), t.lastTrip as Date]))
    const activeJobMap = new Map<string, { activeJobCount: number; activeJobUpdatedAt: Date | null }>(
      (activeJobAgg as any[]).map(t => [String(t._id), { activeJobCount: Number(t.activeJobCount ?? 0), activeJobUpdatedAt: t.activeJobUpdatedAt ?? null }])
    )
    const enriched = drivers.map(d => {
      const activeJobCount = activeJobMap.get(String(d._id))?.activeJobCount ?? 0
      return {
        ...d,
        lastTripTime: lastMap.get(String(d._id)) ?? null,
        activeJobCount,
        assignmentState: getDriverAssignmentLabel({
          hasVehicle: Boolean((d as any).vehicleId),
          activeJobCount,
        }),
      }
    })

    const filtered = assignmentState
      ? enriched.filter((driver: Record<string, unknown>) => String(driver.assignmentState) === assignmentState)
      : enriched

    const paged = assignmentState
      ? filtered.slice(skip, skip + limit)
      : filtered

    return paginatedResponse(paged, assignmentState ? filtered.length : total, page, limit)
  } catch (e) {
    return handleApiError(e)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const payload =
      typeof body?.isAvailable === 'boolean'
        ? { ...body, status: body.isAvailable ? 'online' : 'offline' }
        : body
    await dbConnect()
    const driver = await Driver.create(payload)
    return successResponse(driver, 'Driver created', 201)
  } catch (e) {
    return handleApiError(e)
  }
}
