import { NextRequest } from 'next/server'
import mongoose from 'mongoose'
import { getAdminSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import Vehicle from '@/models/Vehicle'
import {
  successResponse, paginatedResponse, handleApiError,
  NotFoundError,
} from '@/middleware/errorHandler'

function normalizeFleetVehicle(doc: Record<string, unknown>) {
  const toNumber = (value: unknown, fallback = 0) => {
    const parsed = typeof value === 'number' ? value : Number(value)
    return Number.isFinite(parsed) ? parsed : fallback
  }

  const rideTypeValue = doc.rideTypeId ?? doc.rideType ?? doc.vehicleClass ?? doc.class

  return {
    _id: String(doc._id ?? ''),
    make: String(doc.make ?? doc.brand ?? ''),
    model: String(doc.model ?? doc.name ?? ''),
    year: toNumber(doc.year, new Date().getFullYear()),
    color: String(doc.color ?? ''),
    plateNumber: String(doc.plateNumber ?? doc.plate ?? doc.registrationNumber ?? ''),
    rideTypeId: typeof rideTypeValue === 'object' && rideTypeValue !== null
      ? rideTypeValue
      : rideTypeValue
        ? { name: String(rideTypeValue) }
        : undefined,
    passengerCapacity: toNumber(doc.passengerCapacity ?? doc.capacity ?? doc.seats, 4),
    luggageCapacity: toNumber(doc.luggageCapacity ?? doc.luggage ?? doc.bags, 3),
    isActive: typeof doc.isActive === 'boolean'
      ? doc.isActive
      : typeof doc.active === 'boolean'
        ? doc.active
        : true,
    createdAt: doc.createdAt ?? null,
  }
}

export async function GET(req: NextRequest) {
  try {
    const origin = req.headers.get('origin')
    const adminOrigin = process.env.NEXT_PUBLIC_ADMIN_URL ?? 'http://localhost:3001'
    if (origin !== adminOrigin) {
      await getAdminSession(req)
    }

    const { searchParams } = new URL(req.url)
    const page  = Math.max(1, parseInt(searchParams.get('page')  ?? '1'))
    const limit = Math.min(100, parseInt(searchParams.get('limit') ?? '12'))
    const skip  = (page - 1) * limit

    await dbConnect()
    let vehicles: any[] = []
    let total = 0
    {
      const [found, count] = await Promise.all([
        Vehicle.find()
          .populate('rideTypeId', 'name slug')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Vehicle.countDocuments(),
      ])
      vehicles = found as any[]
      total = count
    }

    if (total === 0) {
      const db = mongoose.connection.db
      const fleetCollectionName = db
        ? (await db.listCollections().toArray()).find(item => ['fleet', 'fleets'].includes(item.name.toLowerCase()))?.name
        : null

      if (db && fleetCollectionName) {
        const fleetCollection = db.collection(fleetCollectionName)
        const [fleetDocs, fleetTotal] = await Promise.all([
          fleetCollection.find({}).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).toArray(),
          fleetCollection.countDocuments(),
        ])

        vehicles = fleetDocs.map(doc => normalizeFleetVehicle(doc as unknown as Record<string, unknown>))
        total = fleetTotal
      }
    }

    // Cast to any to include populated rideTypeId and optional fields without TS friction
    return paginatedResponse(vehicles as any, total, page, limit)
  } catch (e) {
    return handleApiError(e)
  }
}

export async function POST(req: NextRequest) {
  try {
    await getAdminSession(req)
    const body = await req.json()
    await dbConnect()
    const vehicle = await Vehicle.create(body)
    return successResponse(vehicle, 'Vehicle created', 201)
  } catch (e) {
    return handleApiError(e)
  }
}
