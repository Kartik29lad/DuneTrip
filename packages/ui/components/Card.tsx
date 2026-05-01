import React, { HTMLAttributes } from 'react'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'glass' | 'dark' | 'gold'
  padding?: 'sm' | 'md' | 'lg' | 'none'
  hoverable?: boolean
}

const VARIANTS = {
  glass: 'glass',
  dark:  'glass-dark',
  gold:  'glass border-gold/30 bg-gold/5',
}

const PADDINGS = {
  none: '',
  sm:   'p-4',
  md:   'p-6',
  lg:   'p-8',
}

export function Card({
  variant   = 'glass',
  padding   = 'md',
  hoverable = false,
  children,
  className = '',
  ...rest
}: CardProps) {
  return (
    <div
      className={`
        rounded-xl2
        ${VARIANTS[variant]}
        ${PADDINGS[padding]}
        ${hoverable ? 'hover:border-gold/40 hover:shadow-card-hover transition-all duration-300 hover:-translate-y-0.5 cursor-pointer' : ''}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
      {...rest}
    >
      {children}
    </div>
  )
}
