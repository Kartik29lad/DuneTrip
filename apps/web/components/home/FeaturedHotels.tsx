'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useHotels, Hotel } from '@/hooks/useData'
import { SkeletonGrid } from '@/components/ui/SkeletonLoader'

interface FeaturedHotelsProps {
  ctaLabel?: string
  ctaHref?: string
}

function StarRating({ stars }: { stars: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[...Array(Math.min(stars, 5))].map((_, i) => (
        <svg key={i} className="w-3 h-3 text-gold fill-gold" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      {stars > 5 && <span className="text-gold text-xs ml-0.5">+{stars - 5}</span>}
    </div>
  )
}

function HotelCard({ hotel }: { hotel: Hotel }) {
  return (
    <Link href={`/hotels/${hotel.slug}`} className="group block">
      <div className="glass rounded-xl2 overflow-hidden hover:border-gold/40 hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1">
        <div className="relative h-48 overflow-hidden bg-navy-mid">
          {hotel.coverImage ? (
            <Image
              src={hotel.coverImage}
              alt={hotel.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-navy-mid to-navy flex items-center justify-center">
              <span className="text-4xl opacity-40">🏨</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-transparent" />
          <div className="absolute top-3 right-3">
            <span className="glass text-gold text-xs font-semibold px-2.5 py-1 rounded-full border-gold/30">
              {hotel.category.replace('-', ' ')}
            </span>
          </div>
          {hotel.transferPrice && (
            <div className="absolute bottom-3 left-3">
              <span className="bg-gold text-navy text-xs font-bold px-2.5 py-1 rounded-full">
                From AED {hotel.transferPrice}
              </span>
            </div>
          )}
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="font-display text-lg text-sand group-hover:text-gold transition-colors leading-snug">
              {hotel.name}
            </h3>
            <StarRating stars={hotel.stars} />
          </div>

          <p className="text-sand/50 text-xs mb-3">
            📍 {hotel.location.area}, {hotel.location.city}
          </p>

          <p className="text-sand/60 text-sm leading-relaxed line-clamp-2 mb-4">
            {hotel.shortDescription}
          </p>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {hotel.rating > 0 && (
                <>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className={`w-3.5 h-3.5 ${i < Math.round(hotel.rating) ? 'text-gold fill-gold' : 'text-sand/20 fill-sand/20'}`} viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sand/50 text-xs">({hotel.reviewCount})</span>
                </>
              )}
            </div>
            <span className="text-gold text-sm font-medium group-hover:underline underline-offset-2">
              View Details →
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default function FeaturedHotels({
  ctaLabel = 'Explore All Hotels',
  ctaHref = '/hotels',
}: FeaturedHotelsProps) {
  const { data: hotels, loading, error } = useHotels({ featured: 'true', limit: 6 })

  if (loading) return <SkeletonGrid count={6} />

  if (error) return (
    <div className="text-center py-12 text-sand/40">
      <p>Unable to load hotels. Please try again.</p>
    </div>
  )

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {hotels.map(hotel => (
          <HotelCard key={hotel._id} hotel={hotel} />
        ))}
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
