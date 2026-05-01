import React from 'react'

export interface BadgeProps {
  children: React.ReactNode
  variant?: 'gold' | 'emerald' | 'blue' | 'red' | 'amber' | 'purple' | 'gray'
  size?:    'sm' | 'md'
  dot?:     boolean
  className?: string
}

const VARIANTS = {
  gold:    'bg-gold/15 text-gold border-gold/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  blue:    'bg-blue-500/15 text-blue-300 border-blue-500/30',
  red:     'bg-red-500/15 text-red-300 border-red-500/30',
  amber:   'bg-amber-500/15 text-amber-300 border-amber-500/30',
  purple:  'bg-purple-500/15 text-purple-300 border-purple-500/30',
  gray:    'bg-white/8 text-sand/60 border-white/15',
}

const SIZES = {
  sm: 'text-[10px] px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
}

export function Badge({
  children,
  variant = 'gold',
  size    = 'md',
  dot     = false,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 rounded-full border font-semibold
        ${VARIANTS[variant]}
        ${SIZES[size]}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
    >
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
          variant === 'emerald' ? 'bg-emerald-400' :
          variant === 'red'     ? 'bg-red-400'     :
          variant === 'amber'   ? 'bg-amber-400'   :
          variant === 'blue'    ? 'bg-blue-400'    :
          'bg-gold'
        }`} />
      )}
      {children}
    </span>
  )
}
