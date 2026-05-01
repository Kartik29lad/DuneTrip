'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import TransferBookingForm from '@/components/transfers/TransferBookingForm'

function BookingContent() {
  const searchParams = useSearchParams()
  const ride = searchParams.get('ride')
  const rideType = ride === 'airport' || ride === 'city' ? ride : undefined
  const pickupTime = searchParams.get('pickupTime')
  const passengersParam = searchParams.get('passengers')
  const passengers = passengersParam ? Math.max(1, Number(passengersParam)) : undefined
  const directionParam = searchParams.get('direction')
  const direction = directionParam === 'arriving' || directionParam === 'departing' ? directionParam : undefined

  return (
    <div className="min-h-screen bg-navy pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <p className="text-gold text-sm tracking-widest uppercase font-semibold mb-3">Pre-Scheduled Transfer</p>
          <h1 className="font-display text-display-lg text-sand">
            Book Your <span className="text-gold-gradient">Transfer</span>
          </h1>
          <p className="text-sand/50 mt-3">
            All transfers are scheduled in advance. Minimum 2-hour advance booking required.
          </p>
        </div>
        <TransferBookingForm
          initialRide={rideType}
          initialPickupTime={pickupTime ? decodeURIComponent(pickupTime) : undefined}
          initialPassengers={passengers}
          initialDirection={direction}
        />
      </div>
    </div>
  )
}

export default function BookTransferPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-navy flex items-center justify-center">
        <div className="text-sand/40">Loading booking form...</div>
      </div>
    }>
      <BookingContent />
    </Suspense>
  )
}
