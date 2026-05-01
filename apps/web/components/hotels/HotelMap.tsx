'use client'

import React from 'react'

interface Props {
  address: string
  coordinates: [number, number]
  distanceFromAirport?: number
  hotelName: string
}

export default function HotelMap({ address, coordinates, distanceFromAirport, hotelName }: Props) {
  // Standard Embed URL (Resilient, avoids V1 API activation/billing issues)
  const mapUrl = `https://maps.google.com/maps?q=${coordinates[1]},${coordinates[0]}&t=&z=15&ie=UTF8&iwloc=&output=embed`

  return (
    <div id="location" className="space-y-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6 flex-1">
          <h2 className="font-display text-4xl text-sand-light tracking-wide whitespace-nowrap">Location & Map</h2>
          <div className="w-full h-px bg-gold/10" />
        </div>
        <button 
          onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${coordinates[1]},${coordinates[0]}`, '_blank')}
          className="ml-6 text-gold hover:text-sand text-[10px] tracking-luxury transition-all flex items-center gap-2 group"
        >
          EXPLORE IN GOOGLE MAPS 
          <span className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">↗</span>
        </button>
      </div>

      <div className="space-y-8">
        <div className="relative w-full aspect-[21/9] rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl grayscale-[0.2] hover:grayscale-0 transition-all duration-1000">
          <iframe
            src={mapUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="absolute inset-0 pointer-events-none border border-gold/10 rounded-[2.5rem]" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-end">
          <div className="space-y-4">
            <p className="text-gold text-[10px] tracking-luxury opacity-50">THE ADDRESS</p>
            <p className="text-prose">{address}</p>
          </div>
          
          <div className="flex flex-wrap gap-4 md:justify-end">
            {distanceFromAirport && (
              <div className="group relative flex items-center gap-3 bg-white/5 border border-white/10 px-6 py-3 rounded-full hover:border-gold/30 transition-all">
                <svg className="w-4 h-4 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                <div className="flex flex-col">
                  <span className="text-sand/80 font-bold text-[10px] tracking-widest">{distanceFromAirport} KM FROM DXB</span>
                  <p className="text-[9px] text-sand/40 tracking-wider">~{Math.round(distanceFromAirport * 1.5)} MINS DRIVE</p>
                </div>
                {/* Tooltip suggestion #19 */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-48 p-4 glass-dark rounded-2xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none translate-y-2 group-hover:translate-y-0 z-20 shadow-2xl border border-gold/20">
                   <p className="text-[10px] leading-relaxed text-sand/70">Estimated driving time via <span className="text-gold">Private Chauffeur</span> during peak hours.</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-6 py-3 rounded-full">
              <svg className="w-4 h-4 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
              <span className="text-sand/80 font-bold text-[10px] tracking-widest uppercase">Prime Area</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
