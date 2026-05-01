'use client'

import React from 'react'
import Link from 'next/link'
import { useAirports } from '@/hooks/useData'
import { SkeletonCard } from '@/components/ui/SkeletonLoader'
import { Plane, MapPin, ChevronRight, Globe } from 'lucide-react'

export default function AirportsPage() {
  const { airports, loading, error } = useAirports()

  if (loading) return (
    <div className="min-h-screen bg-navy pt-32 px-6 max-w-7xl mx-auto">
      <div className="space-y-4 mb-16">
        <div className="h-4 w-32 bg-navy-mid animate-pulse rounded" />
        <div className="h-12 w-64 bg-navy-mid animate-pulse rounded" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
      </div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <p className="text-sand/50 font-display text-xl">{error}</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-navy selection:bg-gold/30 selection:text-white pb-32">
      {/* Cinematic Header */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1542296332-2e4473faf563?q=80&w=2000&auto=format&fit=crop" 
            alt="International Gateways" 
            className="w-full h-full object-cover opacity-30 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-navy/80 via-navy/40 to-navy" />
        </div>
        
        <div className="relative z-10 text-center space-y-8 px-6 max-w-4xl">
          <div className="space-y-4">
            <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em] animate-fadeIn">The Arrival Experience</p>
            <h1 className="font-display text-6xl lg:text-8xl text-sand-light leading-tight animate-fadeIn" style={{ animationDelay: '100ms' }}>
              Gateways
            </h1>
          </div>
          <p className="text-sand/60 text-lg lg:text-xl font-light tracking-wide max-w-2xl mx-auto animate-fadeIn" style={{ animationDelay: '200ms' }}>
            Seamless transitions from flight to flagship stay. Explore Dubai’s world-class aviation hubs and elite arrival services.
          </p>
        </div>
      </section>

      {/* Airport Grid */}
      <main className="max-w-7xl mx-auto px-6 sm:px-12 -mt-20 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-12">
          {airports.map((airport, index) => (
            <Link 
              href={`/airports/${airport.slug}`} 
              key={airport._id}
              className="group relative flex flex-col bg-navy-mid/30 backdrop-blur-md rounded-[2.5rem] border border-white/5 overflow-hidden transition-all duration-700 hover:shadow-gold/10 hover:-translate-y-2"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Image Layer */}
              <div className="relative h-72 lg:h-80 overflow-hidden">
                <img 
                  src={airport.coverImage || 'https://images.unsplash.com/photo-1436491865332-7a61a109c055?q=80&w=800&auto=format&fit=crop'} 
                  alt={airport.name}
                  className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy via-transparent to-transparent" />
                
                {/* Airport Code Badge */}
                <div className="absolute top-6 right-6 px-4 py-2 bg-navy/80 backdrop-blur-md border border-white/10 text-white text-xs font-black tracking-widest rounded-xl shadow-lg">
                  {airport.code}
                </div>
                
                {/* Globe Indicator */}
                <div className="absolute bottom-6 left-6 flex items-center gap-2 px-3 py-1 bg-gold/10 backdrop-blur-sm border border-gold/20 text-gold text-[8px] font-black uppercase tracking-widest rounded-full">
                   <Globe className="w-2.5 h-2.5" />
                   <span>International Hub</span>
                </div>
              </div>

              {/* Content Layer */}
              <div className="p-10 flex-1 flex flex-col justify-between space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-gold/40" />
                    <span className="text-sand/40 text-[10px] font-black uppercase tracking-widest">{airport.city}</span>
                  </div>
                  <h3 className="font-display text-4xl text-sand-light capitalize">{airport.name}</h3>
                  <p className="text-sand/40 text-sm line-clamp-2 leading-relaxed font-light">
                    {airport.description || 'Experience the crossroads of the world at this premier aviation gateway.'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-white/5">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <Plane className="w-4 h-4 text-gold/60" />
                      <span className="text-sand text-xs font-bold">{airport.terminals.length} Terminals</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-gold group-hover:gap-4 transition-all duration-500">
                    <span className="text-[10px] font-black uppercase tracking-widest">Explore</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
