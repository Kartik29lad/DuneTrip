import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import dbConnect from '@/middleware/dbConnect'
import Hotel from '@/models/Hotel'
import { Metadata } from 'next'

// New Components
import KenBurnsHero from '@/components/ui/KenBurnsHero'
import EditorialTabNav from '@/components/ui/EditorialTabNav'
import HotelHighlights from '@/components/hotels/HotelHighlights'
import HotelAmenities from '@/components/hotels/HotelAmenities'
import HotelGallery from '@/components/hotels/HotelGallery'
import HotelPolicies from '@/components/hotels/HotelPolicies'
import HotelFAQ from '@/components/hotels/HotelFAQ'
import HotelMap from '@/components/hotels/HotelMap'
import HotelContacts from '@/components/hotels/HotelContacts'
import EditorialSections from '@/components/ui/EditorialSections'
import HotelRelated from '@/components/hotels/HotelRelated'
import ScrollReveal from '@/components/ui/ScrollReveal'
import FloatingBookingCTA from '@/components/hotels/FloatingBookingCTA'
import ReviewSection from '@/components/reviews/ReviewSection'

interface Props {
  params: { slug: string }
}

async function getHotel(slug: string) {
  await dbConnect()
  const hotel = await Hotel.findOne({ slug, isActive: true }).lean()
  return hotel ? JSON.parse(JSON.stringify(hotel)) : null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const hotel = await getHotel(params.slug)
  if (!hotel) return { title: 'Hotel Not Found' }

  return {
    title: hotel.seo?.title || `${hotel.name} | DuneTrip Luxury Stays`,
    description: hotel.seo?.description || hotel.shortDescription || hotel.description.slice(0, 160),
    openGraph: {
      title: hotel.seo?.title || hotel.name,
      description: hotel.seo?.description || hotel.shortDescription,
      images: [hotel.seo?.ogImage || hotel.coverImage || '/og-default.jpg'],
    },
  }
}

export default async function HotelDetailPage({ params }: Props) {
  const hotel = await getHotel(params.slug)

  if (!hotel) {
    notFound()
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    'name': hotel.name,
    'description': hotel.description,
    'image': [hotel.coverImage, ...hotel.images],
    'starRating': {
      '@type': 'Rating',
      'ratingValue': hotel.stars
    },
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': hotel.location.address,
      'addressLocality': hotel.location.area,
      'addressRegion': hotel.location.city,
      'addressCountry': hotel.location.country || 'UAE'
    },
    'geo': {
      '@type': 'GeoCoordinates',
      'latitude': hotel.location.coordinates?.[1],
      'longitude': hotel.location.coordinates?.[0]
    },
    'url': `https://dunetrip.com/hotels/${hotel.slug}`,
    'telephone': hotel.phone
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'highlights', label: 'Highlights' },
    { id: 'amenities', label: 'Amenities' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'policies', label: 'Policies' },
    { id: 'faq', label: 'FAQ' },
    { id: 'location', label: 'Location' },
    { id: 'reviews', label: 'Reviews' },
    { id: 'related', label: 'Similar properties' },
  ].filter(tab => {
    if (tab.id === 'highlights' && (!hotel.highlights || hotel.highlights.length === 0)) return false
    if (tab.id === 'amenities' && (!hotel.amenities || hotel.amenities.length === 0)) return false
    if (tab.id === 'gallery' && (!hotel.gallery || hotel.gallery.length === 0)) return false
    if (tab.id === 'policies' && (!hotel.policies || hotel.policies.length === 0)) return false
    if (tab.id === 'faq' && (!hotel.faq || hotel.faq.length === 0)) return false
    if (tab.id === 'related' && (!hotel.relatedHotels || hotel.relatedHotels.length === 0) && (!hotel.nearbyAttractions || hotel.nearbyAttractions.length === 0)) return false
    return true
  })

  return (
    <div className="min-h-screen bg-navy overflow-hidden selection:bg-gold/30 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      {/* 1. Cinematic Hero */}
      <KenBurnsHero 
        image={hotel.coverImage || ''} 
        title={hotel.name}
        subtitle={hotel.location.area}
        category={hotel.category}
        backLink={{ href: '/hotels', label: 'Browse Hotels' }}
        isFeatured={hotel.isFeatured}
      />

      {/* 2. Smart Navigation */}
      <EditorialTabNav tabs={tabs} />

      <main className="max-w-7xl mx-auto px-6 sm:px-12 py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 lg:gap-24 relative">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-48 lg:space-y-64">
            
            {/* Overview Section */}
            <ScrollReveal id="overview" className="scroll-mt-32">
              <div className="space-y-12">
                <div className="space-y-6">
                  <p className="text-gold text-[10px] font-black uppercase tracking-[0.4em]">The Masterpiece</p>
                  <h2 className="font-display text-5xl lg:text-7xl text-sand-light leading-tight">
                    {hotel.name}
                  </h2>
                </div>

                {hotel.shortDescription && (
                  <p className="text-sand/80 text-xl font-light italic font-display border-l-2 border-gold/20 pl-8 py-2">
                    "{hotel.shortDescription}"
                  </p>
                )}

                <div className="text-prose drop-cap" dangerouslySetInnerHTML={{ __html: hotel.description.replace(/\n/g, '<br />') }} />
              </div>
            </ScrollReveal>

            <ScrollReveal>
              <HotelHighlights highlights={hotel.highlights || []} />
            </ScrollReveal>
            
            <ScrollReveal>
              <HotelAmenities amenities={hotel.amenities || []} />
            </ScrollReveal>

            <ScrollReveal>
              <EditorialSections sections={hotel.sections || []} />
            </ScrollReveal>

            <ScrollReveal>
              <HotelGallery items={hotel.gallery || []} hotelName={hotel.name} />
            </ScrollReveal>

            <ScrollReveal>
              <HotelPolicies policies={hotel.policies || []} />
            </ScrollReveal>

            <ScrollReveal>
              <HotelFAQ faq={hotel.faq || []} />
            </ScrollReveal>

            <ScrollReveal>
              <HotelMap 
                hotelName={hotel.name}
                address={hotel.location.address}
                coordinates={hotel.location.coordinates}
                distanceFromAirport={hotel.distanceFromAirport}
              />
            </ScrollReveal>

            <ScrollReveal>
              <ReviewSection targetId={hotel._id} targetModel="Hotel" />
            </ScrollReveal>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="sticky top-24 space-y-6">
              {/* Book Transfer Card */}
              <ScrollReveal>
                <div className="glass-dark rounded-xl2 border border-gold/25 p-8 shadow-gold-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5">
                    <svg className="w-24 h-24 text-gold" fill="currentColor" viewBox="0 0 24 24"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5H6.5c-.66 0-1.22.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" /></svg>
                  </div>

                  <div className="text-center mb-8">
                    <p className="text-gold text-[10px] font-extrabold uppercase tracking-[0.3em] mb-2">Luxury Airport Transfer</p>
                    {hotel.transferPrice ? (
                      <div className="relative inline-block">
                        <p className="font-display text-5xl text-gold-gradient drop-shadow-sm font-bold">AED {hotel.transferPrice}</p>
                      </div>
                    ) : (
                      <p className="font-display text-2xl text-sand/60">Bespoke Pricing</p>
                    )}
                    <p className="text-sand/40 text-[10px] mt-3 tracking-widest font-bold uppercase">From DXB Intl Airport</p>
                  </div>

                  <Link
                    href={`/transfers/book?type=airport_to_hotel&dest=${hotel._id}&destName=${encodeURIComponent(hotel.name)}&destAddress=${encodeURIComponent(hotel.location.address)}`}
                    className="btn-primary w-full text-center py-4 block text-sm font-bold tracking-widest group overflow-hidden relative shadow-lg hover:shadow-gold/20 gold-dust-hover"
                  >
                    <span className="relative z-10">BOOK PRIVATE TRANSFER</span>
                    <div className="absolute inset-0 bg-gold translate-y-[100%] group-hover:translate-y-0 transition-transform duration-500 ease-out" />
                  </Link>

                  <div className="mt-8 space-y-4">
                    {[
                      { icon: '✈️', text: `${hotel.distanceFromAirport || '22'} km distance` },
                      { icon: '🏙️', text: `Private Chauffeur` },
                      { icon: '✅', text: `Direct Hotel Pickup` },
                      { icon: '🛡️', text: `Wait & Meet Service` },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-3 text-xs text-sand/60 font-medium">
                        <span className="w-6 h-6 flex items-center justify-center rounded-full bg-gold/10 text-[10px]">{item.icon}</span>
                        <span className="tracking-wide">{item.text}</span>
                      </div>
                    ))}
                  </div>

                  {hotel.checkInTime && (
                    <div className="mt-8 pt-8 border-t border-gold/10 grid grid-cols-2 gap-4 text-center">
                      <div>
                        <p className="text-sand/30 uppercase tracking-[0.2em] text-[9px] font-black mb-1">Check-in</p>
                        <p className="text-sand/80 font-display text-lg">{hotel.checkInTime}</p>
                      </div>
                      <div>
                        <p className="text-sand/30 uppercase tracking-[0.2em] text-[9px] font-black mb-1">Check-out</p>
                        <p className="text-sand/80 font-display text-lg">{hotel.checkOutTime}</p>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollReveal>

              <ScrollReveal delay={100}>
                <HotelContacts contacts={hotel.contacts || []} />
              </ScrollReveal>
            </div>
          </div>
        </div>

        <ScrollReveal>
          <HotelRelated 
            hotelIds={hotel.relatedHotels} 
            attractionIds={hotel.nearbyAttractions} 
          />
        </ScrollReveal>
      </main>

      {/* Floating UI Elements */}
      <FloatingBookingCTA 
          hotelId={hotel._id} 
          hotelName={hotel.name} 
          hotelAddress={hotel.location.address}
          transferPrice={hotel.transferPrice}
      />
    </div>
  )
}
