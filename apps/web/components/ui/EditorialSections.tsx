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

/**
 * EditorialSections - A premium, asymmetric storytelling grid.
 * Features parallax-enabled image layers and cinematic content transitions.
 */
export default function EditorialSections({ sections }: Props) {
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
    <div ref={containerRef} className="space-y-48 lg:space-y-72 pt-12">
      {sections.map((section, index) => {
        const isEven = index % 2 === 0
        
        return (
          <div 
            key={index} 
            className={`group flex flex-col ${
              isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'
            } gap-16 lg:gap-32 items-center`}
          >
            {/* Cinematic Image Layer */}
            {section.image && (
              <div className="w-full lg:w-7/12 relative aspect-[16/9] lg:aspect-[3/2] overflow-hidden rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/5 transition-all duration-700 hover:shadow-gold/10 lg:parallax-layer">
                <Image 
                  src={section.image} 
                  alt={section.title || 'Editorial Section'}
                  fill 
                  className="object-cover transition-transform duration-[2.5s] group-hover:scale-110 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
              </div>
            )}
            
            {/* Content Layer */}
            <div className={`w-full ${section.image ? 'lg:w-5/12' : 'lg:w-full'} space-y-10 z-10 p-4 lg:p-0`}>
              {section.title && (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <h3 className="font-display text-5xl lg:text-7xl text-sand-light leading-tight transition-all duration-700 group-hover:text-gold/90">
                      {section.title}
                    </h3>
                  </div>
                  <div className="w-24 h-px bg-gradient-to-r from-gold/50 to-transparent" />
                </div>
              )}
              <div 
                className="text-prose drop-cap text-lg lg:text-xl font-light tracking-wide text-sand/80"
                dangerouslySetInnerHTML={{ 
                  __html: section.content.replace(/\n/g, '<br />') 
                }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
