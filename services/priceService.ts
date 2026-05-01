import Airport from '../models/Airport'
import RideType from '../models/RideType'
import SiteSettings from '../models/SiteSettings'
import PriceRule from '../models/PriceRule'
import Coupon from '../models/Coupon'
import { getFxRate } from './fx'
import { getDubaiHour, requireDubaiDateTime } from './dubaiTime'

/** Haversine formula - returns distance in km */
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/** Is the pickup time between 10 PM and 6 AM? */
function isNightTime(pickupTime: Date): boolean {
  const h = getDubaiHour(pickupTime)
  return h >= 22 || h < 6
}

export interface EstimateInput {
  rideTypeId: string
  pickupLocation: { type: string; refId?: string; coordinates?: [number, number] }
  destination: { type: string; refId?: string; coordinates?: [number, number] }
  pickupTime: string
  passengerCount: number
  legs?: {
    pickupLocation: { type: string; refId?: string; coordinates?: [number, number] }
    destination: { type: string; refId?: string; coordinates?: [number, number] }
    pickupTime: string
  }[]
  addOns?: {
    meetAndGreet?: boolean
    extraLuggageBags?: number
  }
  currency?: string
  plannedWaitMinutes?: number
  freeWaitBufferMinutes?: number
  isRoundTrip?: boolean
  promoCode?: string
}

export interface PriceEstimateResult {
  breakdown: {
    basePrice: number
    distanceCharge: number
    airportSurcharge: number
    nightSurcharge: number
    waitSurcharge: number
    addOnsCharge: number
    roundTripDiscount?: number
    promoDiscount?: number
    totalPrice: number
    currency: string
    distanceKm: number
  }
  pricingNote?: string
  estimatedDriveMinutes: number
  rideTypeName: string
  currency: string
  fxRate: number
}

const DXB_COORDS: [number, number] = [55.3644, 25.2532]
const CENTRE_COORDS: [number, number] = [55.2708, 25.2048]

async function resolveCoords(
  loc: { type: string; refId?: string; coordinates?: [number, number] }
): Promise<[number, number]> {
  if (loc.coordinates && loc.coordinates.length === 2) return loc.coordinates
  if (loc.type === 'airport' && loc.refId) {
    const airport = await Airport.findById(loc.refId).lean()
    if (airport?.location?.coordinates?.length === 2) {
      return airport.location.coordinates as [number, number]
    }
    return DXB_COORDS
  }
  return CENTRE_COORDS
}

export async function calculatePriceEstimate(input: EstimateInput): Promise<PriceEstimateResult> {
  const [rideType, siteSettings] = await Promise.all([
    RideType.findById(input.rideTypeId).lean(),
    SiteSettings.findOne({ siteKey: 'default' }).lean(),
  ])
  if (!rideType) throw new Error('Ride type not found')

  const { pricingRule } = rideType

  const legs = input.legs && input.legs.length > 0
    ? input.legs
    : [{ pickupLocation: input.pickupLocation, destination: input.destination, pickupTime: input.pickupTime }]

  let totalDistanceKm = 0
  let earliestPickup = requireDubaiDateTime(legs[0].pickupTime, 'pickupTime')
  let airportInvolved = false

  for (const leg of legs) {
    const [pLng, pLat] = await resolveCoords(leg.pickupLocation)
    const [dLng, dLat] = await resolveCoords(leg.destination)
    totalDistanceKm += haversineKm(pLat, pLng, dLat, dLng)
    const legPickup = requireDubaiDateTime(leg.pickupTime, 'pickupTime')
    if (legPickup < earliestPickup) earliestPickup = legPickup
    airportInvolved ||= leg.pickupLocation.type === 'airport' || leg.destination.type === 'airport'
  }

  const basePrice = pricingRule.basePrice
  const distanceCharge = Math.max(0, totalDistanceKm - 5) * pricingRule.pricePerKm

  const airportSurcharge = airportInvolved ? pricingRule.airportSurcharge : 0
  const nightSurcharge = isNightTime(earliestPickup) ? pricingRule.nightSurcharge : 0

  const freeBuffer = input.freeWaitBufferMinutes ?? 15
  const waitMinutes = input.plannedWaitMinutes ?? 0
  const waitBlocks = Math.max(0, waitMinutes - freeBuffer) / 15
  const waitSurcharge = waitBlocks > 0 ? Math.ceil(waitBlocks) * (pricingRule.waitFeePer15 ?? 0) : 0

  const addOnsCharge =
    (input.addOns?.meetAndGreet ? (pricingRule.meetAndGreetFee ?? 40) : 0) +
    ((input.addOns?.extraLuggageBags ?? 0) * (pricingRule.extraLuggageFeePerBag ?? 10))

  const subtotalBeforeDiscount = basePrice + distanceCharge + airportSurcharge + nightSurcharge + waitSurcharge + addOnsCharge
  const discountPercent = siteSettings?.transferConfig?.roundTripDiscountPercent ?? 10
  const roundTripDiscount = input.isRoundTrip ? (basePrice + distanceCharge) * (discountPercent / 100) : 0
  const subtotal = subtotalBeforeDiscount - roundTripDiscount

  const estimatedDriveMinutes = Math.round(totalDistanceKm * 2.5 + 10)

  const targetCurrency = input.currency || pricingRule.currency
  const fxRate = getFxRate(pricingRule.currency, targetCurrency)
  const convert = (value: number) => Math.round(value * fxRate * 100) / 100

  // --- Dynamic Pricing Logic ---
  let dynamicMultiplier = 1.0
  let dynamicFlatFee = 0
  const activeRuleNames: string[] = []

  if (siteSettings?.featureToggles?.dynamicPricingEnabled !== false) {
    const rules = await PriceRule.find({ isEnabled: true }).sort({ priority: -1 }).lean()
    const dDate = earliestPickup
    const dMonth = dDate.getMonth()

    for (const rule of rules) {
      if (rule.rideTypeIds?.length && !rule.rideTypeIds.includes(input.rideTypeId)) continue

      let applies = false
      if (rule.type === 'day_of_week') {
        applies = rule.days?.includes(dDate.getDay()) ?? false
      } else if (rule.type === 'month') {
        applies = rule.months?.includes(dMonth) ?? false
      } else if (rule.type === 'date_range') {
        const start = rule.startDate ? new Date(rule.startDate) : null
        const end = rule.endDate ? new Date(rule.endDate) : null
        applies = (!start || dDate >= start) && (!end || dDate <= end)
      }

      if (applies) {
        dynamicMultiplier *= (rule.multiplier ?? 1.0)
        dynamicFlatFee += (rule.flatFee ?? 0)
        if (rule.description) activeRuleNames.push(rule.description)
        else activeRuleNames.push(rule.name)
      }
    }
  }

  const finalSubtotal = (subtotal * dynamicMultiplier) + dynamicFlatFee
  
  // --- Promo Code Logic ---
  let promoDiscount = 0
  let appliedCouponCode = ''
  
  if (input.promoCode) {
    const coupon = await Coupon.findOne({ 
      code: input.promoCode.toUpperCase(), 
      isActive: true,
      $or: [
        { expiryDate: { $gt: new Date() } },
        { expiryDate: { $exists: false } },
        { expiryDate: null }
      ]
    }).lean()

    if (coupon && (coupon.maxUses === undefined || coupon.usedCount < coupon.maxUses)) {
      if (coupon.discountType === 'percentage') {
        promoDiscount = finalSubtotal * (coupon.discountValue / 100)
      } else {
        promoDiscount = Math.min(finalSubtotal, coupon.discountValue)
      }
      appliedCouponCode = coupon.code
    }
  }

  const totalPrice = Math.max(finalSubtotal - promoDiscount, pricingRule.minimumPrice)
  const pricingNoteParts = activeRuleNames
  if (appliedCouponCode) pricingNoteParts.push(`Promo: ${appliedCouponCode}`)
  
  const pricingNote = pricingNoteParts.length > 0 ? `Includes ${pricingNoteParts.join(' + ')}` : undefined

  return {
    breakdown: {
      basePrice: convert(basePrice),
      distanceCharge: convert(distanceCharge),
      airportSurcharge: convert(airportSurcharge),
      nightSurcharge: convert(nightSurcharge),
      waitSurcharge: convert(waitSurcharge),
      addOnsCharge: convert(addOnsCharge),
      ...(roundTripDiscount > 0 ? { roundTripDiscount: convert(roundTripDiscount) } : {}),
      ...(promoDiscount > 0 ? { promoDiscount: convert(promoDiscount) } : {}),
      totalPrice: convert(totalPrice),
      currency: targetCurrency,
      distanceKm: Math.round(totalDistanceKm * 10) / 10,
    },
    pricingNote,
    estimatedDriveMinutes,
    rideTypeName: rideType.name,
    currency: targetCurrency,
    fxRate,
  }
}
