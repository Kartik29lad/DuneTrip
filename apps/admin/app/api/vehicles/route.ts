import { NextRequest } from 'next/server'
import mongoose from 'mongoose'
import dbConnect from '@/lib/dbConnect'
import Vehicle from '../../../../web/models/Vehicle'
import Driver from '../../../../web/models/Driver'
import TransferBooking from '../../../../web/models/TransferBooking'
import { successResponse, paginatedResponse, handleApiError } from '../../../../web/middleware/errorHandler'
import { ACTIVE_TRANSFER_STATUSES } from '@/lib/fleetRules'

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
    vin: String(doc.vin ?? doc.chassisNumber ?? ''),
    rideTypeId:
      typeof rideTypeValue === 'object' && rideTypeValue !== null
        ? rideTypeValue
        : rideTypeValue
          ? { name: String(rideTypeValue) }
          : undefined,
    passengerCapacity: toNumber(doc.passengerCapacity ?? doc.capacity ?? doc.seats, 4),
    luggageCapacity: toNumber(doc.luggageCapacity ?? doc.luggage ?? doc.bags, 3),
    maintenanceStatus: String(doc.maintenanceStatus ?? doc.serviceStatus ?? 'ready'),
    registrationExpiry: doc.registrationExpiry ?? null,
    insuranceExpiry: doc.insuranceExpiry ?? null,
    lastServiceDate: doc.lastServiceDate ?? null,
    nextServiceDate: doc.nextServiceDate ?? null,
    notes: String(doc.notes ?? doc.internalNotes ?? ''),
    images: Array.isArray(doc.images) ? doc.images : [],
    specifications: doc.specifications ?? {},
    interiorFeatures: Array.isArray(doc.interiorFeatures) ? doc.interiorFeatures : [],
    technology: Array.isArray(doc.technology) ? doc.technology : [],
    safetyFeatures: Array.isArray(doc.safetyFeatures) ? doc.safetyFeatures : [],
    amenities: Array.isArray(doc.amenities) ? doc.amenities : [],
    bestFor: Array.isArray(doc.bestFor) ? doc.bestFor : [],
    isActive:
      typeof doc.isActive === 'boolean'
        ? doc.isActive
        : typeof doc.active === 'boolean'
          ? doc.active
          : true,
    createdAt: doc.createdAt ?? null,
    updatedAt: doc.updatedAt ?? null,
  }
}

type VehicleListItem = ReturnType<typeof normalizeFleetVehicle> & {
  assignedDriver?: {
    _id?: string
    name?: string
    phone?: string
    isAvailable?: boolean
    isVerified?: boolean
    status?: string
  } | null
  activeTransferCount?: number
  usageState?: 'idle' | 'assigned' | 'in_use'
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const limit = Math.min(100, parseInt(searchParams.get('limit') ?? '12'))
    const skip = (page - 1) * limit

    await dbConnect()
    const [vehicleDocs, totalCount] = await Promise.all([
      Vehicle.find()
        .populate('rideTypeId', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Vehicle.countDocuments(),
    ])

    let vehicles: VehicleListItem[] = vehicleDocs.map(doc =>
      normalizeFleetVehicle(doc as unknown as Record<string, unknown>)
    )
    let total = totalCount

    const vehicleIds = vehicles.map(vehicle => vehicle._id).filter(Boolean)
    const [drivers, activeTransfers] = vehicleIds.length
      ? await Promise.all([
          Driver.find({ vehicleId: { $in: vehicleIds } })
            .select('name email phone isAvailable isVerified status vehicleId')
            .lean(),
          TransferBooking.aggregate([
            { $match: { vehicleId: { $in: vehicleIds }, status: { $in: ACTIVE_TRANSFER_STATUSES } } },
            { $group: { _id: '$vehicleId', activeTransferCount: { $sum: 1 }, lastActiveTripAt: { $max: '$updatedAt' } } },
          ]),
        ])
      : [[], []]

    const driverMap = new Map<string, any>((drivers as any[]).map(driver => [String((driver as any).vehicleId), driver]))
    const activeTransferMap = new Map<string, { activeTransferCount: number; lastActiveTripAt: Date | null }>(
      (activeTransfers as any[]).map(item => [String(item._id), { activeTransferCount: Number(item.activeTransferCount ?? 0), lastActiveTripAt: item.lastActiveTripAt ?? null }])
    )

    vehicles = vehicles.map(vehicle => {
      const assignedDriver = driverMap.get(vehicle._id) ?? null
      const activeTransferCount = activeTransferMap.get(vehicle._id)?.activeTransferCount ?? 0
      return {
        ...vehicle,
        assignedDriver,
        activeTransferCount,
        usageState: activeTransferCount > 0 ? 'in_use' : assignedDriver ? 'assigned' : 'idle',
      }
    })

    // Fallback logic removed to ensure UI correctly reflects empty database

    const resp = paginatedResponse(vehicles, total, page, limit)
    resp.headers.set('Cache-Control', 'no-store, max-age=0')
    return resp
  } catch (e) {
    return handleApiError(e)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    await dbConnect()
    const vehicle = await Vehicle.create(body)
    return successResponse(vehicle, 'Vehicle created', 201)
  } catch (e) {
    return handleApiError(e)
  }
}
