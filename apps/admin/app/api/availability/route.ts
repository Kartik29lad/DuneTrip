import { NextRequest } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Driver from '../../../../web/models/Driver'
import Vehicle from '../../../../web/models/Vehicle'
import { successResponse, handleApiError, ValidationError } from '../../../../web/middleware/errorHandler'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { entity, ids, available } = body as { entity?: string; ids?: string[]; available?: boolean }

    if (!entity || !['driver','vehicle'].includes(entity)) throw new ValidationError('entity must be driver or vehicle')
    if (!Array.isArray(ids) || ids.length === 0) throw new ValidationError('ids must be a non-empty array')
    if (typeof available !== 'boolean') throw new ValidationError('available must be boolean')

    await dbConnect()
    let updated = 0
    if (entity === 'driver') {
      const res = await Driver.updateMany({ _id: { $in: ids } }, { $set: { isAvailable: available } })
      updated = res.modifiedCount ?? 0
    } else if (entity === 'vehicle') {
      const res = await Vehicle.updateMany({ _id: { $in: ids } }, { $set: { isActive: available } })
      updated = res.modifiedCount ?? 0
    }

    return successResponse({ updated }, 'Availability updated')
  } catch (e) {
    return handleApiError(e)
  }
}
