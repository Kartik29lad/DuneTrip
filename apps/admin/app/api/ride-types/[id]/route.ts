import { NextRequest } from 'next/server'
import {
  successResponse,
  handleApiError,
} from '@web/middleware/errorHandler'
import {
  getRideType,
  updateRideType,
  deleteRideType,
  RideTypePayload,
} from '@web/services/rideTypeService'

function buildUpdatePayload(body: Partial<RideTypePayload>) {
  const payload: Partial<RideTypePayload> = {}

  if (body.name !== undefined) payload.name = String(body.name)
  if (body.slug !== undefined) payload.slug = String(body.slug)
  if (body.description !== undefined) payload.description = String(body.description)
  if (body.icon !== undefined) payload.icon = String(body.icon)
  if (body.passengerCapacity !== undefined) payload.passengerCapacity = Number(body.passengerCapacity)
  if (body.luggageCapacity !== undefined) payload.luggageCapacity = Number(body.luggageCapacity)
  if (body.features !== undefined) {
    payload.features = Array.isArray(body.features) ? body.features : String(body.features).split(',').map(f => f.trim()).filter(Boolean)
  }
  if (body.sortOrder !== undefined) payload.sortOrder = Number(body.sortOrder)
  if (body.isActive !== undefined) payload.isActive = Boolean(body.isActive)
  if (body.isPopular !== undefined) payload.isPopular = Boolean(body.isPopular)

  if (body.pricingRule) {
    payload.pricingRule = {}
    if (body.pricingRule.basePrice !== undefined) payload.pricingRule.basePrice = Number(body.pricingRule.basePrice)
    if (body.pricingRule.pricePerKm !== undefined) payload.pricingRule.pricePerKm = Number(body.pricingRule.pricePerKm)
    if (body.pricingRule.minimumPrice !== undefined) payload.pricingRule.minimumPrice = Number(body.pricingRule.minimumPrice)
    if (body.pricingRule.airportSurcharge !== undefined) payload.pricingRule.airportSurcharge = Number(body.pricingRule.airportSurcharge)
    if (body.pricingRule.nightSurcharge !== undefined) payload.pricingRule.nightSurcharge = Number(body.pricingRule.nightSurcharge)
    if (body.pricingRule.waitFeePer15 !== undefined) payload.pricingRule.waitFeePer15 = Number(body.pricingRule.waitFeePer15)
    if (body.pricingRule.meetAndGreetFee !== undefined) payload.pricingRule.meetAndGreetFee = Number(body.pricingRule.meetAndGreetFee)
    if (body.pricingRule.extraLuggageFeePerBag !== undefined) payload.pricingRule.extraLuggageFeePerBag = Number(body.pricingRule.extraLuggageFeePerBag)
    if (body.pricingRule.currency !== undefined) payload.pricingRule.currency = String(body.pricingRule.currency)
  }

  return payload
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const rideType = await getRideType(params.id)
    if (!rideType) {
      return successResponse(null, 'Ride type not found', 404)
    }
    return successResponse(rideType)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const payload = buildUpdatePayload(body as Partial<RideTypePayload>)
    const updated = await updateRideType(params.id, payload)
    if (!updated) {
      return successResponse(null, 'Ride type not found', 404)
    }
    return successResponse(updated, 'Ride type updated')
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await deleteRideType(params.id)
    return successResponse(null, 'Ride type deleted')
  } catch (error) {
    return handleApiError(error)
  }
}
