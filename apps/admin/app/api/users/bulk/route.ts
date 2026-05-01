import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import User from '../../../../../web/models/User'
import { successResponse, handleApiError } from '../../../../../web/middleware/errorHandler'

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json() as { ids?: string[]; role?: string; isActive?: boolean }
    const ids = body.ids ?? []
    if (!Array.isArray(ids) || ids.length === 0) {
      return successResponse(null, 'No users provided', 200)
    }

    const update: Record<string, unknown> = {}
    if (body.role) update.role = body.role
    if (typeof body.isActive === 'boolean') update.isActive = body.isActive

    await dbConnect()
    await User.updateMany({ _id: { $in: ids } }, { $set: update })
    return successResponse(null, 'Bulk update applied')
  } catch (e) {
    return handleApiError(e)
  }
}
