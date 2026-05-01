import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Airport from '../models/Airport'

async function seedAirports() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const airports = [
      {
        name: 'Dubai International Airport',
        slug: 'dubai-international-airport',
        code: 'DXB',
        icaoCode: 'OMDB',
        city: 'Dubai',
        country: 'UAE',
        shortDescription: "The world's busiest international hub connecting Dubai to 240+ destinations across 6 continents.",
        description: "Dubai International Airport (DXB) is consistently ranked among the world's best airports for passenger experience, retail, and connectivity. For DuneTrip customers, DXB is our primary hub—the vast majority of our airport transfers originate or terminate here. Our drivers are stationed at all three terminals and know every arrival gate, parking bay, and access road.",
        coverImage: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?q=80&w=2000&auto=format&fit=crop',
        images: [
          'https://images.unsplash.com/photo-1582236940822-67858c7e6c0c?q=80&w=1000&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1563720223185-11003d516905?q=80&w=1000&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1000&auto=format&fit=crop'
        ],
        location: {
          address: 'Airport Road, Garhoud, Dubai',
          area: 'Garhoud',
          city: 'Dubai',
          coordinates: [55.3657, 25.2532]
        },
        technicalSpecs: [
          { key: 'Full Name', value: 'Dubai International Airport' },
          { key: 'IATA Code', value: 'DXB' },
          { key: 'ICAO Code', value: 'OMDB' },
          { key: 'Operator', value: 'Dubai Airports' },
          { key: 'Opened', value: '1960' },
          { key: 'Runways', value: '2 (parallel)' },
          { key: 'Terminals', value: '3 (T1, T2, T3)' },
          { key: 'Annual Passengers', value: '86+ million' },
          { key: 'Airlines Served', value: '100+ airlines' }
        ],
        terminals: [
          { 
            name: 'Terminal 1 — Concourse D', 
            description: 'Major international terminal serving over 60 global airlines with high-end transit lounges and shopping.', 
            airlines: 'Lufthansa, British Airways, Air France, and 60+ others.',
            pickupZone: 'Door 1, Arrivals — Main Gateway.'
          },
          { 
            name: 'Terminal 2', 
            description: 'Regional hub serving budget carriers and regional flights, primarily flydubai.', 
            airlines: 'flydubai, regional carriers.',
            pickupZone: 'Arrivals Main Gate — Chauffeur Stand.'
          },
          { 
            name: 'Terminal 3', 
            description: 'The dedicated home of Emirates and Qantas. One of the largest buildings in the world by floor space.', 
            airlines: 'Emirates, Qantas.',
            pickupZone: 'Door 3, Arrivals — Concourse A/B/C Chauffeur Valet.'
          }
        ],
        facilities: [
          { label: 'Free Wi-Fi', available: true, note: 'High-speed unlimited' },
          { label: 'Currency Exchange', available: true, note: 'Available in all terminals' },
          { label: 'ATMs', available: true, note: 'Multiple locations' },
          { label: 'Duty Free', available: true, note: 'World-class shopping' },
          { label: 'Metro Access', available: true, note: 'Terminals 1 & 3' }
        ],
        transport: [
          { type: 'Dubai Metro', details: 'Red Line connects T1 and T3 to Downtown and Dubai Marina.', operatingHours: '5:50 AM – 1:00 AM' },
          { type: 'Public Bus', details: 'RTA buses stop near arrivals/departures of all terminals.', operatingHours: '24/7' }
        ],
        importantNotes: "• All DXB terminals operate 24/7.\n• Peak congestion occurs early mornings and late nights during international bank waves.\n• Terminal 3 is reserved for Emirates/Qantas; all other international flights use T1/D.\n• DuneTrip chauffeurs have priority access to chauffeur-only pickup lanes.",
        transferHighlights: [
          { destination: 'Downtown Dubai', duration: '15-25 min', price: 'AED 85' },
          { destination: 'Dubai Marina', duration: '25-40 min', price: 'AED 115' },
          { destination: 'Palm Jumeirah', duration: '30-45 min', price: 'AED 135' }
        ],
        dunetripServices: [
          { label: 'Complimentary Meet & Greet', detail: 'Our chauffeurs meet you right outside the baggage hall with a custom name sign.' },
          { label: 'Real-time Flight Tracking', detail: 'We monitor your flight status — if you arrive early or late, we are there waiting.' },
          { label: 'Child Seats', detail: 'Available upon request for all airport pickups.' }
        ],
        amenities: [
          'Zen Gardens',
          'Cinematic IMAX',
          'Luxury First-Class Lounges',
          'Flagship Duty-Free Hub',
          '24/7 Premium Dining',
          'G-Force Health Club'
        ],
        sections: [
          {
            title: 'Terminal 3 Emirates Hub',
            content: 'Designed exclusively for Emirates, Terminal 3 is a masterpiece of aviation engineering. It features subterranean luxury, cascading water walls, and a dedicated concourse for the Airbus A380 fleet, providing a truly seamless transition for first-class travelers.',
            image: 'https://images.unsplash.com/photo-1542296332-2e4473faf563?q=80&w=1000&auto=format&fit=crop'
          }
        ],
        isActive: true
      },
      {
        name: 'Al Maktoum International Airport',
        slug: 'dwc-dubai-world-central',
        code: 'DWC',
        icaoCode: 'OMDW',
        city: 'Dubai',
        country: 'UAE',
        shortDescription: "Dubai's second international airport and the future world's largest aviation hub.",
        description: "Al Maktoum International Airport (DWC), located in Dubai South, is designed to become the global hub of the future. While currently handling a growing portion of cargo and passenger flights, it offers a quieter, more streamlined arrival experience compared to DXB. Located near the EXPO 2020 site and Jebel Ali, it is perfectly positioned for travelers staying in the Dubai Marina or Jumeirah areas.",
        coverImage: 'https://images.unsplash.com/photo-1544016768-982d1554f0b9?q=80&w=2000&auto=format&fit=crop',
        images: [
          'https://images.unsplash.com/photo-1436491865332-7a61a109c055?q=80&w=1000&auto=format&fit=crop'
        ],
        location: {
          address: 'Dubai South, Jebel Ali, Dubai',
          area: 'Dubai South',
          city: 'Dubai',
          coordinates: [55.1744, 24.8961]
        },
        technicalSpecs: [
          { key: 'Full Name', value: 'Al Maktoum International Airport' },
          { key: 'IATA Code', value: 'DWC' },
          { key: 'ICAO Code', value: 'OMDW' },
          { key: 'Operator', value: 'Dubai Airports' },
          { key: 'Opened', value: '2010 (passenger terminal 2013)' },
          { key: 'Runways', value: '2 operational (6 planned)' },
          { key: 'Distance to Downtown', value: '55 km' }
        ],
        terminals: [
          {
            name: 'Passenger Terminal 1',
            description: 'The current operational passenger terminal featuring quick processing times and easy accessibility.',
            airlines: 'Lufthansa, Air Arabia, and various seasonal charters.',
            pickupZone: 'Arrivals Terminal — Main Exit.'
          }
        ],
        facilities: [
          { label: 'Free WiFi', available: true, note: 'High-speed connect' },
          { label: 'Currency Exchange', available: true, note: 'Available in arrivals' },
          { label: 'ATMs', available: true, note: 'Standard banking' }
        ],
        transport: [
          { type: 'RTA Bus', details: 'F55 and F55A connects to UAE Exchange Metro Station.', operatingHours: '24/7' },
          { type: 'Chauffeur', details: 'DuneTrip private transfers provide the fastest city access.', operatingHours: '24/7' }
        ],
        importantNotes: "• DWC is located 55km from Downtown Dubai — transfers typically take 45-60 minutes.\n• The airport is exceptionally streamlined, with passenger processing times often under 15 minutes.\n• Ideal for travelers staying in Jebel Ali, Dubai Marina, or Palm Jumeirah.\n• Ground transport options are more limited than DXB; pre-booked private transfers are highly recommended.",
        transferHighlights: [
          { destination: 'Dubai Marina', duration: '35–45 min', price: 'AED 120' },
          { destination: 'Palm Jumeirah', duration: '40–50 min', price: 'AED 140' },
          { destination: 'Downtown Dubai', duration: '50–60 min', price: 'AED 160' },
          { destination: 'Dubai International (DXB)', duration: '60–75 min', price: 'AED 180' }
        ],
        dunetripServices: [
          { label: 'Meet & Greet', detail: 'Chauffeurs await at the single arrival exit for immediate boarding.' },
          { label: 'Rapid Exit', detail: 'Minimal congestion at DWC allows us to reach the highway within minutes of pickup.' }
        ],
        amenities: ['Quiet Lounges', 'Priority Processing', 'Premium Duty Free'],
        sections: [
          {
            title: 'The Future of Aviation',
            content: 'Al Maktoum International is at the heart of Dubai South, an emerging city-within-a-city. When fully complete, it will be the world’s largest airport, handling over 160 million passengers and 12 million tons of cargo per year.',
            image: 'https://images.unsplash.com/photo-1544016768-982d1554f0b9?q=80&w=2000&auto=format&fit=crop'
          }
        ],
        isActive: true
      },
      {
        name: 'Sharjah International Airport',
        slug: 'shj-sharjah-international',
        code: 'SHJ',
        icaoCode: 'OMSJ',
        city: 'Sharjah',
        country: 'UAE',
        shortDescription: 'The primary low-cost gateway to the Northern Emirates and Dubai.',
        description: 'Sharjah International Airport (SHJ) is the third-largest airport in the UAE and the primary hub for Air Arabia, the region\'s largest low-cost carrier. Located just 15km north of the Dubai border, it serves as a critical alternative for budget-conscious travelers and those visiting Sharjah, Ajman, and the Northern Emirates.',
        coverImage: 'https://images.unsplash.com/photo-1544016768-982d1554f0b9?q=80&w=2000&auto=format&fit=crop',
        images: [
          'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?q=80&w=1000&auto=format&fit=crop'
        ],
        location: {
          address: 'Sharjah International Airport, Sharjah, UAE',
          area: 'Sharjah',
          city: 'Sharjah',
          coordinates: [25.3286, 55.5172]
        },
        technicalSpecs: [
          { key: 'Full Name', value: 'Sharjah International Airport' },
          { key: 'IATA Code', value: 'SHJ' },
          { key: 'ICAO Code', value: 'OMSJ' },
          { key: 'Opened', value: '1932' },
          { key: 'Runways', value: '2' },
          { key: 'Distance to Downtown', value: '35 km' }
        ],
        terminals: [
          {
            name: 'Main Passenger Terminal',
            description: 'A dedicated terminal serving all international arrivals and departures, optimized for quick turnaround.',
            airlines: 'Air Arabia (Hub), FlyJinnah, regional carriers.',
            pickupZone: 'Arrivals Gate 3 — Main Exit.'
          }
        ],
        facilities: [
          { label: 'Free WiFi', available: true, note: '✅ Yes' },
          { label: 'Currency Exchange', available: true, note: '✅ Yes' },
          { label: 'Duty Free', available: true, note: '✅ Yes' },
          { label: 'Metro Connection', available: false, note: '❌ No' }
        ],
        transport: [
          { type: 'Bus', details: 'Intercity buses to Dubai every 30 mins.', operatingHours: '05:00 – 23:30' },
          { type: 'DuneTrip', details: 'Private luxury transfers with fixed Dubai rates.', operatingHours: '24/7' }
        ],
        importantNotes: "• SHJ is in Sharjah — a different emirate with stricter rules (no alcohol permitted in Sharjah).\n• SHJ–Dubai border can have heavy traffic during peak hours (07:00–09:00, 17:00–20:00).\n• Air Arabia flights often arrive in late-night waves — DuneTrip operates 24/7 pick-up.\n• Taxis from SHJ to Dubai have inter-emirate surcharges — DuneTrip has fixed transparent pricing.",
        transferHighlights: [
          { destination: 'Downtown Dubai', duration: '35–55 min', price: 'AED 145' },
          { destination: 'Dubai Marina', duration: '45–65 min', price: 'AED 175' },
          { destination: 'Deira (Dubai)', duration: '20–30 min', price: 'AED 95' },
          { destination: 'Palm Jumeirah', duration: '50–70 min', price: 'AED 185' },
          { destination: 'Dubai Airport (DXB)', duration: '25–35 min', price: 'AED 110' }
        ],
        dunetripServices: [
          { label: 'Meet & Greet', detail: 'Available at main arrivals exit' },
          { label: 'Fixed Pricing', detail: 'No inter-emirate taxi surcharge surprises' }
        ],
        amenities: ['Food Court', 'Duty Free', 'Prayer Rooms'],
        sections: [
          {
            title: 'Gateway to the North',
            content: 'Sharjah International is one of the oldest airports in the region, established in 1932. Today, it combines history with modern efficiency, serving as a vital link for millions of passengers per year.',
            image: 'https://images.unsplash.com/photo-1544016768-982d1554f0b9?q=80&w=2000&auto=format&fit=crop'
          }
        ],
        isActive: true
      }
    ]

    for (const data of airports) {
      await Airport.findOneAndUpdate(
        { slug: data.slug },
        data,
        { upsert: true, new: true }
      )
    }

    console.log('✨ Gateways seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedAirports()
