import { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import TransferBooking from '@/models/TransferBooking'
import {
  paginatedResponse, successResponse, handleApiError,
  NotFoundError,
} from '@/middleware/errorHandler'

export async function GET(req: NextRequest) {
  try {
    await getAdminSession(req)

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

    return paginatedResponse(
      bookings,
      total,
      page,
      limit,
      'Success',
      summary ? { summary } : undefined
    )
  } catch (e) {
    return handleApiError(e)
  }
}
