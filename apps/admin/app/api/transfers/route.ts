import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import TransferBooking from '../../../../web/models/TransferBooking'
import '../../../../web/models/User'
import '../../../../web/models/RideType'
import Driver from '../../../../web/models/Driver'
import { paginatedResponse, successResponse, handleApiError } from '../../../../web/middleware/errorHandler'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page    = Math.max(1, parseInt(searchParams.get('page')  ?? '1'))
    const limit   = Math.min(100, parseInt(searchParams.get('limit') ?? '15'))
    const status  = searchParams.get('status')
    const userId  = searchParams.get('userId')
    const skip    = (page - 1) * limit

    await dbConnect()
    const query: Record<string, unknown> = {}
    if (status && status !== 'all') query.status = status
    if (userId) query.userId = userId

    const [bookings, total, summary] = await Promise.all([
      TransferBooking.find(query)
        .populate('userId',    'name email phone')
        .populate('rideTypeId','name')
        .populate('driverId',  'name phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      TransferBooking.countDocuments(query),
      userId
        ? (async () => ({
            total:     await TransferBooking.countDocuments({ userId }),
            upcoming:  await TransferBooking.countDocuments({ userId, status: { $nin: ['completed', 'cancelled'] } }),
            cancelled: await TransferBooking.countDocuments({ userId, status: 'cancelled' }),
          }))()
        : Promise.resolve(null),
    ])

    // Fallback: if populate doesn't hydrate driverId (rare), manually attach minimal driver info.
    const needsDriverHydration = (bookings as any[]).some(b => b?.driverId && typeof b.driverId === 'string')
    if (needsDriverHydration) {
      const driverIds = Array.from(
        new Set(
          (bookings as any[])
            .map(b => (typeof b?.driverId === 'string' ? b.driverId : null))
            .filter(Boolean)
        )
      ) as string[]

      const drivers = await Driver.find({ _id: { $in: driverIds } }).select('name phone').lean()
      const driverMap = new Map<string, any>(drivers.map(d => [String(d._id), d]))
      for (const b of bookings as any[]) {
        if (b?.driverId && typeof b.driverId === 'string') {
          b.driverId = driverMap.get(String(b.driverId)) ?? null
        }
      }
    }

    return paginatedResponse(bookings as any, total, page, limit, 'Success', summary ? { summary } : undefined)
  } catch (e) {
    return handleApiError(e)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    await dbConnect()
    const booking = await TransferBooking.create(body)
    return successResponse(booking, 'Transfer created', 201)
  } catch (e) {
    return handleApiError(e)
  }
}
