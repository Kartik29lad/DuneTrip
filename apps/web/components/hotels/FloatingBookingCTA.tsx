'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Props {
  hotelId: string
  hotelName: string
  hotelAddress: string
  transferPrice?: number
}

export default function FloatingBookingCTA({ hotelId, hotelName, hotelAddress, transferPrice }: Props) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      // Show after scrolling past the hero and initial overview (around 1000px)
      if (window.scrollY > 1200) {
        setShow(true)
      } else {
        setShow(false)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] transition-all duration-700 ease-out ${
      show ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
    }`}>
      <div className="glass-dark border border-gold/30 rounded-full px-2 py-2 flex items-center gap-6 shadow-2xl shadow-gold/20 backdrop-blur-2xl gold-dust-hover">
        <div className="pl-6 pr-2 py-1 border-r border-white/10 hidden sm:block">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gold/60 leading-none mb-1">Private Transfer</p>
          <p className="font-display text-lg text-sand-light leading-none">
            {transferPrice ? `AED ${transferPrice}` : 'Bespoke'}
          </p>
        </div>
        
        <Link 
          href={`/transfers/book?type=airport_to_hotel&dest=${hotelId}&destName=${encodeURIComponent(hotelName)}&destAddress=${encodeURIComponent(hotelAddress)}`}
          className="bg-gold text-navy px-8 py-3 rounded-full text-[11px] font-black tracking-[0.25em] uppercase transition-all duration-500 hover:scale-105 hover:shadow-gold-sm gold-dust-hover"
        >
          Book Your Arrival
        </Link>
      </div>
    </div>
  )
}
