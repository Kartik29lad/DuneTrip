'use client'

import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

interface DrawerProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  footer?: React.ReactNode
  width?: string
}

export default function Drawer({
  isOpen,
  onClose,
  title,
  children,
  footer,
  width = 'max-w-xl'
}: DrawerProps) {
  const [mounted, setMounted] = useState(false)
  const [shouldRender, setShouldRender] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true)
      document.body.style.overflow = 'hidden'
    } else {
      const timer = setTimeout(() => {
        setShouldRender(false)
        document.body.style.overflow = ''
      }, 3000) // Match transition duration
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  if (!mounted || (!isOpen && !shouldRender)) return null

  return createPortal(
    <div className={`fixed inset-0 z-[100] flex justify-end overflow-hidden ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}>
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-500 ease-in-out ${isOpen ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />

      {/* Drawer Content */}
      <div 
        className={`relative w-full ${width} glass-dark flex flex-col shadow-2xl transition-transform duration-500 ease-in-out border-l border-gold/15 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gold/10">
          <div>
            {title && <h2 className="text-xl font-display text-sand">{title}</h2>}
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl border border-white/5 text-sand/40 hover:text-gold hover:border-gold/30 transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="p-6 border-t border-gold/10 bg-navy/50">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}
