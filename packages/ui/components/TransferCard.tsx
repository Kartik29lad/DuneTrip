import React from 'react'

export interface TransferCardProps {
  bookingRef:  string
  status:      string
  from:        string
  to:          string
  pickupTime:  string
  price:       number
  currency?:   string
  vehicle?:    string
  passengers?: number
  onClick?:    () => void
  className?:  string
}

const STATUS_STYLES: Record<string, string> = {
  scheduled:       'badge-scheduled',
  driver_assigned: 'badge-driver_assigned',
  driver_arriving: 'badge-driver_arriving',
  in_progress:     'badge-in_progress',
  completed:       'badge-completed',
  cancelled:       'badge-cancelled',
}

const STATUS_ICONS: Record<string, string> = {
  scheduled:       '🕐',
  driver_assigned: '🧑‍✈️',
  driver_arriving: '🚗',
  in_progress:     '🛣️',
  completed:       '✅',
  cancelled:       '❌',
}

export function TransferCard({
  bookingRef,
  status,
  from,
  to,
  pickupTime,
  price,
  currency   = 'AED',
  vehicle,
  passengers = 1,
  onClick,
  className  = '',
}: TransferCardProps) {
  const formatted = new Date(pickupTime).toLocaleString('en-AE', {
    month:  'short',
    day:    'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  })

  return (
    <div
      onClick={onClick}
      className={`glass rounded-xl border border-gold/10 p-5 transition-all duration-200
        ${onClick ? 'cursor-pointer hover:border-gold/30 hover:bg-white/3' : ''}
        ${className}
      `.trim()}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-sand/40 text-[10px] uppercase tracking-widest mb-0.5">Booking</p>
          <p className="font-display text-lg text-gold tracking-wider">{bookingRef}</p>
        </div>
        <span className={`text-xs px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${STATUS_STYLES[status] ?? 'badge-scheduled'}`}>
          <span>{STATUS_ICONS[status] ?? '🕐'}</span>
          <span className="capitalize">{status.replace(/_/g, ' ')}</span>
        </span>
      </div>

      {/* Route */}
      <div className="space-y-2 mb-4">
        <div className="flex items-start gap-2.5">
          <div className="w-2 h-2 rounded-full bg-gold mt-1.5 flex-shrink-0" />
          <p className="text-sand/80 text-sm leading-snug">{from}</p>
        </div>
        <div className="ml-1 border-l border-dashed border-gold/20 h-4 pl-1" />
        <div className="flex items-start gap-2.5">
          <div className="w-2 h-2 rounded-full bg-gold/50 mt-1.5 flex-shrink-0" />
          <p className="text-sand/80 text-sm leading-snug">{to}</p>
        </div>
      </div>

      {/* Meta */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-sand/40">
          <span>📅 {formatted}</span>
          {passengers > 0 && <span>👥 {passengers}</span>}
          {vehicle && <span className="hidden sm:inline">🚗 {vehicle}</span>}
        </div>
        <div className="text-right">
          <p className="text-gold font-bold">{currency} {price.toFixed(0)}</p>
        </div>
      </div>
    </div>
  )
}
