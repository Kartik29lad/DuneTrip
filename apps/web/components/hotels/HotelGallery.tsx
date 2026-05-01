'use client'

import { useState, useCallback, useEffect } from 'react'
import Image from 'next/image'

interface GalleryItem {
  url: string
  alt?: string
  isVisible?: boolean
  sortOrder?: number
}

interface Props {
  items: GalleryItem[]
  hotelName: string
}

export default function HotelGallery({ items, hotelName }: Props) {
  const [selectedImage, setSelectedImage] = useState<number | null>(null)
  
  const visibleItems = (items || [])
    .filter(item => item.isVisible !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))

  const handlePrev = useCallback(() => {
    setSelectedImage(prev => (prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length))
  }, [visibleItems.length])

  const handleNext = useCallback(() => {
    setSelectedImage(prev => (prev === null ? null : (prev + 1) % visibleItems.length))
  }, [visibleItems.length])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedImage === null) return
      if (e.key === 'ArrowLeft') handlePrev()
      if (e.key === 'ArrowRight') handleNext()
      if (e.key === 'Escape') setSelectedImage(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedImage, handlePrev, handleNext])

  if (visibleItems.length === 0) return null

  return (
    <div id="gallery" className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6 flex-1">
          <h2 className="font-display text-4xl text-sand-light tracking-wide whitespace-nowrap">Gallery</h2>
          <div className="w-full h-px bg-gold/10" />
        </div>
        <span className="ml-6 text-sand/40 text-[10px] tracking-luxury">{visibleItems.length} curated frames</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[200px]">
        {visibleItems.map((item, index) => {
          // Create an artistic masonry-like feel
          const isFeatured = index % 7 === 0;
          const isWide = index % 7 === 3;
          
          return (
            <div 
              key={index} 
              className={`group relative rounded-3xl overflow-hidden cursor-zoom-in transition-all duration-700 hover:shadow-2xl hover:shadow-gold/10 ${
                isFeatured ? 'md:col-span-2 md:row-span-2' : isWide ? 'md:col-span-2' : ''
              }`}
              onClick={() => setSelectedImage(index)}
            >
              <Image 
                src={item.url} 
                alt={item.alt || `${hotelName} ${index + 1}`}
                fill 
                className="object-cover transition-transform duration-1000 scale-105 group-hover:scale-100"
              />
              <div className="absolute inset-0 bg-navy/20 group-hover:opacity-0 transition-opacity duration-700" />
              
              {/* Subtle Overlay on Hover */}
              <div className="absolute inset-0 flex items-end p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-t from-navy/80 via-transparent to-transparent">
                <p className="text-sand/80 text-[10px] tracking-luxury">
                  {item.alt || 'View Frame'}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lightbox */}
      {selectedImage !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/98 backdrop-blur-2xl animate-fadeUp">
          <button 
            onClick={() => setSelectedImage(null)}
            className="absolute top-8 right-8 w-12 h-12 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-sand/50 hover:text-sand hover:bg-white/10 text-2xl transition-all z-[110]"
          >
            &times;
          </button>
          
          <button 
            onClick={(e) => { e.stopPropagation(); handlePrev(); }}
            className="absolute left-8 top-1/2 -translate-y-1/2 w-14 h-14 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-sand/50 hover:text-gold hover:bg-gold/10 transition-all z-[110]"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" /></svg>
          </button>
          
          <button 
            onClick={(e) => { e.stopPropagation(); handleNext(); }}
            className="absolute right-8 top-1/2 -translate-y-1/2 w-14 h-14 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-sand/50 hover:text-gold hover:bg-gold/10 transition-all z-[110]"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" /></svg>
          </button>

          <div className="relative w-full h-full max-w-7xl max-h-[85vh] flex flex-col items-center justify-center p-8">
            <div className="relative w-full h-full drop-shadow-2xl">
              <Image 
                src={visibleItems[selectedImage].url} 
                alt={visibleItems[selectedImage].alt || `${hotelName} ${selectedImage + 1}`}
                fill 
                className="object-contain"
                priority
              />
            </div>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center space-y-2">
              {visibleItems[selectedImage].alt && (
                <p className="text-sand-light text-lg font-display tracking-wide">{visibleItems[selectedImage].alt}</p>
              )}
              <p className="text-[10px] tracking-[0.3em] font-bold text-gold uppercase opacity-60">
                {selectedImage + 1} / {visibleItems.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
