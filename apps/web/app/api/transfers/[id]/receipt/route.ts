import { NextRequest } from 'next/server'
import { getRequiredSession } from '@/lib/session'
import dbConnect from '@/middleware/dbConnect'
import TransferBooking from '@/models/TransferBooking'
import {
  successResponse,
  handleApiError,
  NotFoundError,
  ForbiddenError,
  AppError,
} from '@/middleware/errorHandler'
import { sendEmail } from '@/services/emailService'
import { getTransferReceiptHtml } from '@/services/emailTemplates'

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getRequiredSession()

    await dbConnect()
    const booking = await TransferBooking.findById(params.id)
      .populate('rideTypeId', 'name')
      .populate('driverId', 'name phone')
      .lean()

    if (!booking) throw new NotFoundError('Booking')

    const userId = session.user.id
    const role = session.user.role
    const sessionEmail = session.user.email?.toLowerCase?.()
    const bookingEmail = booking.guestEmail?.toLowerCase?.()
    const ownsByUser = booking.userId && booking.userId.toString() === userId
    const ownsByEmail = Boolean(sessionEmail && bookingEmail && bookingEmail === sessionEmail)

    if (!ownsByUser && !ownsByEmail && role !== 'admin') {
      throw new ForbiddenError()
    }

    const recipientEmail = bookingEmail || sessionEmail
    if (!recipientEmail) {
      throw new AppError(400, 'No email address available for this booking', 'NO_RECIPIENT_EMAIL')
    }

    const rideTypeName = (booking.rideTypeId as { name?: string })?.name ?? 'Private Transfer'
    const driverName = (booking.driverId as { name?: string })?.name ?? 'Assigned at dispatch'
    const titleCaseStatus = (value: string) =>
      value.replace(/_/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase())
    const bookingUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://dunetrip.ae'}/transfers/${booking._id.toString()}`

    const html = getTransferReceiptHtml({
      bookingRef: booking.bookingRef,
      customerName: session.user.name || 'Guest',
      pickupDetails: `${booking.pickupLocation.name}, ${booking.pickupLocation.address}`,
      dropoffDetails: `${booking.destination.name}, ${booking.destination.address}`,
      pickupTime: new Date(booking.pickupTime).toLocaleString('en-AE', {
        timeZone: 'Asia/Dubai',
        dateStyle: 'full',
        timeStyle: 'short',
      }),
      vehicle: rideTypeName,
      passengerCount: booking.passengerCount,
      luggageCount: booking.luggageCount,
      totalPrice: `${booking.currency || 'AED'} ${Number(booking.price).toFixed(2)}`,
      paymentStatus: titleCaseStatus(String(booking.paymentStatus || 'pending')),
      bookingStatus: titleCaseStatus(String(booking.status || 'scheduled')),
      supportEmail: 'concierge@dunetrip.ae',
      supportPhone: '+971 50 000 0000',
      bookingUrl,
    })

    const result = await sendEmail({
      to: recipientEmail,
      subject: `DuneTrip Receipt #${booking.bookingRef}`,
      html,
    })

    if (!result.success) {
      throw new AppError(500, 'Could not send receipt email', 'EMAIL_SEND_FAILED')
    }

    return successResponse(
      {
        sentTo: recipientEmail,
        bookingRef: booking.bookingRef,
        bookingId: booking._id,
        vehicle: rideTypeName,
        driver: driverName,
      },
      'Receipt sent to your email'
    )
  } catch (e) {
    return handleApiError(e)
  }
}
