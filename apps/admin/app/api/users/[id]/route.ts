import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import User from '../../../../../web/models/User'
import TransferBooking from '../../../../../web/models/TransferBooking'
import { successResponse, handleApiError, NotFoundError } from '../../../../../web/middleware/errorHandler'

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    const user = await User.findById(params.id).select('-password').lean()
    if (!user) throw new NotFoundError('User')

    const [recentTransfers, transfersCount, airportTransfers] = await Promise.all([
      TransferBooking.find({ userId: user._id })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('bookingRef status pickupTime transferType price')
        .lean(),
      TransferBooking.countDocuments({ userId: user._id }),
      TransferBooking.countDocuments({
        userId: user._id,
        transferType: { $regex: 'airport', $options: 'i' },
      }),
    ])

    const riskScore = Math.min(
      95,
      (airportTransfers * 6) + (user.emailVerified ? 5 : 0) + (user.isActive ? 5 : 0)
    )

    return successResponse({
      ...user,
      lastLogin: user.lastLoginAt ?? null,
      transfersCount,
      airportTransfers,
      riskScore,
      phoneVerified: user.phoneVerified ?? Boolean(user.phone),
      kycStatus: user.kycStatus ?? 'pending',
      fraudFlag: Boolean(user.fraudFlag),
      recentTransfers,
    })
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
    const allowed = ['role', 'isActive', 'name', 'phone', 'emailVerified', 'phoneVerified', 'kycStatus', 'fraudFlag']
    const update: Record<string, unknown> = {}
    for (const key of allowed) {
      if (key in body) update[key] = body[key]
    }

    await dbConnect()
    const user = await User.findByIdAndUpdate(
      params.id,
      { $set: update },
      { new: true, runValidators: true }
    ).select('-password').lean()

    if (!user) throw new NotFoundError('User')
    return successResponse(user, 'User updated')
  } catch (e) {
    return handleApiError(e)
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    const user = await User.findByIdAndDelete(params.id)
    if (!user) throw new NotFoundError('User')
    return successResponse(null, 'User deleted')
  } catch (e) {
    return handleApiError(e)
  }
}
