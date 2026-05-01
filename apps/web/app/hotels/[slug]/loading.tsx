import React from 'react'

export default function HotelLoading() {
  return (
    <div className="min-h-screen bg-navy">
      {/* Hero Skeleton */}
      <div className="relative h-[70vh] min-h-[500px] bg-navy-mid animate-pulse">
        <div className="absolute inset-0 bg-gradient-to-b from-navy/60 via-transparent to-navy/90" />
        <div className="absolute bottom-16 left-6 right-6 max-w-5xl mx-auto space-y-4">
          <div className="flex gap-2">
            <div className="w-20 h-6 bg-gold/20 rounded-full" />
            <div className="w-16 h-6 bg-sand/10 rounded-full" />
          </div>
          <div className="w-2/3 h-16 bg-sand/10 rounded-xl" />
          <div className="w-1/2 h-6 bg-sand/5 rounded-lg" />
        </div>
      </div>

      {/* Tab Nav Skeleton */}
      <div className="sticky top-0 z-40 w-full bg-navy/80 border-b border-gold/10 py-4">
        <div className="max-w-5xl mx-auto px-4 flex gap-8">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="w-20 h-4 bg-sand/10 rounded-full" />
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-12">
            <div className="h-64 bg-navy/40 border border-gold/10 rounded-2xl animate-pulse" />
            <div className="h-96 bg-navy/40 border border-gold/10 rounded-2xl animate-pulse" />
            <div className="h-48 bg-navy/40 border border-gold/10 rounded-2xl animate-pulse" />
          </div>
          <div className="space-y-6">
            <div className="h-80 bg-navy/40 border border-gold/20 rounded-2xl animate-pulse" />
            <div className="h-40 bg-navy/40 border border-gold/10 rounded-2xl animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  )
}
