import { NextRequest } from 'next/server'
import mongoose from 'mongoose'
import dbConnect from '@/lib/dbConnect'
import Vehicle from '../../../../../web/models/Vehicle'
import RideType from '../../../../../web/models/RideType'
import Driver from '../../../../../web/models/Driver'
import TransferBooking from '../../../../../web/models/TransferBooking'
import { successResponse, handleApiError, NotFoundError } from '../../../../../web/middleware/errorHandler'

type FleetVehicleDoc = Record<string, unknown> & {
  _id: string | mongoose.Types.ObjectId
}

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
    images: Array.isArray(doc.images) ? doc.images : [],
    maintenanceStatus: String(doc.maintenanceStatus ?? doc.serviceStatus ?? 'ready'),
    registrationExpiry: doc.registrationExpiry ?? null,
    insuranceExpiry: doc.insuranceExpiry ?? null,
    lastServiceDate: doc.lastServiceDate ?? null,
    nextServiceDate: doc.nextServiceDate ?? null,
    notes: String(doc.notes ?? doc.internalNotes ?? ''),
    specifications: (doc.specifications as any) ?? {},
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

// Internal legacy helpers removed


function getLookupId(id: string | mongoose.Types.ObjectId) {
  if (id instanceof mongoose.Types.ObjectId) return id
  if (mongoose.Types.ObjectId.isValid(id)) return new mongoose.Types.ObjectId(id)
  return null
}

async function getVehicleInsights(id: string | mongoose.Types.ObjectId) {
  const lookupId = getLookupId(id)
  if (!lookupId) {
    return {
      assignedDriver: null,
      tripStats: {
        totalTrips: 0,
        lastTripAt: null,
      },
    }
  }

  const [assignedDriver, tripStats] = await Promise.all([
    Driver.findOne({ vehicleId: lookupId })
      .select('name email phone licenseNumber isAvailable isVerified')
      .lean(),
    TransferBooking.aggregate([
      { $match: { vehicleId: lookupId } },
      {
        $group: {
          _id: null,
          totalTrips: { $sum: 1 },
          lastTripAt: { $max: '$pickupTime' },
        },
      },
    ]),
  ])

  return {
    assignedDriver,
    tripStats: {
      totalTrips: tripStats[0]?.totalTrips ?? 0,
      lastTripAt: tripStats[0]?.lastTripAt ?? null,
    },
  }
}

async function assignDriverToVehicle(vehicleLookupId: mongoose.Types.ObjectId, assignedDriverId?: string | null) {
  await Driver.updateMany({ vehicleId: vehicleLookupId }, { $unset: { vehicleId: 1 } })

  if (assignedDriverId && mongoose.Types.ObjectId.isValid(assignedDriverId)) {
    await Driver.findByIdAndUpdate(assignedDriverId, { $set: { vehicleId: vehicleLookupId } })
  }
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()

    const vehicle = await Vehicle.findById(params.id)
      .populate('rideTypeId', 'name slug passengerCapacity luggageCapacity pricingRule')
      .lean()

    if (vehicle) {
      const insights = await getVehicleInsights(vehicle._id as mongoose.Types.ObjectId)
      const resp = successResponse({ ...vehicle, ...insights })
      resp.headers.set('Cache-Control', 'no-store, max-age=0')
      return resp
    }

    // Fallback logic removed to ensure UI correctly reflects database state
    throw new NotFoundError('Vehicle')

    throw new NotFoundError('Vehicle')
  } catch (e) {
    return handleApiError(e)
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json()
    await dbConnect()

    const vehicle = await Vehicle.findById(params.id)
    if (vehicle) {
      vehicle.set(body)
      await vehicle.save()

      await assignDriverToVehicle(
        vehicle._id as mongoose.Types.ObjectId,
        typeof body.assignedDriverId === 'string' ? body.assignedDriverId : null
      )

      const populatedVehicle = await Vehicle.findById(vehicle._id)
        .populate('rideTypeId', 'name slug passengerCapacity luggageCapacity pricingRule')
        .lean()

      const insights = await getVehicleInsights(vehicle._id as mongoose.Types.ObjectId)
      return successResponse({ ...populatedVehicle, ...insights }, 'Vehicle updated')
    }

    // Legacy fleet collection update removed

    throw new NotFoundError('Vehicle')
  } catch (e) {
    return handleApiError(e)
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()
    const vehicle = await Vehicle.findByIdAndDelete(params.id)
    if (!vehicle) throw new NotFoundError('Vehicle')
    return successResponse(null, 'Vehicle deleted')
  } catch (e) {
    return handleApiError(e)
  }
}
