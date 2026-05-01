import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import User from '../../../../web/models/User'
import TransferBooking from '../../../../web/models/TransferBooking'
import { paginatedResponse, handleApiError } from '../../../../web/middleware/errorHandler'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page   = Math.max(1, parseInt(searchParams.get('page')  ?? '1'))
    const limit  = Math.min(100, parseInt(searchParams.get('limit') ?? '15'))
    const sortKey = searchParams.get('sortKey') ?? 'createdAt'
    const sortDir = (searchParams.get('sortDir') ?? 'desc') === 'asc' ? 1 : -1
    const search = searchParams.get('search')
    const role   = searchParams.get('role')
    const isActive        = searchParams.get('isActive')
    const emailVerified   = searchParams.get('emailVerified')
    const dateFrom        = searchParams.get('dateFrom')
    const dateTo          = searchParams.get('dateTo')
    const tag             = searchParams.get('tag')
    const skip   = (page - 1) * limit

    await dbConnect()
    const query: Record<string, unknown> = {}
    if (role) query.role = role
    if (isActive === 'true' || isActive === 'false') query.isActive = isActive === 'true'
    if (emailVerified === 'true' || emailVerified === 'false') query.emailVerified = emailVerified === 'true'
    if (tag) query.tags = tag
    if (search) query.$or = [
      { name:  new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
      { phone: new RegExp(search, 'i') },
    ]
    if (dateFrom || dateTo) {
      query.createdAt = {}
      if (dateFrom) (query.createdAt as Record<string, Date>).$gte = new Date(dateFrom)
      if (dateTo)   (query.createdAt as Record<string, Date>).$lte = new Date(dateTo)
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({
          ...(sortKey === 'createdAt' ? { createdAt: sortDir } : {}),
          ...(sortKey === 'name'      ? { name: sortDir }      : {}),
          ...(sortKey === 'lastLogin' ? { lastLoginAt: sortDir } : {}),
          ...(sortKey === 'createdAt' || sortKey === 'name' || sortKey === 'lastLogin' ? {} : { createdAt: -1 }),
        })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ])

    // Airport transfer counts per user (transferType contains 'airport')
    const userIds = users.map(u => u._id)
    const airportCounts = userIds.length
      ? await TransferBooking.aggregate([
          { $match: { userId: { $in: userIds }, transferType: { $regex: 'airport', $options: 'i' } } },
          { $group: { _id: '$userId', count: { $sum: 1 } } },
        ])
      : []
    const airportMap = new Map<string, number>(airportCounts.map(item => [String(item._id), item.count]))
    const enriched = users.map(u => {
      const airportTransfers = airportMap.get(String(u._id)) ?? 0
      const riskScore = Math.min(95, (airportTransfers * 6) + (u.emailVerified ? 5 : 0) + (u.isActive ? 5 : 0))
      return {
        ...u,
        lastLogin: u.lastLoginAt ?? null,
        airportTransfers,
        riskScore,
        phoneVerified: u.phoneVerified ?? Boolean(u.phone),
        kycStatus: u.kycStatus ?? 'pending',
        fraudFlag: Boolean(u.fraudFlag),
      }
    })

    return paginatedResponse(enriched, total, page, limit)
  } catch (e) {
    return handleApiError(e)
  }
}
