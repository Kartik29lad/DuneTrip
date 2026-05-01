import { NextRequest } from 'next/server'
import { getRequiredSession, getSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import TransferBooking from '@/models/TransferBooking'
import Driver from '@/models/Driver'
import { calculatePriceEstimate } from '@/services/priceService'
import { parseDubaiDateTimeString } from '@/services/dubaiTime'
import {
  successResponse, paginatedResponse, handleApiError,
  ValidationError,
} from '@/middleware/errorHandler'
import { z } from 'zod'
import { sendEmail } from '@/services/emailService'
import { getBookingConfirmationHtml, getDriverJobOfferHtml } from '@/services/emailTemplates'
import { createDriverJobClaimToken } from '@/lib/driverJobClaim'
import { RideType, Coupon } from '@/models'

const locationSchema = z.object({
  name:        z.string().min(1),
  address:     z.string().min(1),
  type:        z.enum(['airport','hotel','attraction','custom']),
  refId:       z.string().optional(),
  coordinates: z.tuple([z.number(), z.number()]).optional(),
})

const transferTypePattern = /^((airport|hotel|attraction|custom)_to_(airport|hotel|attraction|custom)|point_to_point)$/

const pickupTimeSchema = z.string().min(1).refine(v => !!parseDubaiDateTimeString(v), 'Invalid pickupTime')

const createSchema = z.object({
  rideTypeId:      z.string().min(1),
  transferType:    z.string().regex(transferTypePattern, 'Invalid transferType'),
  pickupLocation:  locationSchema,
  destination:     locationSchema,
  pickupTime:      pickupTimeSchema,
  flightNumber:    z.string().optional(),
  passengerCount:  z.number().int().min(1).max(20).default(1),
  luggageCount:    z.number().int().min(0).max(20).default(1),
  specialRequests: z.string().max(500).optional(),
  isRoundTrip:     z.boolean().default(false),
  legs: z.array(
    z.object({
      pickupLocation: locationSchema,
      destination:    locationSchema,
      pickupTime:     pickupTimeSchema,
    })
  ).optional(),
  addOns: z.object({
    meetAndGreet:     z.boolean().optional(),
    extraLuggageBags: z.number().int().min(0).max(20).optional(),
  }).optional(),
  currency: z.string().length(3).optional(),
  plannedWaitMinutes:    z.number().int().min(0).max(240).optional(),
  freeWaitBufferMinutes: z.number().int().min(0).max(120).optional(),
  guestEmail:      z.string().email().optional(),
  guestPhone:      z.string().min(5).optional(),
  paymentMethod:   z.enum(['card', 'cash']).default('cash'),
  // client-side UX helpers: accept but ignore
  withChild:       z.boolean().optional(),
  childSeatType:   z.string().optional(),
  promoCode:       z.string().optional(),
})

const DRIVER_JOB_CLAIM_TTL_MINUTES = 30

export async function GET(req: NextRequest) {
  try {
    const session = await getRequiredSession()

    const { searchParams } = new URL(req.url)
    const page   = Math.max(1, parseInt(searchParams.get('page')  ?? '1'))
    const limit  = Math.min(50, parseInt(searchParams.get('limit') ?? '10'))
    const status = searchParams.get('status')
    const skip   = (page - 1) * limit

    await dbConnect()
    const mongoose = require('mongoose')

    const userId = session.user.id
    const userEmail = session.user.email?.toLowerCase?.()

    // Safe ID casting to prevent 500 error if ID is invalid hex
    const isMainIdValid = mongoose.Types.ObjectId.isValid(userId)

    const query: Record<string, unknown> = {
      $or: [
        ...(isMainIdValid ? [{ userId: new mongoose.Types.ObjectId(userId) }] : []),
        ...(userEmail ? [{ guestEmail: userEmail }] : [])
      ]
    }
    if (status && status !== 'all') query.status = status

    const [bookings, total] = await Promise.all([
      TransferBooking.find(query)
        .populate('rideTypeId', 'name icon passengerCapacity')
        .populate('driverId',   'name phone avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      TransferBooking.countDocuments(query),
    ])

    return paginatedResponse(bookings, total, page, limit)
  } catch (e) {
    return handleApiError(e)
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession()

    const body   = await req.json()
    const parsed = createSchema.safeParse(body)
    if (!parsed.success) {
      throw new ValidationError('Validation failed', parsed.error.flatten().fieldErrors as Record<string, string[]>)
    }
    if ('userId' in body) {
      throw new ValidationError('userId is controlled by the session')
    }

    const data = parsed.data

    if (!session && !data.guestEmail) {
      throw new ValidationError('Guest bookings require an email address')
    }

    const currency = data.currency?.toUpperCase?.() ?? 'AED'
    const category =
      data.transferType.includes('airport') ? 'airport' :
      'city'

    // Enforce 2-hour advance booking
    const pickupDate = parseDubaiDateTimeString(data.pickupTime)!
    if (pickupDate.getTime() < Date.now() + 2 * 3600 * 1000) {
      throw new ValidationError('Pickup must be at least 2 hours from now')
    }

    await dbConnect()

    const normalizedLegs = data.legs?.map(l => ({
      ...l,
      pickupTime: parseDubaiDateTimeString(l.pickupTime)!.toISOString(),
    }))

    // Calculate price
    const estimate = await calculatePriceEstimate({
      rideTypeId:     data.rideTypeId,
      pickupLocation: data.pickupLocation,
      destination:    data.destination,
      pickupTime:     pickupDate.toISOString(),
      passengerCount: data.passengerCount,
      legs:           normalizedLegs,
      addOns:         data.addOns,
      currency,
      plannedWaitMinutes:    data.plannedWaitMinutes,
      freeWaitBufferMinutes: data.freeWaitBufferMinutes,
      isRoundTrip:           data.isRoundTrip,
      promoCode:             data.promoCode,
    })

    const booking = await TransferBooking.create({
      userId:          session ? session.user.id : undefined,
      isGuest:         !session,
      guestEmail:      data.guestEmail,
      guestPhone:      data.guestPhone,
      rideTypeId:      data.rideTypeId,
      transferType:    data.transferType,
      category,
      status:          'scheduled',
      pickupLocation:  data.pickupLocation,
      destination:     data.destination,
      pickupTime:      pickupDate,
      flightNumber:    data.flightNumber,
      passengerCount:  data.passengerCount,
      luggageCount:    data.luggageCount,
      legs:            data.legs?.map(l => ({ ...l, pickupTime: parseDubaiDateTimeString(l.pickupTime)! })),
      addOns:          data.addOns,
      waitBufferMins:  data.freeWaitBufferMinutes ?? 15,
      plannedWaitMins: data.plannedWaitMinutes ?? 0,
      price:           estimate.breakdown.totalPrice,
      currency:        estimate.currency,
      fxRate:          estimate.fxRate,
      priceBreakdown:  estimate.breakdown,
      specialRequests: data.specialRequests,
      isRoundTrip:     data.isRoundTrip,
      paymentMethod:   data.paymentMethod,
      paymentStatus:   data.paymentMethod === 'card' ? 'pending' : 'pending',
      couponCode:      estimate.breakdown.promoDiscount ? data.promoCode?.toUpperCase() : undefined,
      discountAmount:  estimate.breakdown.promoDiscount || 0,
    })
    
    // Increment coupon usage if valid
    if (estimate.breakdown.promoDiscount && data.promoCode) {
      await Coupon.updateOne(
        { code: data.promoCode.toUpperCase() },
        { $inc: { usedCount: 1 } }
      )
    }

    // ── TRIGGER EMAIL NOTIFICATION ─────────────────────────────────────────────
    const rideType = await RideType.findById(data.rideTypeId).select('name icon').lean()
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://dunetrip.ae'
    const pickupLabel = booking.pickupTime.toLocaleString('en-AE', { timeZone: 'Asia/Dubai' })
    const tripValueLabel = `${booking.currency} ${booking.price.toFixed(2)}`

    try {
      const recipientEmail = session?.user?.email || data.guestEmail
      if (recipientEmail) {
        const emailHtml = getBookingConfirmationHtml({
          bookingId: booking._id.toString(),
          customerName: session?.user?.name || 'Guest',
          pickupDetails: booking.pickupLocation.name,
          dropoffDetails: booking.destination.name,
          date: pickupLabel,
          vehicle: rideType?.name || 'Luxury Vehicle',
          totalPrice: tripValueLabel
        })

        await sendEmail({
          to: recipientEmail,
          subject: `DuneTrip: Booking Confirmed #${booking._id.toString().slice(-6).toUpperCase()}`,
          html: emailHtml
        })
      }
    } catch (emailErr) {
      console.error('[Booking/Email] Failed to send confirmation:', emailErr)
      // We don't fail the booking if email fails, but we log it
    }

    try {
      const busyDriverIds = await TransferBooking.distinct('driverId', {
        driverId: { $exists: true, $ne: null },
        status: { $in: ['driver_assigned', 'driver_arriving', 'in_progress'] },
      })

      const eligibleDrivers = await Driver.find({
        _id: { $nin: busyDriverIds },
        isAvailable: true,
        isVerified: true,
        email: { $exists: true, $ne: '' },
      })
        .select('name email')
        .lean()

      const expiresAt = Date.now() + DRIVER_JOB_CLAIM_TTL_MINUTES * 60 * 1000
      await Promise.allSettled(
        eligibleDrivers.map((driver: any) => {
          const token = createDriverJobClaimToken({
            bookingId: booking._id.toString(),
            driverId: driver._id.toString(),
            exp: expiresAt,
          })
          const acceptUrl = `${appUrl}/api/driver/jobs/${booking._id.toString()}/accept?driver=${driver._id.toString()}&token=${encodeURIComponent(token)}`

          return sendEmail({
            to: driver.email,
            subject: `DuneTrip Dispatch: Job #${booking.bookingRef}`,
            html: getDriverJobOfferHtml({
              driverName: driver.name || 'Driver',
              bookingRef: booking.bookingRef,
              pickupDetails: booking.pickupLocation.name,
              dropoffDetails: booking.destination.name,
              pickupTime: pickupLabel,
              vehicle: rideType?.name || 'Luxury Vehicle',
              totalPrice: tripValueLabel,
              acceptUrl,
            }),
          })
        })
      )
    } catch (dispatchErr) {
      console.error('[Booking/Dispatch] Failed to notify drivers:', dispatchErr)
    }

    return successResponse(
      { _id: booking._id, bookingRef: booking.bookingRef, price: booking.price, status: booking.status },
      'Booking created successfully',
      201
    )
  } catch (e) {
    return handleApiError(e)
  }
}
