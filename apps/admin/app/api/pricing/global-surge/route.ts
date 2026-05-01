import { NextRequest } from 'next/server'
import { successResponse, handleApiError } from '@web/middleware/errorHandler'
import { applyGlobalSurge, revertGlobalSurge } from '@web/services/rideTypeService'

export async function POST(req: NextRequest) {
  try {
    const { multiplier } = await req.json()
    if (!multiplier || multiplier < 0) {
      return handleApiError(new Error('Invalid surge multiplier.'))
    }
    const results = await applyGlobalSurge(multiplier)
    return successResponse(results, `Global surge of ${multiplier}x applied to ${results.length} vehicles.`)
  } catch (e) {
    return handleApiError(e)
  }
}

export async function DELETE() {
  try {
    const results = await revertGlobalSurge()
    return successResponse(results, 'Global surge reverted. All prices restored to normal.')
  } catch (e) {
    return handleApiError(e)
  }
}
