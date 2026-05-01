'use client'

import { useState, useMemo, useEffect } from 'react'

interface RadarBlip {
  _id: string
  name?: string
  status?: string
  rating?: number
  vehicle?: string
  plate?: string
  x: number
  y: number
  ref?: string
  pickup?: string
  time?: string
}

interface RadarData {
  drivers: RadarBlip[]
  bookings: RadarBlip[]
  timestamp: string
}

export default function OperationsRadar({ data, onSelect }: { data: RadarData | null; onSelect: (item: RadarBlip | null) => void }) {
  const [rotation, setRotation] = useState(0)
  const [hovered, setHovered] = useState<RadarBlip | null>(null)

  // Radar constants
  const size = 320
  const center = size / 2
  const radius = center - 10

  // Animation: Rotate the sweep line
  useEffect(() => {
    let anim: number
    const animate = () => {
      setRotation(prev => (prev + 0.8) % 360)
      anim = requestAnimationFrame(animate)
    }
    animate()
    return () => cancelAnimationFrame(anim)
  }, [])

  const blips = useMemo(() => {
    if (!data) return []
    return [
      ...data.drivers.map(d => ({ ...d, type: 'driver' })),
      ...data.bookings.map(b => ({ ...b, type: 'booking' }))
    ]
  }, [data])

  return (
    <div className="relative group transition-all duration-700">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gold/5 rounded-full blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity" />

      {/* SVG Radar */}
      <svg 
        width={size} 
        height={size} 
        viewBox={`0 0 ${size} ${size}`} 
        className="relative z-10 overflow-visible drop-shadow-2xl"
      >
        <defs>
          <radialGradient id="radarCenterGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(201,168,76,0.15)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          
          <linearGradient id="sweepGradient" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="rgba(201,168,76,0.6)" />
            <stop offset="50%" stopColor="rgba(201,168,76,0.1)" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>

          <filter id="blipGlow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Ring Shadow */}
        <circle cx={center} cy={center} r={radius + 4} fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth="6" />

        {/* Tactical Grid & Rings */}
        <circle cx={center} cy={center} r={radius} fill="url(#radarCenterGlow)" stroke="rgba(201,168,76,0.15)" strokeWidth="1" />
        <circle cx={center} cy={center} r={radius * 0.66} fill="none" stroke="rgba(201,168,76,0.1)" strokeWidth="1" />
        <circle cx={center} cy={center} r={radius * 0.33} fill="none" stroke="rgba(201,168,76,0.1)" strokeWidth="1" />
        
        {/* Crosshairs */}
        <line x1={center} y1={center - radius} x2={center} y2={center + radius} stroke="rgba(201,168,76,0.05)" strokeWidth="0.5" />
        <line x1={center - radius} y1={center} x2={center + radius} y2={center} stroke="rgba(201,168,76,0.05)" strokeWidth="0.5" />

        {/* Degree Markers */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => {
          const x = center + Math.cos((deg * Math.PI) / 180) * (radius - 12)
          const y = center + Math.sin((deg * Math.PI) / 180) * (radius - 12)
          return (
            <text 
              key={deg} 
              x={x} y={y} 
              textAnchor="middle" alignmentBaseline="middle" 
              className="text-[8px] font-black fill-gold/30 uppercase tracking-widest"
            >
              {deg}°
            </text>
          )
        })}

        {/* Rotating Sweep */}
        <g transform={`rotate(${rotation}, ${center}, ${center})`}>
          <path 
            d={`M ${center} ${center} L ${center + radius} ${center} A ${radius} ${radius} 0 0 0 ${center + radius * Math.cos((-25 * Math.PI) / 180)} ${center + radius * Math.sin((-25 * Math.PI) / 180)} Z`}
            fill="url(#sweepGradient)"
            className="opacity-60"
          />
          <line x1={center} y1={center} x2={center + radius} y2={center} stroke="rgba(201,168,76,0.8)" strokeWidth="2.5" />
          <circle cx={center + radius} cy={center} r="2.5" fill="#fff" />
        </g>

        {/* Blips */}
        {blips.map(b => {
          const bx = center + (b.x - 0.5) * (radius * 1.8)
          const by = center + (b.y - 0.5) * (radius * 1.8)
          const isSelected = hovered?._id === b._id

          return (
            <g 
              key={b._id} 
              className="cursor-pointer group/blip"
              onMouseEnter={() => { setHovered(b); onSelect(b) }}
              onMouseLeave={() => { setHovered(null); onSelect(null) }}
            >
              {/* Pulse effect for unassigned bookings */}
              {b.type === 'booking' && (
                <circle cx={bx} cy={by} r={isSelected ? 10 : 8} className="fill-amber-400/20 animate-ping" />
              )}
              
              <circle 
                cx={bx} cy={by} 
                r={isSelected ? 6 : 4.5}
                className={`transition-all duration-300 filter-glow
                  ${b.type === 'driver' 
                    ? b.status === 'online' ? 'fill-emerald-400' : 'fill-amber-400' 
                    : 'fill-rose-500'}`}
                style={{ filter: isSelected ? 'url(#blipGlow)' : 'none' }}
              />
              
              {isSelected && (
                <>
                  <circle cx={bx} cy={by} r="10" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="2 2" />
                  <line x1={bx} y1={by} x2={center} y2={center} stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" strokeDasharray="4 4" />
                </>
              )}
            </g>
          )
        })}
      </svg>

      {/* Internal Corner HUDs */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none">
        <p className="text-[9px] font-bold text-gold uppercase tracking-[0.25em] opacity-40">Tactical Map 01</p>
        <p className="text-[8px] font-mono text-sand/20 tracking-tighter">HD-SCANNING... TRUE</p>
      </div>

      <div className="absolute bottom-4 right-4 z-20 pointer-events-none text-right">
        <p className="text-[9px] font-black text-sand/40 uppercase tracking-widest leading-none">Status: Ready</p>
        <div className="flex justify-end gap-1 mt-1 opacity-20">
          {[...Array(5)].map((_, i) => <div key={i} className="w-1 h-3 bg-gold/50 skew-x-12" />)}
        </div>
      </div>
    </div>
  )
}
