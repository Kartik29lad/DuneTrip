import dbConnect from '@/middleware/dbConnect'
import HotelModel from '@/models/Hotel'
import AttractionModel from '@/models/Attraction'
import HotelCard from './HotelCard'
import Image from 'next/image'
import Link from 'next/link'

interface Props {
  hotelIds?: string[]
  attractionIds?: string[]
}

async function getRelatedData(hotelIds: string[] = [], attractionIds: string[] = []) {
  await dbConnect()
  
  const [hotels, attractions] = await Promise.all([
    hotelIds.length > 0 
      ? HotelModel.find({ slug: { $in: hotelIds }, isActive: true }).limit(4).lean() 
      : Promise.resolve([]),
    attractionIds.length > 0 
      ? AttractionModel.find({ slug: { $in: attractionIds } }).limit(4).lean() 
      : Promise.resolve([])
  ])

  return {
    hotels: JSON.parse(JSON.stringify(hotels)),
    attractions: JSON.parse(JSON.stringify(attractions))
  }
}

export default async function HotelRelated({ hotelIds = [], attractionIds = [] }: Props) {
  if (hotelIds.length === 0 && attractionIds.length === 0) return null

  const { hotels, attractions } = await getRelatedData(hotelIds, attractionIds)

  return (
    <div className="space-y-16 mt-16 border-t border-gold/10 pt-16">
      {/* Related Hotels */}
      {hotels.length > 0 && (
        <section id="related">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="font-display text-3xl text-sand tracking-wide mb-2">Similar Properties</h2>
              <p className="text-sand/40 text-sm">Luxury stays with similar vibes and amenities.</p>
            </div>
            <Link href="/hotels" className="text-gold hover:text-sand text-xs font-bold uppercase tracking-widest transition-colors mb-2">
              Browse All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {hotels.map((h: any) => (
              <HotelCard key={h._id} hotel={h} className="scale-95 hover:scale-100 transition-transform duration-500" />
            ))}
          </div>
        </section>
      )}

      {/* Nearby Attractions */}
      {attractions.length > 0 && (
        <section id="attractions">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="font-display text-3xl text-sand tracking-wide mb-2">Nearby Experiences</h2>
              <p className="text-sand/40 text-sm">Must-visit spots just a short transfer away.</p>
            </div>
            <Link href="/attractions" className="text-gold hover:text-sand text-xs font-bold uppercase tracking-widest transition-colors mb-2">
              See All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {attractions.map((a: any) => (
              <Link key={a._id} href={`/attractions/${a.slug}`} className="group block h-full">
                <div className="glass rounded-xl2 overflow-hidden hover:border-gold/30 transition-all duration-500 h-full flex flex-col">
                  <div className="relative h-40">
                    <Image 
                      src={a.coverImage} 
                      alt={a.name} 
                      fill 
                      className="object-cover group-hover:scale-110 transition-transform duration-700" 
                    />
                    <div className="absolute inset-0 bg-navy/40 group-hover:bg-transparent transition-all duration-500" />
                    <div className="absolute top-3 left-3">
                      <span className="glass text-[10px] text-gold font-bold px-2 py-1 rounded-full border-gold/20 uppercase tracking-widest">
                        {a.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 flex-grow flex flex-col">
                    <h3 className="text-sand group-hover:text-gold transition-colors font-semibold mb-1 text-[15px]">{a.name}</h3>
                    <p className="text-sand/40 text-[11px] mb-3 uppercase tracking-wider">{a.location?.area}</p>
                    <p className="text-sand/60 text-xs line-clamp-2 leading-relaxed flex-grow">
                      {a.shortDescription || a.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
