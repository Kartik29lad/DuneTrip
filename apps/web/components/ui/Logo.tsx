'use client'

import React from 'react'
import Image from 'next/image'

interface LogoProps {
  customUrl?: string
  className?: string
  iconOnly?: boolean
  light?: boolean
}

export default function Logo({ customUrl, className = '', iconOnly = false, light = false }: LogoProps) {
  // If a custom logo URL is provided by admin, use it
  if (customUrl) {
    return (
      <div className={`relative flex items-center ${className}`}>
        <img 
          src={customUrl} 
          alt="DuneTrip"
          className="h-full w-auto object-contain"
          style={{ maxHeight: '100%' }}
        />
      </div>
    )
  }

  // Fallback to the signature Hand-Coded SVG Dune Logo
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* The Dune Symbol */}
      <svg 
        viewBox="0 0 100 60" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="h-8 w-auto flex-shrink-0"
      >
        {/* Main large dune curve */}
        <path 
          d="M5 45C25 40 45 15 65 35C85 55 95 45 95 45" 
          stroke="url(#logo_grad)" 
          strokeWidth="3.5" 
          strokeLinecap="round" 
        />
        {/* Secondary inner dune curve */}
        <path 
          d="M15 48C30 46 48 30 62 42C76 54 85 48 85 48" 
          stroke="url(#logo_grad)" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          opacity="0.7"
        />
        {/* Detail accent curve */}
        <path 
          d="M30 50C40 49 55 42 65 48" 
          stroke="url(#logo_grad)" 
          strokeWidth="1.5" 
          strokeLinecap="round" 
          opacity="0.4"
        />
        
        <defs>
          <linearGradient id="logo_grad" x1="5" y1="15" x2="95" y2="55" gradientUnits="userSpaceOnUse">
            <stop stopColor="#e4c06e" />
            <stop offset="0.5" stopColor="#c9a84c" />
            <stop offset="1" stopColor="#a07830" />
          </linearGradient>
        </defs>
      </svg>

      {!iconOnly && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-2xl font-semibold tracking-wide" style={{ color: light ? '#f0e6d0' : '#f0e6d0' }}>
            DUNE<span className="text-gold">TRIP</span>
          </span>
          <span className="text-[8px] uppercase tracking-[0.3em] font-medium opacity-40" style={{ color: '#f0e6d0' }}>
            Luxury Desert Experiences
          </span>
        </div>
      )}
    </div>
  )
}
