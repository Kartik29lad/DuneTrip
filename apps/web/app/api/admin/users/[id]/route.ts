import { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import User from '@/models/User'
import {
  successResponse, handleApiError,
  NotFoundError,
} from '@/middleware/errorHandler'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await getAdminSession(req)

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
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await getAdminSession(req)

    await dbConnect()
    const user = await User.findByIdAndDelete(params.id)
    if (!user) throw new NotFoundError('User')
    return successResponse(null, 'User deleted')
  } catch (e) {
    return handleApiError(e)
  }
}
