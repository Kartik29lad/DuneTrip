import { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/session'
import { recordAuditLog } from '@/lib/adminOps'
import { handleApiError, successResponse, ValidationError } from '@/middleware/errorHandler'
import dbConnect from '@/middleware/dbConnect'
import Driver from '@/models/Driver'
import Vehicle from '@/models/Vehicle'

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession(req)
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

    await recordAuditLog(entity as any, ids.join(','), available ? 'set_available' : 'set_unavailable', admin.user.id)

    return successResponse({ updated }, 'Availability updated')
  } catch (e) {
    return handleApiError(e)
  }
}
