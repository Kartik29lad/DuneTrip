'use client'

import { useMemo } from 'react'

interface RadarBlip {
  _id: string
  name?: string
  status?: string
  rating?: number
  vehicle?: string
  plate?: string
  x: number
  y: number
  ref?: string
  pickup?: string
  time?: string
  type: 'driver' | 'booking'
}

export default function SmartDispatchHUD({ item, onDispatch }: { item: RadarBlip | null; onDispatch: (id: string) => void }) {
  const isDriver = item?.type === 'driver'

  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6 border border-white/5 bg-white/[0.01] rounded-2xl">
        <div className="w-12 h-12 rounded-full border border-gold/10 flex items-center justify-center opacity-20 mb-3">
          <svg className="w-5 h-5 text-gold animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gold/20">Awaiting Target Selection</p>
        <p className="text-[9px] text-sand/10 mt-1 uppercase font-mono tracking-tighter">Scanning for Fleet Transponders...</p>
      </div>
    )
  }

  return (
    <div className="group relative glass rounded-2xl border-white/10 p-5 shadow-2xl transition-all duration-500 hover:border-gold/30">
      {/* Glow Effect */}
      <div className={`absolute inset-0 rounded-2xl blur-[40px] opacity-10 transition-opacity -z-10 ${isDriver ? 'bg-emerald-500' : 'bg-rose-500'}`} />

      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
        <div>
          <p className="text-[9px] font-black text-gold/60 uppercase tracking-[0.2em]">
            {isDriver ? 'Driver Transponder' : 'Incoming Booking'}
          </p>
          <h3 className="text-lg font-display text-sand leading-none mt-1">
            {isDriver ? item.name : `#${item.ref}`}
          </h3>
        </div>
        <div className={`px-2 py-1 rounded text-[8px] font-black uppercase border tracking-widest ${isDriver ? 'bg-emerald-400/10 border-emerald-400/20 text-emerald-400' : 'bg-rose-400/10 border-rose-400/20 text-rose-400'}`}>
          {isDriver ? item.status : 'UNASSIGNED'}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="space-y-3 mb-6">
        {isDriver ? (
          <>
            <div className="flex justify-between items-center bg-white/[0.02] p-2 rounded-lg border border-white/5">
               <span className="text-[10px] text-sand/40 font-bold uppercase">Vehicle</span>
               <span className="text-[10px] text-sand font-mono tracking-widest">{item.plate}</span>
            </div>
            <div className="flex justify-between items-center bg-white/[0.02] p-2 rounded-lg border border-white/5">
               <span className="text-[10px] text-sand/40 font-bold uppercase">Rating</span>
               <span className="text-[10px] text-gold font-bold">★ {item.rating?.toFixed(1)}</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-between items-center bg-white/[0.02] p-2 rounded-lg border border-white/5">
               <span className="text-[10px] text-sand/40 font-bold uppercase">Pickup</span>
               <span className="text-[10px] text-sand font-bold truncate max-w-[120px]">{item.pickup}</span>
            </div>
            <div className="flex justify-between items-center bg-white/[0.02] p-2 rounded-lg border border-white/5">
               <span className="text-[10px] text-sand/40 font-bold uppercase">Pickup Time</span>
               <span className="text-[10px] text-rose-400 font-bold font-mono tracking-tighter">
                  {new Date(item.time!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
               </span>
            </div>
          </>
        )}
      </div>

      {/* Action Button */}
      {isDriver ? (
        <button className="w-full py-2.5 rounded-xl bg-gold text-navy-dark text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-gold/20 hover:scale-[1.02] hover:shadow-gold/40 transition-all">
          Communicate Target
        </button>
      ) : (
        <button 
          onClick={() => onDispatch(item._id)}
          className="w-full py-2.5 rounded-xl bg-rose-500 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-rose-500/20 hover:scale-[1.02] hover:shadow-rose-500/40 transition-all group/btn"
        >
          <span className="group-hover/btn:animate-pulse">Execute Dispatch</span>
        </button>
      )}

      {/* Telemetry Footer */}
      <div className="mt-4 pt-3 border-t border-white/5 text-center">
         <p className="text-[8px] font-mono text-sand/20 tracking-tighter uppercase italic">
            Telemetry Sig: {item._id.substring(18)} · RELAY: DUBAI-CENTRAL
         </p>
      </div>
    </div>
  )
}
