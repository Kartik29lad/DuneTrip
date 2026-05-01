'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import ScrollReveal from './ScrollReveal'

interface Props {
  image: string
  title: string
  subtitle?: string
  category?: string
  backLink?: { href: string; label: string }
  isFeatured?: boolean
}

export default function KenBurnsHero({ 
  image, 
  title, 
  subtitle, 
  category, 
  backLink,
  isFeatured 
}: Props) {
  const router = useRouter()

  const handleBack = (e: React.MouseEvent) => {
    if (backLink?.href === 'back') {
      e.preventDefault()
      router.back()
    }
  }

  return (
    <div className="relative h-[68vh] min-h-[520px] overflow-hidden group isolate">
      {image ? (
        <Image 
          src={image} 
          alt={title} 
          fill 
          className="object-cover transition-transform duration-1000 animate-ken-burns" 
          priority 
        />
      ) : (
        <div className="w-full h-full bg-navy-mid flex items-center justify-center text-6xl opacity-30">✨</div>
      )}
      
      {/* Cinematic Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-navy/40 via-transparent to-navy/90 z-[1]" />
      <div className="absolute inset-0 bg-navy/20 mix-blend-multiply z-[1]" />
      
      {/* Hero Content */}
      <div className="absolute inset-x-0 bottom-12 sm:bottom-16 z-10 px-6 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end">
            <div className="max-w-4xl space-y-4 sm:space-y-5">
              <ScrollReveal delay={180}>
                <div className="flex items-center gap-4 sm:gap-6 text-sand/70 max-w-2xl">
                  <div className="w-10 sm:w-16 h-px bg-gold/40 flex-shrink-0" />
                  <p className="text-[10px] sm:text-xs lg:text-sm font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] leading-relaxed max-w-xl">
                    {subtitle ?? `${category?.replace(/-/g, ' ') ?? 'International Gateway'}`}
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={280}>
                <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-[7rem] text-sand-light leading-[0.88] tracking-tight drop-shadow-[0_20px_50px_rgba(0,0,0,0.7)] max-w-4xl text-balance">
                  {title}
                </h1>
              </ScrollReveal>
            </div>

            <div className="rounded-[2rem] border border-white/5 bg-navy/10 backdrop-blur-md px-4 py-4 sm:px-5 sm:py-5 shadow-[0_20px_50px_rgba(0,0,0,0.18)] flex flex-col items-start lg:items-end gap-3 sm:gap-4 lg:pb-2">
              {backLink && (
                <ScrollReveal delay={220}>
                  <Link 
                    href={backLink.href === 'back' ? '#' : backLink.href} 
                    onClick={handleBack}
                    className="glass group/btn text-sand/65 hover:text-sand px-5 sm:px-6 py-3 rounded-2xl text-[10px] transition-all hover:bg-gold/10 inline-flex items-center gap-3 font-black tracking-[0.28em] border border-gold/10 hover:border-gold/30 uppercase group-hover:translate-x-1 w-fit"
                  >
                    <ArrowLeft className="w-4 h-4 transition-transform group-hover/btn:-translate-x-1 font-bold" />
                    <span>{backLink.label}</span>
                  </Link>
                </ScrollReveal>
              )}

              <div className="flex flex-col items-start lg:items-end gap-3 sm:gap-4 w-full">
                {category && (
                  <ScrollReveal delay={300}>
                    <span className="bg-gold/10 backdrop-blur-md text-gold text-[10px] font-black px-4 sm:px-5 py-2 rounded-full uppercase tracking-[0.34em] sm:tracking-[0.4em] border border-gold/30 inline-flex w-fit">
                      {category.replace(/-/g, ' ')}
                    </span>
                  </ScrollReveal>
                )}
                {isFeatured && (
                  <ScrollReveal delay={360}>
                    <div className="bg-gold text-navy px-3.5 sm:px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.18em] sm:tracking-[0.2em] flex items-center gap-2 shadow-2xl animate-pulse-gold w-fit">
                      <span className="text-xs">✦</span> Featured
                    </div>
                  </ScrollReveal>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-layered Side and Bottom Vignette */}
      <div className="absolute inset-x-0 bottom-0 h-96 bg-gradient-to-t from-navy via-navy/60 to-transparent z-[2]" />
      <div className="absolute inset-y-0 left-0 w-64 bg-gradient-to-r from-navy/40 to-transparent z-[2]" />
    </div>
  )
}
