import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import TransferBooking from '../../../../../web/models/TransferBooking'
import { successResponse, handleApiError, ValidationError } from '../../../../../web/middleware/errorHandler'

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json() as { ids?: string[]; status?: string; note?: string }
    const ids = body.ids ?? []
    const status = body.status
    if (!Array.isArray(ids) || ids.length === 0) throw new ValidationError('ids must be a non-empty array')
    if (!status) throw new ValidationError('status is required')

    await dbConnect()
    
    const update: any = { $set: { status } }
    if (body.note) {
      update.$push = {
        statusHistory: {
          status,
          timestamp: new Date(),
          note: body.note
        }
      }
    }

    const res = await TransferBooking.updateMany({ _id: { $in: ids } }, update)
    return successResponse({ modified: res.modifiedCount ?? 0 }, 'Bulk status updated')
  } catch (e) {
    return handleApiError(e)
  }
}
