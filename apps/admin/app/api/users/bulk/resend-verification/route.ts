import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import User from '../../../../../../web/models/User'
import { successResponse, handleApiError, ValidationError } from '../../../../../../web/middleware/errorHandler'

export async function POST(req: NextRequest) {
  try {
    const { ids } = await req.json() as { ids?: string[] }
    if (!Array.isArray(ids) || ids.length === 0) throw new ValidationError('ids must be a non-empty array')

    await dbConnect()
    const found = await User.find({ _id: { $in: ids } }).select('_id email').lean()
    const queued = found.length
    // Stub: enqueue verification emails here
    return successResponse({ queued }, 'Verification emails queued')
  } catch (e) {
    return handleApiError(e)
  }
}
