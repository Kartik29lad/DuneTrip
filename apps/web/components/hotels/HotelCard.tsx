import Image from 'next/image'
import Link from 'next/link'
import { Hotel } from '@/hooks/useData'
import { calculateDistance, formatDistance } from '@/lib/utils/DistanceUtils'

interface Props {
  hotel: Hotel
  userCoords?: [number, number]
  className?: string
}

export default function HotelCard({ hotel, userCoords, className = '' }: Props) {
  const distance = userCoords && hotel.location?.coordinates 
    ? calculateDistance(
        { lat: userCoords[1], lng: userCoords[0] }, 
        { lat: hotel.location.coordinates[1], lng: hotel.location.coordinates[0] }
      )
    : null

  return (
    <Link href={`/hotels/${hotel.slug}`} className={`group block ${className}`}>
      <div className="glass rounded-xl2 overflow-hidden hover:border-gold/40 hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">
        <div className="relative h-52 overflow-hidden bg-navy-mid">
          {hotel.coverImage ? (
            <Image 
              src={hotel.coverImage} 
              alt={hotel.name} 
              fill 
              className="object-cover group-hover:scale-105 transition-transform duration-500" 
              sizes="(max-width:640px) 100vw,(max-width:1024px) 50vw,33vw" 
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-navy-mid to-navy flex items-center justify-center text-5xl opacity-30">🏨</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-transparent" />
          <div className="absolute top-3 left-3 flex gap-2">
            <span className="glass text-gold text-xs font-semibold px-2.5 py-1 rounded-full border-gold/30 capitalize">
              {hotel.category?.replace('-',' ')}
            </span>
          </div>
          <div className="absolute top-3 right-3">
            <span className="glass text-sand/80 text-xs px-2.5 py-1 rounded-full">
              {'★'.repeat(Math.min(hotel.stars, 5))}
            </span>
          </div>
          {hotel.transferPrice && (
            <div className="absolute bottom-3 left-3">
              <span className="bg-gold text-navy text-xs font-bold px-2.5 py-1 rounded-full">
                Transfer AED {hotel.transferPrice}
              </span>
            </div>
          )}
        </div>
        <div className="p-5 flex-grow flex flex-col">
          <h3 className="font-display text-lg text-sand group-hover:text-gold transition-colors leading-snug mb-1">{hotel.name}</h3>
          <p className="text-sand/40 text-xs mb-3 flex items-center gap-1.5">
            <span>📍 {hotel.location.area}</span>
            {distance !== null && (
              <>
                <span className="w-1 h-1 rounded-full bg-gold/30" />
                <span className="text-gold font-bold">{formatDistance(distance)} from stop</span>
              </>
            )}
          </p>
          <p className="text-sand/60 text-sm line-clamp-2 mb-4 leading-relaxed flex-grow">
            {hotel.shortDescription || hotel.description}
          </p>
          <div className="flex items-center justify-between mt-auto pt-2">
            <div className="flex items-center gap-1.5">
              {hotel.rating > 0 && (
                <span className="text-gold text-sm font-semibold">{hotel.rating.toFixed(1)} ★</span>
              )}
              <span className="text-sand/30 text-xs">({hotel.reviewCount} reviews)</span>
            </div>
            <span className="text-gold text-sm group-hover:underline underline-offset-2">View →</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
