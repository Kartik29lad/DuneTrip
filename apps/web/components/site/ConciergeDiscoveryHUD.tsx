'use client'

import { useState } from 'react'

const AREAS = [
  'All Areas', 'Downtown Dubai', 'Dubai Marina', 'Palm Jumeirah', 
  'JBR', 'DIFC', 'Jumeirah Beach', 'Business Bay'
]

interface SearchState {
  area: string
  search: string
  sortBy: 'recommended' | 'price' | 'rating' | 'distance'
}

interface HUDProps {
  onFilter: (state: SearchState) => void
  initialArea?: string
  showDistanceOption?: boolean
}

export default function ConciergeDiscoveryHUD({ onFilter, initialArea = 'All Areas', showDistanceOption = false }: HUDProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [state, setState] = useState<SearchState>({
    area: initialArea,
    search: '',
    sortBy: 'recommended'
  })

  const update = (next: Partial<SearchState>) => {
    const newState = { ...state, ...next }
    setState(newState)
    onFilter(newState)
  }

  return (
    <div className="relative z-40">
      {/* Search Bar - Main Trigger */}
      <div className="glass-dark rounded-2xl p-2 border-gold/10 flex items-center gap-2 max-w-2xl mx-auto shadow-2xl">
        <div className="flex-1 relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gold/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Search by name or experience..." 
            className="w-full bg-transparent border-none focus:ring-0 text-sm text-sand placeholder-sand/20 pl-11 py-3"
            value={state.search}
            onChange={e => update({ search: e.target.value })}
          />
        </div>
        
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all
            ${isOpen ? 'bg-gold text-navy' : 'bg-gold/10 text-gold hover:bg-gold/20 border border-gold/20'}`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          {isOpen ? 'Close' : 'Filters'}
        </button>
      </div>

      {/* Expanded Filters Overlay */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-4 animate-fadeDown">
          <div className="glass-dark border-gold/10 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Area Distribution */}
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-gold/60 ml-1">Destination Area</label>
                <div className="flex flex-wrap gap-2">
                  {AREAS.map(a => (
                    <button
                      key={a}
                      onClick={() => update({ area: a })}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border
                        ${state.area === a 
                          ? 'bg-gold/20 border-gold/40 text-gold' 
                          : 'bg-white/[0.02] border-white/5 text-sand/40 hover:text-sand/80 hover:border-white/10'}`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sorting HUD */}
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-gold/60 ml-1">Prioritize Results</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'recommended', label: 'Top Recommended' },
                    { id: 'rating', label: 'Guest Rating' },
                    ...(showDistanceOption ? [{ id: 'distance', label: 'Nearest to Stay' }] : []),
                    { id: 'price', label: 'Price Range' },
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => update({ sortBy: opt.id as any })}
                      className={`px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-left border
                        ${state.sortBy === opt.id 
                          ? 'bg-white/10 border-gold/40 text-sand shadow-lg shadow-gold/5' 
                          : 'bg-white/[0.02] border-white/5 text-sand/30 hover:border-white/10'}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Tactical Status Footer */}
            <div className="pt-6 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex flex-col">
                  <span className="text-[9px] font-black uppercase text-sand/30 tracking-tighter">Current Area</span>
                  <span className="text-xs font-bold text-gold">{state.area}</span>
                </div>
                <div className="w-px h-6 bg-white/5" />
                <div className="flex flex-col">
                  <span className="text-[9px] font-black uppercase text-sand/30 tracking-tighter">Results Optimization</span>
                  <span className="text-xs font-bold text-sand/60 capitalize">{state.sortBy}</span>
                </div>
              </div>
              <button 
                onClick={() => {
                  const reset = { area: 'All Areas', search: '', sortBy: 'recommended' as const }
                  setState(reset)
                  onFilter(reset)
                  setIsOpen(false)
                }}
                className="text-[10px] font-black uppercase tracking-widest text-sand/20 hover:text-rose-400 transition-colors"
              >
                Reset Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
