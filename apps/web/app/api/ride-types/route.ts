import { NextRequest } from 'next/server'
import dbConnect from '@/middleware/dbConnect'
import RideType from '@/models/RideType'
import Vehicle from '@/models/Vehicle'
import { successResponse, handleApiError } from '@/middleware/errorHandler'

export async function GET(_req: NextRequest) {
  try {
    await dbConnect()
    
    // 1. Get IDs of all RideTypes that have at least one active, ready vehicle
    const activeVehicleRideTypeIds = await Vehicle.distinct('rideTypeId', { 
      isActive: true, 
      maintenanceStatus: 'ready' 
    })

    // 2. Fetch only those RideTypes
    const rideTypes = await RideType.find({ 
      _id: { $in: activeVehicleRideTypeIds },
      isActive: true 
    }).sort({ sortOrder: 1 }).lean()

    const resp = successResponse(rideTypes)
    
    // 3. Disable caching briefly for verification or keep it low
    resp.headers.set('Cache-Control', 'no-store, max-age=0')
    
    return resp
  } catch (e) {
    return handleApiError(e)
  }
}
