interface SkeletonProps {
  className?: string
  rows?: number
}

export function SkeletonLine({ className = '' }: { className?: string }) {
  return <div className={`skeleton h-4 rounded ${className}`} />
}

export function SkeletonCard() {
  return (
    <div className="glass rounded-xl2 overflow-hidden animate-pulse">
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

export function SkeletonHero() {
  return (
    <div className="space-y-6 animate-pulse">
      <SkeletonLine className="w-3/4 h-16 mx-auto" />
      <SkeletonLine className="w-1/2 h-6 mx-auto" />
      <div className="glass rounded-xl2 p-6 mt-10 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <SkeletonLine key={i} className="h-12" />
          ))}
        </div>
        <SkeletonLine className="h-12 w-40 ml-auto" />
      </div>
    </div>
  )
}

export function SkeletonGrid({ count = 6, cols = 3 }: { count?: number; cols?: number }) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 ${cols === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-6`}>
      {[...Array(count)].map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}

export function SkeletonBookingCard() {
  return (
    <div className="glass rounded-xl p-5 space-y-4 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <SkeletonLine className="w-32 h-4" />
          <SkeletonLine className="w-48 h-6" />
        </div>
        <SkeletonLine className="w-24 h-7 rounded-full" />
      </div>
      <div className="flex gap-4">
        <SkeletonLine className="w-24 h-4" />
        <SkeletonLine className="w-24 h-4" />
      </div>
      <div className="divider-gold" />
      <div className="flex items-center justify-between">
        <SkeletonLine className="w-20 h-8" />
        <SkeletonLine className="w-28 h-9 rounded-lg" />
      </div>
    </div>
  )
}

export default function SkeletonLoader({ className = '', rows = 3 }: SkeletonProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      {[...Array(rows)].map((_, i) => (
        <SkeletonLine key={i} className={i === 0 ? 'w-full' : i % 2 === 0 ? 'w-4/5' : 'w-2/3'} />
      ))}
    </div>
  )
}
