import React from 'react'

export interface VehicleCardProps {
  name:              string
  description?:      string
  icon?:             string
  passengerCapacity: number
  luggageCapacity:   number
  features?:         string[]
  minimumPrice:      number
  currency?:         string
  isPopular?:        boolean
  selected?:         boolean
  disabled?:         boolean
  onSelect?:         () => void
  className?:        string
}

export function VehicleCard({
  name,
  description,
  icon         = '🚗',
  passengerCapacity,
  luggageCapacity,
  features     = [],
  minimumPrice,
  currency     = 'AED',
  isPopular    = false,
  selected     = false,
  disabled     = false,
  onSelect,
  className    = '',
}: VehicleCardProps) {
  return (
    <button
      onClick={onSelect}
      disabled={disabled}
      type="button"
      className={`
        w-full text-left glass rounded-xl p-5 border transition-all duration-200
        ${selected  ? 'border-gold bg-gold/8 shadow-gold' : 'border-transparent hover:border-gold/30 hover:bg-white/5'}
        ${disabled  ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${selected ? 'bg-gold/20' : 'bg-white/5'}`}>
            {icon}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="font-display text-lg text-sand leading-tight">{name}</h3>
              {isPopular && (
                <span className="text-[10px] bg-gold/20 text-gold border border-gold/30 px-2 py-0.5 rounded-full font-semibold">
                  Popular
                </span>
              )}
            </div>
            {description && (
              <p className="text-sand/50 text-xs leading-snug line-clamp-2">{description}</p>
            )}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-gold font-bold text-lg leading-tight">{currency} {minimumPrice}+</p>
          <p className="text-sand/30 text-xs">from</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span className="text-xs glass px-2 py-1 rounded-full text-sand/60">
          👥 Up to {passengerCapacity}
        </span>
        <span className="text-xs glass px-2 py-1 rounded-full text-sand/60">
          🧳 {luggageCapacity} bags
        </span>
        {features.slice(0, 3).map(f => (
          <span key={f} className="text-xs glass px-2 py-1 rounded-full text-sand/60">
            {f}
          </span>
        ))}
      </div>

      {selected && (
        <div className="mt-3 flex items-center gap-1.5 text-gold text-xs font-semibold">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Selected
        </div>
      )}
    </button>
  )
}
