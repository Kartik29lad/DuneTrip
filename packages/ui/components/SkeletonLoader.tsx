import React from 'react'

export interface SkeletonProps {
  className?: string
}

export function SkeletonLine({ className = '' }: SkeletonProps) {
  return <div className={`skeleton h-4 rounded ${className}`} />
}

export function SkeletonCard({ className = '' }: SkeletonProps) {
  return (
    <div className={`glass rounded-xl2 overflow-hidden ${className}`}>
      <div className="skeleton h-48 rounded-none" />
      <div className="p-5 space-y-3">
        <SkeletonLine className="w-3/4 h-5" />
        <SkeletonLine className="w-full" />
        <SkeletonLine className="w-2/3" />
        <div className="flex gap-2 pt-1">
          <SkeletonLine className="w-16 h-6 rounded-full" />
          <SkeletonLine className="w-20 h-6 rounded-full" />
        </div>
      </div>
    </div>
  )
}

export function SkeletonGrid({
  count = 6,
  cols  = 3,
  className = '',
}: { count?: number; cols?: number; className?: string }) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 ${cols >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-6 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}

export function SkeletonText({
  lines     = 3,
  className = '',
}: { lines?: number; className?: string }) {
  const widths = ['w-full', 'w-5/6', 'w-4/5', 'w-2/3', 'w-3/4', 'w-1/2']
  return (
    <div className={`space-y-2.5 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonLine key={i} className={widths[i % widths.length]} />
      ))}
    </div>
  )
}

export function SkeletonAvatar({ size = 40 }: { size?: number }) {
  return (
    <div
      className="skeleton rounded-full flex-shrink-0"
      style={{ width: size, height: size }}
    />
  )
}

export function SkeletonBookingCard({ className = '' }: SkeletonProps) {
  return (
    <div className={`glass rounded-xl p-5 space-y-4 ${className}`}>
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <SkeletonLine className="w-28 h-4" />
          <SkeletonLine className="w-44 h-6" />
        </div>
        <SkeletonLine className="w-24 h-7 rounded-full ml-4" />
      </div>
      <div className="flex gap-4">
        <SkeletonLine className="w-32 h-4" />
        <SkeletonLine className="w-24 h-4" />
      </div>
      <div className="h-px bg-gold/10" />
      <div className="flex items-center justify-between">
        <SkeletonLine className="w-20 h-8" />
        <SkeletonLine className="w-28 h-9 rounded-xl" />
      </div>
    </div>
  )
}

/** Default export: generic skeleton block */
export default function SkeletonLoader({ className = '' }: SkeletonProps) {
  return <div className={`skeleton rounded-xl ${className}`} />
}
