import { NextRequest } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import Vehicle from '@/models/Vehicle'
import { successResponse, paginatedResponse, handleApiError } from '@/middleware/errorHandler'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const limit = Math.min(100, parseInt(searchParams.get('limit') ?? '12'))
    const skip = (page - 1) * limit

    await dbConnect()
    
    const [vehicleDocs, totalCount] = await Promise.all([
      Vehicle.find({ isActive: true, maintenanceStatus: 'ready' })
        .populate('rideTypeId', 'name slug pricingRule')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Vehicle.countDocuments({ isActive: true, maintenanceStatus: 'ready' }),
    ])

    const resp = paginatedResponse(vehicleDocs, totalCount, page, limit)
    resp.headers.set('Cache-Control', 'no-store, max-age=0')
    return resp
  } catch (e) {
    return handleApiError(e)
  }
}
