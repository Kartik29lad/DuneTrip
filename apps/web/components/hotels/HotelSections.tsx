'use client'

import React, { useEffect, useRef } from 'react'
import Image from 'next/image'

interface SectionItem {
  title?: string
  content: string
  image?: string
}

interface Props {
  sections: SectionItem[]
}

export default function HotelSections({ sections }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return
      const scrolled = window.scrollY
      const layers = containerRef.current.querySelectorAll('.parallax-layer')
      layers.forEach((layer: any, i) => {
        const speed = 0.05 * (i + 1)
        layer.style.transform = `translateY(${scrolled * speed}px)`
      })
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  if (!sections || sections.length === 0) return null

  return (
    <div ref={containerRef} className="space-y-48 lg:space-y-64 pt-12 text-prose-container">
      {sections.map((section, index) => {
        const isEven = index % 2 === 0
        
        return (
          <div 
            key={index} 
            className={`group flex flex-col ${
              isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'
            } gap-16 lg:gap-24 items-center`}
          >
            {section.image && (
              <div className="w-full lg:w-7/12 relative aspect-[3/2] overflow-hidden rounded-[2.5rem] shadow-2xl border border-white/5 transition-all duration-700 hover:shadow-gold/10">
                <Image 
                  src={section.image} 
                  alt={section.title || 'Hotel Section'}
                  fill 
                  className="object-cover transition-transform duration-[2s] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-navy/10 group-hover:opacity-0 transition-opacity duration-1000" />
              </div>
            )}
            
            <div className={`w-full ${section.image ? 'lg:w-5/12' : 'lg:w-full'} space-y-8 z-10`}>
              {section.title && (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <h3 className="font-display text-5xl lg:text-6xl text-sand-light leading-tight transition-all duration-700">
                      {section.title}
                    </h3>
                  </div>
                  <div className="w-20 h-px bg-gold/30" />
                </div>
              )}
              <div 
                className="text-prose drop-cap"
                dangerouslySetInnerHTML={{ __html: section.content.replace(/\n/g, '<br />') }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
