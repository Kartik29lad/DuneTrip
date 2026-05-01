import { NextRequest } from 'next/server'
import { successResponse, handleApiError } from '@web/middleware/errorHandler'
import { listRideTypes, createRideType, RideTypePayload } from '@web/services/rideTypeService'

function normalizePayload(body: Partial<RideTypePayload>): RideTypePayload {
  return {
    name: String(body.name ?? '').trim(),
    slug: String(body.slug ?? '').trim(),
    description: String(body.description ?? '').trim(),
    icon: body.icon ? String(body.icon).trim() : undefined,
    passengerCapacity: Number(body.passengerCapacity ?? 4),
    luggageCapacity: Number(body.luggageCapacity ?? 3),
    features: Array.isArray(body.features) ? body.features : (body.features ? String(body.features).split(',').map(k => k.trim()).filter(Boolean) : []),
    sortOrder: body.sortOrder ?? 0,
    isPopular: body.isPopular ?? false,
    isActive: body.isActive ?? true,
    pricingRule: {
      basePrice: Number(body.pricingRule?.basePrice ?? 50),
      pricePerKm: Number(body.pricingRule?.pricePerKm ?? 3),
      minimumPrice: Number(body.pricingRule?.minimumPrice ?? 80),
      airportSurcharge: Number(body.pricingRule?.airportSurcharge ?? 20),
      nightSurcharge: Number(body.pricingRule?.nightSurcharge ?? 15),
      waitFeePer15: Number(body.pricingRule?.waitFeePer15 ?? 25),
      meetAndGreetFee: Number(body.pricingRule?.meetAndGreetFee ?? 40),
      extraLuggageFeePerBag: Number(body.pricingRule?.extraLuggageFeePerBag ?? 10),
      currency: String(body.pricingRule?.currency ?? 'AED'),
    },
  }
}

export async function GET() {
  try {
    const rideTypes = await listRideTypes()
    return successResponse(rideTypes)
  } catch (e) {
    return handleApiError(e)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const payload = normalizePayload(body as Partial<RideTypePayload>)
    const rideType = await createRideType(payload)
    return successResponse(rideType, 'Ride type created', 201)
  } catch (e) {
    return handleApiError(e)
  }
}
