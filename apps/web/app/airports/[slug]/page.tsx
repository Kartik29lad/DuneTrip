'use client'

import React, { useMemo } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useAirport } from '@/hooks/useData'
import { SkeletonCard } from '@/components/ui/SkeletonLoader'
import KenBurnsHero from '@/components/ui/KenBurnsHero'
import EditorialTabNav from '@/components/ui/EditorialTabNav'
import EditorialSections from '@/components/ui/EditorialSections'
import HotelMap from '@/components/hotels/HotelMap'
import { Plane, Star, MapPin, Navigation, ArrowRight } from 'lucide-react'

const TABS = [
  { id: 'overview',   label: 'Overview' },
  { id: 'terminals',  label: 'Terminals' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'experience', label: 'Arrival Luxury' },
  { id: 'transfers',  label: 'Transport & Pricing' },
  { id: 'dunetrip',   label: 'DuneTrip Service' },
  { id: 'location',   label: 'Location' },
]

export default function AirportDetailPage() {
  const { slug }                    = useParams() as { slug: string }
  const { airport, loading, error } = useAirport(slug)

  const memoizedTabs = useMemo(() => {
    let list = [...TABS]
    if (!airport?.sections?.length)         list = list.filter(t => t.id !== 'experience')
    if (!airport?.transferHighlights?.length && !airport?.importantNotes) list = list.filter(t => t.id !== 'transfers')
    if (!airport?.dunetripServices?.length) list = list.filter(t => t.id !== 'dunetrip')
    return list
  }, [airport?.sections, airport?.importantNotes, airport?.transferHighlights, airport?.dunetripServices])

  if (loading) return (
    <div className="min-h-screen bg-navy pt-24 px-4 max-w-7xl mx-auto flex flex-col gap-12">
      <div className="h-[60vh] bg-navy-mid animate-pulse rounded-[2.5rem]" />
      <SkeletonCard />
    </div>
  )

  if (error || !airport) return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <div className="text-center">
        <p className="text-sand/50 mb-8 font-display text-2xl">{error ?? 'Airport gateway not found'}</p>
        <Link href="/airports" className="btn-secondary px-8 py-3">← Back to Gateways</Link>
      </div>
    </div>
  )

  // Derived helpers — all fields are now typed on the Airport interface
  const techSpecs      = airport.technicalSpecs   ?? []
  const facilities     = airport.facilities        ?? []
  const transport      = airport.transport         ?? []
  const dunetripSvcs   = airport.dunetripServices  ?? []
  const hasSpecs       = techSpecs.length > 0
  const hasFacilities  = facilities.length > 0
  const hasTransport   = transport.length > 0
  const hasDuneTrip    = dunetripSvcs.length > 0

  return (
    <div className="min-h-screen bg-navy selection:bg-gold/30 selection:text-white">

      {/* ─── 1. Cinematic Hero ─────────────────────── */}
      <KenBurnsHero
        image={airport.coverImage || ''}
        title={airport.name}
        subtitle={(airport as any).shortDescription || `${airport.city}, ${airport.code}`}
        category="International Gateway"
        backLink={{ href: 'back', label: 'Back to Gateways' }}
        isFeatured={true}
      />

      {/* ─── 2. Tab Nav ────────────────────────────── */}
      <EditorialTabNav tabs={memoizedTabs} />

      <main className="max-w-7xl mx-auto px-6 sm:px-12 py-20 lg:py-28 space-y-32 lg:space-y-48">

        {/* ─── 3. Overview ───────────────────────────── */}
        <section id="overview" className="scroll-mt-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="space-y-12">
              <div className="space-y-6">
                <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">The Gateway</p>
                <h2 className="font-display text-5xl lg:text-7xl text-sand-light leading-tight">{airport.name}</h2>
                <div className="w-20 h-px bg-gold/30" />
              </div>
              <p className="text-prose text-sand/80 leading-relaxed">{airport.description}</p>

              {/* Quick stats */}
              <div className="flex gap-12 pt-8 border-t border-white/5">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 text-gold">
                    <Plane className="w-6 h-6" />
                    <span className="font-display text-3xl">{airport.terminals.length}</span>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-sand/40">Active Terminals</span>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 text-gold">
                    <Navigation className="w-6 h-6" />
                    <span className="font-display text-3xl">{airport.code}</span>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-sand/40">IATA Code</span>
                </div>
              </div>

              {/* Technical Specs Table */}
              {hasSpecs && (
                <div className="glass-dark rounded-[1.5rem] border border-white/5 overflow-hidden">
                  <div className="px-6 py-4 border-b border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gold/60">Airport Details</p>
                  </div>
                  <div className="divide-y divide-white/5">
                    {techSpecs.map((spec: { key: string; value: string }, i: number) => (
                      <div key={i} className="grid grid-cols-2 px-6 py-3 hover:bg-white/[0.02] transition-colors">
                        <span className="text-xs text-sand/40 font-medium">{spec.key}</span>
                        <span className="text-xs text-sand font-semibold">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative group rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl lg:translate-x-12 aspect-[4/3]">
              <img
                src={airport.images?.[0] || airport.coverImage || ''}
                alt={airport.name}
                className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent" />
            </div>
          </div>
        </section>

        {/* ─── 4. Terminals ──────────────────────────── */}
        <section id="terminals" className="scroll-mt-32">
          <div className="space-y-16 mb-24 max-w-2xl">
            <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">The Architecture</p>
            <h2 className="font-display text-5xl lg:text-7xl text-sand-light capitalize">Terminal Hubs</h2>
            <div className="w-24 h-px bg-gold/50" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {airport.terminals.map((terminal, i) => (
              <div key={i} className="group p-8 glass-dark rounded-[2rem] border border-white/5 transition-all duration-700 hover:border-gold/20 hover:bg-gold/5 flex flex-col gap-6">
                <div className="w-12 h-12 rounded-2xl bg-gold/5 flex items-center justify-center border border-gold/10 text-gold text-xs font-black">T{i+1}</div>
                <div className="space-y-3">
                  <h3 className="font-display text-2xl text-sand-light">{terminal.name}</h3>
                  <p className="text-sand/50 text-sm leading-relaxed">{terminal.description}</p>
                </div>
                {/* Airlines */}
                {terminal.airlines && (
                  <div className="space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-gold/40">Airlines</p>
                    <p className="text-xs text-sand/60">{terminal.airlines}</p>
                  </div>
                )}
                {/* Facilities */}
                {terminal.facilities && (
                  <div className="space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-gold/40">In-Terminal</p>
                    <p className="text-xs text-sand/60">{terminal.facilities}</p>
                  </div>
                )}
                {/* DuneTrip Pickup Zone */}
                {terminal.pickupZone && (
                  <div className="mt-auto pt-4 border-t border-white/5 space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-gold/60">DuneTrip Pickup Zone</p>
                    <div className="flex items-center gap-2 text-gold">
                      <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                      <p className="text-xs font-semibold">{terminal.pickupZone}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ─── 5. Facilities ─────────────────────────── */}
        {(hasFacilities || hasTransport) && (
          <section id="facilities" className="scroll-mt-32">
            <div className="space-y-16 mb-24 max-w-2xl">
              <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">Ground Operations</p>
              <h2 className="font-display text-5xl lg:text-7xl text-sand-light">Facilities</h2>
              <div className="w-24 h-px bg-gold/50" />
            </div>

            {/* Facility checklist grid */}
            {hasFacilities && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-24">
                {facilities.map((f: { label: string; available: boolean; note?: string }, i: number) => (
                  <div key={i} className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col gap-2 ${f.available ? 'glass-dark border-gold/10 hover:border-gold/30' : 'border-white/5 bg-navy/20 opacity-40'}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${f.available ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-white/20'}`}>
                      {f.available ? '✓' : '×'}
                    </div>
                    <span className="text-xs font-semibold text-sand leading-tight">{f.label}</span>
                    {f.note && <span className="text-[10px] text-sand/30">{f.note}</span>}
                  </div>
                ))}
              </div>
            )}

            {/* Transport connections */}
            {hasTransport && (
              <div className="space-y-6">
                <p className="text-[10px] font-black uppercase tracking-widest text-gold/60">Transport Connections</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {transport.map((t: { type: string; details: string; operatingHours?: string }, i: number) => (
                    <div key={i} className="glass-dark p-6 rounded-2xl border border-white/5 space-y-3">
                      <span className="text-[10px] font-black uppercase tracking-widest text-gold/60">{t.type}</span>
                      <p className="text-sand text-sm font-medium">{t.details}</p>
                      {t.operatingHours && <p className="text-sand/40 text-xs">{t.operatingHours}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ─── 6. Arrival Luxury (Storytelling) ─────── */}
        {airport.sections && airport.sections.length > 0 && (
          <section id="experience" className="scroll-mt-32">
            <div className="space-y-16 mb-24 max-w-2xl">
              <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">The Experience</p>
              <h2 className="font-display text-5xl lg:text-7xl text-sand-light leading-tight">Elite Arrival</h2>
              <div className="w-24 h-px bg-gold/50" />
            </div>
            <EditorialSections sections={airport.sections} />
          </section>
        )}

        {/* ─── 6.5 Transport & Pricing ───────────────── */}
        {(airport.importantNotes || (airport.transferHighlights && airport.transferHighlights.length > 0)) && (
          <section id="transfers" className="scroll-mt-32 space-y-16 lg:space-y-24">
            <div className="space-y-16 max-w-2xl">
              <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">Logistics & Value</p>
              <h2 className="font-display text-5xl lg:text-7xl text-sand-light">Transport & Pricing</h2>
              <div className="w-24 h-px bg-gold/50" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
              {/* Important Notes */}
              {airport.importantNotes && (
                <div className="lg:col-span-5 space-y-8">
                  <div className="glass-dark p-8 lg:p-12 rounded-[2.5rem] border border-gold/20 bg-gold/5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 rounded-full blur-3xl -mr-16 -mt-16 transition-transform group-hover:scale-150 duration-700" />
                    <div className="relative z-10 space-y-6">
                      <div className="flex items-center gap-3 text-gold">
                        <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center border border-gold/20">
                          <span className="text-[10px] font-black italic">!</span>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest">Traveler Advisory</p>
                      </div>
                      <div className="prose-luxury text-sand/70 text-sm leading-relaxed whitespace-pre-wrap">
                        {airport.importantNotes}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Transfer Table */}
              {(airport.transferHighlights && airport.transferHighlights.length > 0) && (
                <div className="lg:col-span-7 space-y-8">
                  <div className="glass-dark rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl">
                    <div className="px-8 py-6 bg-white/[0.03] border-b border-white/5 flex items-center justify-between">
                       <p className="text-[10px] font-black uppercase tracking-widest text-gold/60">Sample Chauffeur Pricing</p>
                       <span className="text-[10px] px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">Fixed Rates available</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-white/5">
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-sand/30">Destination</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-sand/30">Est. Time</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-sand/30 text-right">Start Rate</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {(airport.transferHighlights || []).map((row: any, i: number) => (
                            <tr key={i} className="hover:bg-white/[0.02] transition-colors group">
                              <td className="px-8 py-5 text-sm font-semibold text-sand-light group-hover:text-gold transition-colors">{row.destination}</td>
                              <td className="px-8 py-5 text-xs text-sand/40">{row.duration}</td>
                              <td className="px-8 py-5 text-sm font-bold text-sand text-right">{row.price}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="p-6 bg-white/[0.01] text-center border-t border-white/5">
                       <p className="text-[10px] text-sand/20 italic">Pricing based on Business Class fleet selection. Surcharges apply for Night/Holiday services.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ─── 7. DuneTrip Service ───────────────────── */}
        {hasDuneTrip && (
          <section id="dunetrip" className="scroll-mt-32">
            <div className="glass-gold p-12 lg:p-20 rounded-[3rem] border border-gold/20 relative overflow-hidden">
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                <div className="space-y-8">
                  <div className="space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gold/70">Premium Concierge</p>
                    <h2 className="font-display text-4xl lg:text-5xl text-sand leading-tight">DuneTrip at {airport.code}</h2>
                  </div>
                  <p className="text-sand/60 font-light leading-relaxed">
                    Our chauffeurs are stationed at every terminal, equipped with real-time flight tracking and a dedicated meet & greet service.
                  </p>
                  <Link
                    href={`/transfers/book?type=airport&from=${airport.code}`}
                    className="btn-primary inline-flex items-center gap-3 px-8 py-4 group"
                  >
                    <span className="font-black text-[10px] tracking-widest uppercase">Request Chauffeur</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {dunetripSvcs.map((s: { label: string; detail: string }, i: number) => (
                    <div key={i} className="glass-dark p-5 rounded-2xl border border-white/5">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-gold" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-gold/70">{s.label}</span>
                      </div>
                      <p className="text-sand/70 text-xs leading-relaxed">{s.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ─── 8. Amenities Grid (legacy fallback) ───── */}
        {airport.amenities.length > 0 && (
          <section id="amenities" className="scroll-mt-32">
            <div className="space-y-4 mb-16 max-w-2xl">
              <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">Global Standards</p>
              <h2 className="font-display text-5xl text-sand-light">World-Class Amenities</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {airport.amenities.map((amenity, i) => (
                <div key={i} className="p-6 glass-dark rounded-2xl border border-white/5 hover:border-gold/20 transition-all duration-300 flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-emerald-400 text-[9px] font-bold">✓</span>
                  </div>
                  <span className="text-sand text-xs font-semibold">{amenity}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ─── 9. Location & Map ─────────────────────── */}
        <section id="location" className="scroll-mt-32 space-y-16">
          <div className="flex flex-col lg:flex-row justify-between items-end gap-12">
            <div className="space-y-6 lg:w-1/2">
              <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">The Journey</p>
              <h2 className="font-display text-5xl lg:text-7xl text-sand-light leading-tight">Location</h2>
              <p className="text-prose text-sand/60 font-light">
                Positioned as a central pillar of Dubai's global connectivity, {airport.name} serves as the primary link between the city and the international stage.
              </p>
              {airport.location.address && (
                <div className="flex items-center gap-3 text-sand/70 pt-4">
                  <MapPin className="w-4 h-4 text-gold flex-shrink-0" />
                  <span className="text-sm">{airport.location.address}</span>
                </div>
              )}
            </div>
            <div className="w-full lg:w-1/3">
              <div className="glass-dark p-10 rounded-[2.5rem] border border-white/10 space-y-6">
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gold/60">Seamless Connectivity</p>
                  <p className="font-display text-3xl text-sand">Final Mile Luxury</p>
                </div>
                <p className="text-sand/50 text-sm font-light">Secure your private chauffeur from Terminal Arrivals directly to your hotel.</p>
                <Link
                  href={`/transfers/book?type=airport&from=${airport.code}`}
                  className="btn-primary w-full py-4 flex items-center justify-center gap-3 group"
                >
                  <span className="font-black text-[10px] tracking-widest uppercase">Book Transfer</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>

          <div className="h-[500px] w-full rounded-[3rem] overflow-hidden border border-white/5 shadow-inner-2xl">
            <HotelMap
              hotelName={airport.name}
              address={airport.location.address}
              coordinates={airport.location.coordinates}
              distanceFromAirport={0}
            />
          </div>
        </section>

      </main>
    </div>
  )
}
