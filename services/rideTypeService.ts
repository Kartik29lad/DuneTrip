import dbConnect from '../middleware/dbConnect'
import { ValidationError } from '../middleware/errorHandler'
import RideType, { IRideType } from '../models/RideType'

const PRICING_RULE_DEFAULTS = {
  basePrice: 50,
  pricePerKm: 3,
  minimumPrice: 80,
  airportSurcharge: 20,
  nightSurcharge: 15,
  waitFeePer15: 25,
  meetAndGreetFee: 40,
  extraLuggageFeePerBag: 10,
  currency: 'AED',
}

export type RideTypePayload = {
  name: string
  slug: string
  description: string
  icon?: string
  passengerCapacity: number
  luggageCapacity: number
  features?: string[]
  pricingRule: Partial<IRideType['pricingRule']>
  isPopular?: boolean
  isActive?: boolean
  sortOrder?: number
}

function validatePayload(payload: Partial<RideTypePayload>) {
  const errors: Record<string, string[]> = {}

  const add = (field: string, message: string) => {
    if (!errors[field]) errors[field] = []
    errors[field].push(message)
  }

  const requiredString = (val: unknown, field: string) => {
    if (typeof val !== 'string' || !val.trim()) add(field, 'Required')
  }

  requiredString(payload.name, 'name')
  requiredString(payload.slug, 'slug')
  requiredString(payload.description, 'description')

  const nonNegative = (val: unknown, field: string) => {
    if (val === undefined) return
    if (typeof val !== 'number' || Number.isNaN(val) || val < 0) add(field, 'Must be a non-negative number')
  }

  nonNegative(payload.passengerCapacity, 'passengerCapacity')
  nonNegative(payload.luggageCapacity, 'luggageCapacity')
  nonNegative(payload.sortOrder, 'sortOrder')

  const pr = payload.pricingRule
  if (pr) {
    nonNegative(pr.basePrice, 'pricingRule.basePrice')
    nonNegative(pr.pricePerKm, 'pricingRule.pricePerKm')
    nonNegative(pr.minimumPrice, 'pricingRule.minimumPrice')
    nonNegative(pr.airportSurcharge, 'pricingRule.airportSurcharge')
    nonNegative(pr.nightSurcharge, 'pricingRule.nightSurcharge')
    nonNegative(pr.waitFeePer15, 'pricingRule.waitFeePer15')
    nonNegative(pr.meetAndGreetFee, 'pricingRule.meetAndGreetFee')
    nonNegative(pr.extraLuggageFeePerBag, 'pricingRule.extraLuggageFeePerBag')
    if (pr.currency !== undefined && (typeof pr.currency !== 'string' || !pr.currency.trim())) {
      add('pricingRule.currency', 'Currency required')
    }
  }

  if (Object.keys(errors).length) {
    throw new ValidationError('Ride type validation failed', errors)
  }
}

function buildPayload(payload: RideTypePayload & { slug: string }): RideTypePayload {
  return {
    ...payload,
    pricingRule: {
      ...PRICING_RULE_DEFAULTS,
      ...payload.pricingRule,
    },
    sortOrder: payload.sortOrder ?? 0,
    isPopular: payload.isPopular ?? false,
    isActive: payload.isActive ?? true,
  }
}

export async function listRideTypes() {
  await dbConnect()
  return RideType.find().sort({ sortOrder: 1, name: 1 }).lean()
}

export async function getRideType(id: string) {
  await dbConnect()
  return RideType.findById(id).lean()
}

export async function createRideType(payload: RideTypePayload) {
  await dbConnect()
  validatePayload(payload)
  const rideType = new RideType(buildPayload(payload))
  await rideType.save()
  return rideType.toObject()
}

export async function updateRideType(id: string, payload: Partial<RideTypePayload>) {
  await dbConnect()
  validatePayload(payload)
  const existing = await RideType.findById(id)
  if (!existing) return null
  const updates: Partial<IRideType> = {}

  if (payload.name !== undefined) updates.name = payload.name
  if (payload.slug !== undefined) updates.slug = payload.slug
  if (payload.description !== undefined) updates.description = payload.description
  if (payload.icon !== undefined) updates.icon = payload.icon
  if (payload.passengerCapacity !== undefined) updates.passengerCapacity = payload.passengerCapacity
  if (payload.luggageCapacity !== undefined) updates.luggageCapacity = payload.luggageCapacity
  if (payload.features !== undefined) updates.features = payload.features
  if (payload.sortOrder !== undefined) updates.sortOrder = payload.sortOrder
  if (payload.isActive !== undefined) updates.isActive = payload.isActive
  if (payload.isPopular !== undefined) updates.isPopular = payload.isPopular

  if (payload.pricingRule) {
    updates.pricingRule = {
      ...PRICING_RULE_DEFAULTS,
      ...existing.pricingRule,
      ...payload.pricingRule,
    }
  }

  Object.assign(existing, updates)
  await existing.save()
  return existing.toObject()
}

export async function deleteRideType(id: string) {
  await dbConnect()
  return RideType.findByIdAndDelete(id)
}

export async function applyGlobalSurge(multiplier: number) {
  await dbConnect()
  const rides = await RideType.find()
  const results = []

  for (const ride of rides) {
    // Save original if not already surged
    if (!ride.originalPricingRule) {
      ride.originalPricingRule = { ...ride.pricingRule }
    }

    // Apply multiplier to strategic values
    ride.pricingRule.basePrice = Math.round(ride.originalPricingRule.basePrice * multiplier)
    ride.pricingRule.pricePerKm = Number((ride.originalPricingRule.pricePerKm * multiplier).toFixed(2))
    ride.pricingRule.minimumPrice = Math.round(ride.originalPricingRule.minimumPrice * multiplier)

    await ride.save()
    results.push({ id: ride._id, name: ride.name, newBase: ride.pricingRule.basePrice })
  }

  return results
}

export async function revertGlobalSurge() {
  await dbConnect()
  const rides = await RideType.find({ originalPricingRule: { $exists: true } })
  const results = []

  for (const ride of rides) {
    if (ride.originalPricingRule) {
      ride.pricingRule = { ...ride.originalPricingRule }
      ride.originalPricingRule = undefined as any
      await ride.save()
      results.push({ id: ride._id, name: ride.name })
    }
  }

  return results
}
