'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useAttractions, Attraction } from '@/hooks/useData'
import { SkeletonGrid } from '@/components/ui/SkeletonLoader'

interface FeaturedAttractionsProps {
  ctaLabel?: string
  ctaHref?: string
}

const CATEGORY_COLORS: Record<string, string> = {
  adventure: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  cultural: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  shopping: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
  dining: 'bg-red-500/20 text-red-300 border-red-500/30',
  landmark: 'bg-gold/15 text-gold border-gold/30',
  entertainment: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  beach: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  nature: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
}

function AttractionCard({ attraction }: { attraction: Attraction }) {
  const colorClass = CATEGORY_COLORS[attraction.category] ?? CATEGORY_COLORS.landmark

  return (
    <Link href={`/attractions/${attraction.slug}`} className="group block">
      <div className="glass rounded-xl2 overflow-hidden hover:border-gold/40 hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1">
        <div className="relative h-48 overflow-hidden bg-navy-mid">
          {attraction.coverImage ? (
            <Image
              src={attraction.coverImage}
              alt={attraction.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-navy-mid to-navy flex items-center justify-center">
              <span className="text-4xl opacity-40">🗺️</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-transparent" />
          <div className="absolute top-3 left-3">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${colorClass}`}>
              {attraction.category}
            </span>
          </div>
          {attraction.admissionFee?.adult !== undefined && (
            <div className="absolute bottom-3 right-3">
              <span className="glass text-gold text-xs font-semibold px-2.5 py-1 rounded-full border-gold/30">
                {attraction.admissionFee.adult === 0 ? 'Free Entry' : `AED ${attraction.admissionFee.adult}`}
              </span>
            </div>
          )}
        </div>

        <div className="p-5">
          <h3 className="font-display text-lg text-sand group-hover:text-gold transition-colors mb-1 leading-snug">
            {attraction.name}
          </h3>
          <p className="text-sand/50 text-xs mb-3">
            📍 {attraction.location.area} · {attraction.duration && `⏱ ${attraction.duration}`}
          </p>
          <p className="text-sand/60 text-sm line-clamp-2 mb-4 leading-relaxed">
            {attraction.shortDescription}
          </p>

          <div className="flex items-center justify-between">
            {attraction.transferPrice && (
              <span className="text-xs text-sand/40">
                Transfer from <span className="text-gold font-medium">AED {attraction.transferPrice}</span>
              </span>
            )}
            <span className="text-gold text-sm font-medium group-hover:underline underline-offset-2 ml-auto">
              Explore →
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default function FeaturedAttractions({
  ctaLabel = 'Explore All Attractions',
  ctaHref = '/attractions',
}: FeaturedAttractionsProps) {
  const { data: attractions, loading, error } = useAttractions({ featured: 'true', limit: 6 })

  if (loading) return <SkeletonGrid count={6} />
  if (error) return <div className="text-center py-12 text-sand/40">Unable to load attractions.</div>

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {attractions.map(attraction => <AttractionCard key={attraction._id} attraction={attraction} />)}
      </div>
      <div className="text-center mt-10">
        <Link href={ctaHref} className="btn-secondary px-8 py-3 inline-flex items-center gap-2">
          {ctaLabel}
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>
      </div>
    </>
  )
}
