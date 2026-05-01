import mongoose from 'mongoose'
import * as path from 'path'
import { fileURLToPath } from 'url'
import nextEnv from '@next/env'

const { loadEnvConfig } = nextEnv
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

loadEnvConfig(path.resolve(__dirname, '..'))

const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/dunetrip'
const ADMIN_NAME = 'kartik lad'
const ADMIN_EMAIL = 'ladkartik71@gmail.com'
const ADMIN_PASSWORD = '123456789'

Promise.all([
  import('../apps/web/models/User.ts'),
  import('../apps/web/models/Airport.ts'),
  import('../apps/web/models/RideType.ts'),
  import('../apps/web/models/Vehicle.ts'),
  import('../apps/web/models/Hotel.ts'),
  import('../apps/web/models/Attraction.ts'),
  import('../apps/web/models/SitePage.ts'),
]).then(async ([userModule, airportModule, rideTypeModule, vehicleModule, hotelModule, attractionModule, sitePageModule]) => {
  const User = userModule.default
  const Airport = airportModule.default
  const RideType = rideTypeModule.default
  const Vehicle = vehicleModule.default
  const Hotel = hotelModule.default
  const Attraction = attractionModule.default
  const SitePage = sitePageModule.default

  await mongoose.connect(MONGODB_URI)
  console.log('✅ Connected to MongoDB:', MONGODB_URI)

  // ── 1. Admin User ────────────────────────────────────────────────────────
  const existingAdmin = await User.findOne({ email: ADMIN_EMAIL })
  if (!existingAdmin) {
    const admin = new User({
      name:     ADMIN_NAME,
      email:    ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role:     'admin',
      isActive: true,
    })
    await admin.save()
    console.log('✅ Admin user created')
  } else {
    existingAdmin.name = ADMIN_NAME
    existingAdmin.password = ADMIN_PASSWORD
    existingAdmin.role = 'admin'
    existingAdmin.isActive = true
    await existingAdmin.save()
    console.log('✅ Admin user already exists')
  }

  // ── 2. Airports ──────────────────────────────────────────────────────────
  const airports = [
    {
      name: 'Dubai International Airport',
      slug: 'dubai-international-airport',
      code: 'DXB',
      city: 'Dubai',
      country: 'UAE',
      description: 'World\'s busiest international airport, serving over 90 million passengers annually.',
      location: {
        address:     'Airport Road, Garhoud, Dubai',
        area:        'Garhoud',
        city:        'Dubai',
        coordinates: [55.3644, 25.2532],
      },
      terminals: [
        { name: 'Terminal 1', description: 'International flights — most airlines' },
        { name: 'Terminal 2', description: 'Low-cost and charter flights' },
        { name: 'Terminal 3', description: 'Emirates Airlines exclusive terminal' },
      ],
      amenities: ['Free Wi-Fi', 'Currency Exchange', 'Duty Free', 'Lounges', 'Hotels', 'Metro Access'],
      isActive: true,
    },
    {
      name: 'Al Maktoum International Airport',
      slug: 'al-maktoum-international-airport',
      code: 'DWC',
      city: 'Dubai',
      country: 'UAE',
      description: 'Dubai\'s second international airport, located in Dubai South.',
      location: {
        address:     'Dubai South, Jebel Ali, Dubai',
        area:        'Dubai South',
        city:        'Dubai',
        coordinates: [55.1614, 24.8963],
      },
      terminals: [{ name: 'Terminal 1', description: 'Main passenger terminal' }],
      amenities: ['Free Wi-Fi', 'Currency Exchange', 'Duty Free', 'Lounges'],
      isActive: true,
    },
    {
      name: 'Sharjah International Airport',
      slug: 'sharjah-international-airport',
      code: 'SHJ',
      city: 'Sharjah',
      country: 'UAE',
      description: 'Sharjah International Airport, a major hub for Air Arabia.',
      location: {
        address:     'Airport Road, Sharjah',
        area:        'Sharjah City',
        city:        'Sharjah',
        coordinates: [55.5174, 25.3286],
      },
      terminals: [{ name: 'Terminal 1', description: 'Main passenger terminal' }],
      amenities: ['Free Wi-Fi', 'Currency Exchange', 'Duty Free'],
      isActive: true,
    },
  ]

  for (const airport of airports) {
    await Airport.findOneAndUpdate({ code: airport.code }, airport, { upsert: true, new: true })
  }
  console.log('✅ Airports seeded (3)')

  // ── 3. Ride Types (with car images) ──────────────────────────────────────
  const rideTypes = [
    {
      name: 'Economy Sedan',
      slug: 'economy-sedan',
      description: 'Comfortable and affordable. Perfect for solo travelers and couples.',
      icon: '🚗',
      image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=800&q=80',
      passengerCapacity: 3,
      luggageCapacity: 2,
      features: ['Air Conditioning', 'WiFi', 'Bottled Water'],
      pricingRule: { basePrice: 40, pricePerKm: 2.5, minimumPrice: 60, airportSurcharge: 15, nightSurcharge: 10, currency: 'AED' },
      isPopular: false,
      sortOrder: 1,
    },
    {
      name: 'Business Sedan',
      slug: 'business-sedan',
      description: 'Premium comfort for business travellers. Mercedes E-Class or similar.',
      icon: '🚙',
      image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&q=80',
      passengerCapacity: 3,
      luggageCapacity: 3,
      features: ['Air Conditioning', 'WiFi', 'Bottled Water', 'Charging Ports', 'Newspaper'],
      pricingRule: { basePrice: 70, pricePerKm: 4, minimumPrice: 100, airportSurcharge: 20, nightSurcharge: 15, currency: 'AED' },
      isPopular: true,
      sortOrder: 2,
    },
    {
      name: 'Luxury SUV',
      slug: 'luxury-suv',
      description: 'Spacious luxury SUV. Ideal for families. GMC Yukon or similar.',
      icon: '🚐',
      image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=80',
      passengerCapacity: 6,
      luggageCapacity: 6,
      features: ['Air Conditioning', 'WiFi', 'Bottled Water', 'Charging Ports', 'Panoramic Roof'],
      pricingRule: { basePrice: 100, pricePerKm: 5.5, minimumPrice: 150, airportSurcharge: 25, nightSurcharge: 20, currency: 'AED' },
      isPopular: false,
      sortOrder: 3,
    },
    {
      name: 'Premium Limousine',
      slug: 'premium-limousine',
      description: 'Ultra-luxury transfer. Mercedes S-Class, BMW 7 Series, or Rolls-Royce.',
      icon: '🏎️',
      image: 'https://images.unsplash.com/photo-1631295868223-63265b40d9e4?w=800&q=80',
      passengerCapacity: 3,
      luggageCapacity: 3,
      features: ['Air Conditioning', 'WiFi', 'Champagne', 'Newspaper', 'Privacy Screen', 'Meet & Greet'],
      pricingRule: { basePrice: 150, pricePerKm: 8, minimumPrice: 250, airportSurcharge: 40, nightSurcharge: 30, currency: 'AED' },
      isPopular: false,
      sortOrder: 4,
    },
    {
      name: 'Group Minibus',
      slug: 'minibus',
      description: 'The gold standard for group transportation. Professional shuttles with high-capacity luggage and premium seating for up to 14 passengers.',
      icon: '🚌',
      image: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=800&q=80',
      passengerCapacity: 14,
      luggageCapacity: 14,
      features: ['PA System', 'Overhead Racks', 'Climate Control', 'Onboard WiFi'],
      pricingRule: { basePrice: 200, pricePerKm: 5, minimumPrice: 250, airportSurcharge: 40, nightSurcharge: 25, currency: 'AED' },
      isPopular: false,
      sortOrder: 5,
    },
  ]

  const seededRideTypes = new Map<string, { _id: mongoose.Types.ObjectId }>()
  for (const rt of rideTypes) {
    const doc = await RideType.findOneAndUpdate({ slug: rt.slug }, rt, { upsert: true, new: true })
    seededRideTypes.set(rt.slug, { _id: doc._id })
  }
  console.log('✅ Ride types seeded (5) with car images')

  // --- 4. Vehicles (Clean Slate - Rebuilding One by One) ───────────────────
  await Vehicle.deleteMany({})
  console.log('✅ Fleet purged - Rebuilding from scratch...')
  
  const vehicles = [
    {
      make: 'Toyota',
      model: 'Camry',
      year: 2024,
      color: 'Pearl White',
      plateNumber: 'DXB-10024',
      rideTypeSlug: 'economy-sedan',
      passengerCapacity: 3,
      luggageCapacity: 2,
      images: ['https://images.unsplash.com/photo-1550355291-bbee04a92027?w=1200&q=80'],
      isActive: true,
      maintenanceStatus: 'ready',
      specifications: {
        'Generation': '9th Generation (XV70 facelift)',
        'Body Style': '4-door Sedan',
        'Engine': '2.5L 4-cylinder Dynamic Force',
        'Horsepower': '203 hp',
        'Torque': '243 Nm',
        'Transmission': '8-speed automatic',
        'Drivetrain': 'Front-wheel drive',
        'Fuel Type': 'Petrol',
        'Fuel Tank': '60 litres',
        'Fuel Economy': '7.6L / 100km',
        'Length': '4,885 mm',
        'Width': '1,840 mm',
        'Height': '1,445 mm',
        'Wheelbase': '2,825 mm',
        'Boot Space': '524 litres',
        'Top Speed': '210 km/h',
        '0–100 km/h': '8.3 seconds'
      },
      interiorFeatures: [
        '5 seats (3 passengers + driver)',
        'SynTex premium fabric',
        '8-way power adjustable driver seat',
        'Dual-zone automatic climate control',
        'Rear AC Vents',
        'Acoustic windshield glass'
      ],
      technology: [
        '12.3 inch touchscreen',
        'Wireless Apple CarPlay/Android Auto',
        'Wireless Charging',
        'WiFi Hotspot (DuneTrip fitted)',
        'Heads-Up Display',
        '12.3 inch Digital Instrument Cluster'
      ],
      safetyFeatures: [
        'Toyota Safety Sense 3.0',
        'Pre-Collision & Lane Departure Alert',
        'Radar Cruise Control',
        'Blind Spot Monitor',
        '360° Backup Camera',
        '10 Airbags',
        'ABS + EBD & Vehicle Stability Control'
      ],
      amenities: [
        'Free WiFi',
        'Bottled Water (1 per passenger)',
        'USB Charging (All seats)',
        'Phone Holder',
        'Tissue Box & Hand Sanitiser'
      ],
      bestFor: [
        'Economy transfers',
        'Solo travelers',
        'Business commuting',
        'Environmentally conscious travel'
      ],
      notes: `Overview: The 2024 Toyota Camry is the backbone of DuneTrip's economy fleet — a midsize sedan that has earned a global reputation for reliability, comfort, and value.\n\nWhy Passengers Love It:\n- Exceptionally smooth and quiet ride\n- Spacious rear legroom\n- Rock-solid reliability\n- Excellent fuel efficiency`
    },
    {
      make: 'Mercedes-Benz',
      model: 'E-Class',
      year: 2024,
      color: 'Obsidian Black Metallic',
      plateNumber: 'DXB-E50212',
      rideTypeSlug: 'business-sedan',
      passengerCapacity: 3,
      luggageCapacity: 3,
      images: ['https://images.unsplash.com/photo-1563720223185-11003d516935?w=1200&q=80'],
      isActive: true,
      maintenanceStatus: 'ready',
      specifications: {
        'Generation': 'W214 (6th Generation)',
        'Body Style': '4-door Executive Sedan',
        'Engine': '2.0L 4-cylinder turbocharged',
        'Horsepower': '258 hp (E300)',
        'Torque': '400 Nm',
        'Transmission': '9G-TRONIC 9-speed automatic',
        'Drivetrain': 'Rear-wheel drive',
        'Fuel Type': 'Petrol',
        'Fuel Tank': '66 litres',
        'Fuel Economy': '6.8L / 100km',
        'Length': '4,949 mm',
        'Width': '1,880 mm',
        'Height': '1,468 mm',
        'Wheelbase': '2,960 mm',
        'Boot Space': '540 litres',
        'Top Speed': '250 km/h',
        '0–100 km/h': '6.3 seconds'
      },
      interiorFeatures: [
        '5 seats (3 passengers + driver)',
        'Nappa leather — heated and ventilated',
        '14-way power adjustable with memory',
        'Executive rear package — extra legroom',
        'Massage Function (Front seats)',
        '64-colour ambient lighting',
        '4-zone automatic climate control',
        'Acoustic double-glazed glass'
      ],
      technology: [
        'MBUX Superscreen (14.4" + 14.4")',
        'Rear Seat Tablet (11.6" OLED)',
        'Burmester Sound System (9-speaker)',
        'Wireless Apple CarPlay & Android Auto',
        'Augmented Reality Navigation',
        'Voice Control (Hey Mercedes)',
        '4x USB-C Charging Ports',
        'Wireless Charging'
      ],
      safetyFeatures: [
        'Active Brake & Steering Assist',
        'Active Lane Keeping & Blind Spot Assist',
        'Active Distance Assist DISTRONIC',
        'PRE-SAFE® System',
        '360° Camera & Parking Package',
        '9 Airbags',
        'Attention Assist'
      ],
      amenities: [
        'Free WiFi (4GB High-Speed)',
        'Bottled Water (Evian / Volvic)',
        'USB-C Charging (All seats)',
        'Newspaper / Magazine',
        'Leather Seats (Full Nappa)',
        'Meet & Greet Signage'
      ],
      bestFor: [
        'Corporate travel',
        'Airport executive transfers',
        'Business meetings',
        'Couples seeking luxury'
      ],
      notes: `Overview: The 2024 Mercedes-Benz E-Class is the definitive business sedan — a vehicle that has spent five generations perfecting the art of combining luxury with practicality. The latest W214 generation represents the most technologically advanced E-Class ever built.\n\nWhy Passengers Love It:\n- The most refined ride quality in its class\n- Rear seat tablet makes the journey productive\n- 4-zone climate means every passenger is comfortable\n- The Burmester sound system turns every journey into a concert`
    },
    {
      make: 'GMC',
      model: 'Yukon XL',
      year: 2024,
      color: 'Midnight Black Metallic',
      plateNumber: 'DXB-Y90024',
      rideTypeSlug: 'luxury-suv',
      passengerCapacity: 6,
      luggageCapacity: 6,
      images: ['https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1200&q=80'],
      isActive: true,
      maintenanceStatus: 'ready',
      specifications: {
        'Generation': '5th Generation (K2UC)',
        'Variant': 'Denali Ultimate',
        'Body Style': 'Full-size 3-row SUV',
        'Engine': '6.2L V8 EcoTec3',
        'Horsepower': '420 hp',
        'Torque': '624 Nm',
        'Transmission': '10-speed automatic',
        'Drivetrain': '4WD (selectable)',
        'Fuel Type': 'Petrol',
        'Fuel Tank': '98 litres',
        'Length': '5,641 mm',
        'Width': '2,059 mm',
        'Height': '1,928 mm',
        'Wheelbase': '3,302 mm',
        'Cargo Space': '1,389 litres (behind 2nd row)',
        'Top Speed': '180 km/h',
        '0–100 km/h': '6.8 seconds'
      },
      interiorFeatures: [
        '7–9 seats (6 passengers + driver config)',
        'Perforated full leather — Denali exclusive',
        '18-way power adjustable + massage (Front)',
        "Captain's chairs — heated and ventilated (2nd row)",
        '3rd Row power folding bench',
        'Tri-zone automatic climate control',
        'Enhanced acoustic noise insulation',
        'Power panoramic sunroof'
      ],
      technology: [
        '10.2 inch diagonal Infotainment Screen',
        'Dual 12.6" rear entertainment screens',
        'Bose Premium 14-speaker system',
        'Wireless Apple CarPlay & Android Auto',
        '15 inch diagonal Head-Up Display',
        '11 inch Digital Instrument Cluster',
        '6x USB-A & USB-C ports throughout',
        'WiFi Hotspot (Up to 8 devices)'
      ],
      safetyFeatures: [
        'HD Surround Vision (360° Camera)',
        'Automatic Emergency Braking',
        'Lane Change & Blind Zone Alert',
        'Adaptive Cruise Control',
        'Rear Cross Traffic & Pedestrian Alert',
        'Front & Rear Parking Sensors',
        '8 Airbags',
        'StabiliTrak Stability Control'
      ],
      amenities: [
        'Free WiFi (High-Speed for 8 devices)',
        'Bottled Water (2 per passenger)',
        "Leather Captain's Chairs",
        'Rear Entertainment (Dual Screens)',
        'Tri-zone Climate Control',
        'Child Seat (Up to 2 on request)',
        'Wheelchair Accessible (On request)',
        'Meet & Greet Signage'
      ],
      bestFor: [
        'Large families',
        'VIP delegations',
        'Heavy luggage transfers',
        'Long-distance desert highway travel'
      ],
      notes: `Overview: The 2024 GMC Yukon XL is the ultimate American luxury SUV — a full-size, full-presence vehicle that dominates Dubai's roads. The XL long-wheelbase adds unmatched space, making it the most spacious 6-passenger transfer vehicle in Dubai.\n\nWhy Passengers Love It:\n- The rear dual screens keep children entertained\n- Captain's chairs in the 2nd row feel like business class\n- Effortless V8 power for a serene journey\n- Panoramic sunroof for magical sunset drives\n- Massive boot space for 6 full suitcases`
    },
    {
      make: 'Mercedes-Benz',
      model: 'S-Class',
      year: 2024,
      color: 'Obsidian Black',
      plateNumber: 'DXB-S10024',
      rideTypeSlug: 'premium-limousine',
      passengerCapacity: 3,
      luggageCapacity: 3,
      images: ['https://images.unsplash.com/photo-1631295868223-63265b40d9e4?w=1200&q=80'],
      isActive: true,
      maintenanceStatus: 'ready',
      specifications: {
        'Generation': 'W223 (Current Generation)',
        'Variant': 'S 580 4MATIC',
        'Body Style': '4-door Ultra-luxury Sedan',
        'Engine': '4.0L V8 biturbo',
        'Horsepower': '503 hp',
        'Torque': '700 Nm',
        'Transmission': '9G-TRONIC 9-speed automatic',
        'Drivetrain': '4MATIC All-wheel drive',
        'Fuel Type': 'Petrol',
        'Fuel Tank': '76 litres',
        'Length': '5,179 mm',
        'Width': '1,954 mm',
        'Wheelbase': '3,106 mm (Long Wheelbase)',
        'Boot Space': '550 litres',
        'Top Speed': '250 km/h (limited)',
        '0–100 km/h': '4.9 seconds'
      },
      interiorFeatures: [
        '2+2 executive layout (3 passengers max)',
        'Exclusive Nappa leather — hand-stitched',
        '20-way power adjustment + massage (9 programs)',
        'Executive rear seats — 43.5° recline',
        'Power extending footrest',
        '4-zone automatic climate control',
        'Dynamic 64-colour ambient lighting',
        'Quieter than a Rolls-Royce at 100km/h'
      ],
      technology: [
        '12.8" OLED MBUX Infotainment',
        'Dual 11.6" OLED rear tablets',
        'Burmester 4D Sound (30 speakers, 1750W)',
        'Augmented Reality Windshield HUD',
        'ENERGIZING Comfort spa-sync',
        'MBUX AI Virtual Assistant',
        'Wireless Apple CarPlay & Android Auto',
        'Dedicated 4G WiFi Hotspot'
      ],
      safetyFeatures: [
        'DRIVE PILOT (Level 3 Autonomy)',
        'Active Distance Assist DISTRONIC',
        'E-ACTIVE BODY CONTROL road scanning',
        'PRE-SAFE® Impulse Side & PLUS',
        '360° 3D Surround Camera',
        'Night Vision Assist',
        '10 Airbags including Rear Airbag',
        'Active Steering & Lane Change Assist'
      ],
      amenities: [
        'Champagne / Sparkling Water on ice',
        'Premium Snacks & Evian Water',
        'Free WiFi (Dedicated 4G)',
        'Rear OLED Tablets & Massage Seats',
        'Privacy Glass & Fragrance System',
        'Chauffeur in formal black suit',
        'Red Carpet Service (On request)',
        'Meet & Greet (Always included)'
      ],
      bestFor: [
        'Heads of state & Royalty',
        'High-profile CEOs',
        'Wedding couples',
        'Ultimate luxury airport arrivals'
      ],
      notes: `Overview: The 2024 Mercedes-Benz S-Class is the benchmark by which all luxury vehicles are measured. The W223 generation takes this legacy to extraordinary new heights with the world's best automotive interior.\n\nChauffeur Profile: Driven by DuneTrip's most experienced chauffeurs (8y+ exp) in formal black suit and tie, ensuring absolute discretion.\n\nWhy Passengers Love It:\n- Rear seat reclines almost flat for total relaxation\n- Burmester 4D sound turns every journey into a concert\n- ENERGIZING program provides a spa-like journey\n- Rear OLED tablets for private boardroom or cinema experience`
    },
    {
      make: 'Toyota',
      model: 'Coaster',
      year: 2024,
      color: 'Polar White',
      plateNumber: 'DXB-C30024',
      rideTypeSlug: 'minibus',
      passengerCapacity: 14,
      luggageCapacity: 14,
      images: ['https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=1200&q=80'],
      isActive: true,
      maintenanceStatus: 'ready',
      specifications: {
        'Generation': 'B80 Series (Current)',
        'Body Style': 'Medium-duty Minibus',
        'Engine': '4.0L V6 Petrol',
        'Horsepower': '218 hp',
        'Torque': '317 Nm',
        'Transmission': '6-speed automatic',
        'Drivetrain': 'Rear-wheel drive',
        'Fuel Type': 'Petrol',
        'Fuel Tank': '100 litres',
        'Length': '6,990 mm',
        'Width': '2,080 mm',
        'Height': '2,570 mm',
        'Wheelbase': '3,935 mm',
        'Kerb Weight': '3,350 kg',
        'Top Speed': '140 km/h'
      },
      interiorFeatures: [
        '14 passengers + driver configuration',
        'Premium cloth with leather headrests',
        '2+1 seating arrangement with aisle',
        'All seats reclining for group comfort',
        '1,850 mm interior stand-up height',
        'Multi-zone roof-mounted AC',
        'Individual overhead AC vents & reading lights',
        'Wide low step entry for easy boarding'
      ],
      technology: [
        'Front-facing passenger monitor screen',
        'PA / Guide Microphone System',
        '4G High-speed WiFi (14 devices)',
        'Multiple USB Charging points throughout',
        'Bluetooth Audio Connectivity',
        'Reverse Camera & Rear Parking Sensors',
        'Infotainment system with guide support'
      ],
      safetyFeatures: [
        'ABS + EBD + Vehicle Stability Control',
        'Hill Start Assist Control',
        '3-point seat belts for all passengers',
        'Rear Emergency Exit Door',
        'Full First Aid & Fire Extinguisher kit',
        'Driver Airbag & Sturdy B80 Body'
      ],
      amenities: [
        'Free WiFi (High-Speed for 14 devices)',
        'Bottled Water (1 per passenger)',
        'Overhead Luggage Racks (Full length)',
        'PA / Guide Microphone',
        'Front Entertainment Screen',
        'Hand Sanitiser Dispenser',
        'Child Seat (On request)',
        'Wheelchair Access (On request)'
      ],
      bestFor: [
        'Corporate group transfers',
        'Wedding party transportation',
        'Hotel & Airport shuttles',
        'Tour groups & Travel agencies',
        'Sports teams & Delegations'
      ],
      notes: `Overview: The 2024 Toyota Coaster is the gold standard of group transportation in the Middle East. Legendary for its reliability, it is the definitive solution for group transfers of up to 14 passengers.\n\nWhy Groups Love It:\n- Everyone travels together — no splitting into multiple vehicles\n- The PA system means tour guides can speak to all passengers\n- Wide low step for easy boarding for children and elderly\n- Multiple USB points mean everyone can charge their phones\n- Overhead racks handle even the largest suitcases with ease`
    },
  ]

  for (const vehicle of vehicles) {
    const rideType = seededRideTypes.get(vehicle.rideTypeSlug)
    if (!rideType) continue

    await Vehicle.findOneAndUpdate(
      { plateNumber: vehicle.plateNumber },
      {
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        color: vehicle.color,
        plateNumber: vehicle.plateNumber,
        rideTypeId: rideType._id,
        passengerCapacity: vehicle.passengerCapacity,
        luggageCapacity: vehicle.luggageCapacity,
        images: vehicle.images,
        isActive: vehicle.isActive,
        maintenanceStatus: (vehicle as any).maintenanceStatus || 'ready',
        specifications: (vehicle as any).specifications || {},
        interiorFeatures: (vehicle as any).interiorFeatures || [],
        technology: (vehicle as any).technology || [],
        safetyFeatures: (vehicle as any).safetyFeatures || [],
        amenities: (vehicle as any).amenities || [],
        bestFor: (vehicle as any).bestFor || [],
        notes: (vehicle as any).notes || '',
      },
      { upsert: true, new: true }
    )
  }
  console.log('✅ Vehicles seeded (5)')

  // ── 5. Hotels ────────────────────────────────────────────────────────────
  const hotels = [
    {
      name: 'Burj Al Arab', slug: 'burj-al-arab',
      description: 'The world\'s most luxurious hotel, rising 321 metres above the Arabian Gulf on its own artificial island. An iconic Dubai landmark with unmatched service.',
      shortDescription: 'The world\'s most iconic 7-star hotel on its own island.',
      stars: 7, category: 'ultra-luxury',
      coverImage: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80',
        'https://images.unsplash.com/photo-1563911302283-d2bc129e7570?w=800&q=80',
        'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&q=80',
      ],
      location: { address: 'Jumeirah Beach Road, Umm Suqeim', area: 'Jumeirah Beach', city: 'Dubai', country: 'UAE', coordinates: [55.1853, 25.1412] },
      amenities: ['Private Beach', 'Helicopter Pad', 'Multiple Michelin Restaurants', 'Spa', 'Indoor Pool', 'Butler Service', 'Rolls-Royce Fleet'],
      tags: ['iconic', 'luxury', 'beachfront', 'romantic'],
      checkInTime: '15:00', checkOutTime: '12:00',
      transferPrice: 250, distanceFromAirport: 24,
      rating: 4.9, reviewCount: 2847, isFeatured: true, isActive: true,
    },
    {
      name: 'Atlantis The Palm', slug: 'atlantis-the-palm',
      description: 'A legendary resort on the iconic Palm Jumeirah, offering extraordinary experiences including Aquaventure Waterpark and The Lost Chambers Aquarium.',
      shortDescription: 'Legendary resort with waterpark on Palm Jumeirah.',
      stars: 5, category: 'ultra-luxury',
      coverImage: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80',
        'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=800&q=80',
        'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80',
      ],
      location: { address: 'Crescent Road, Palm Jumeirah', area: 'Palm Jumeirah', city: 'Dubai', country: 'UAE', coordinates: [55.1172, 25.1304] },
      amenities: ['Aquaventure Waterpark', 'Private Beach', 'Aquarium', 'Dolphin Bay', 'Spa', '23 Restaurants', 'Pools'],
      tags: ['family', 'beachfront', 'waterpark', 'luxury'],
      checkInTime: '15:00', checkOutTime: '12:00',
      transferPrice: 200, distanceFromAirport: 32,
      rating: 4.7, reviewCount: 4521, isFeatured: true, isActive: true,
    },
    {
      name: 'Armani Hotel Dubai', slug: 'armani-hotel-dubai',
      description: 'The world\'s first Armani Hotel, located within Burj Khalifa. Refined luxury with Giorgio Armani\'s personal design philosophy.',
      shortDescription: 'The world\'s first Armani Hotel inside Burj Khalifa.',
      stars: 5, category: 'ultra-luxury',
      coverImage: 'https://images.unsplash.com/photo-1606046604972-77cc76aee944?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1606046604972-77cc76aee944?w=800&q=80',
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80',
        'https://images.unsplash.com/photo-1591088398332-8a7791972843?w=800&q=80',
      ],
      location: { address: 'Burj Khalifa, Downtown Dubai', area: 'Downtown Dubai', city: 'Dubai', country: 'UAE', coordinates: [55.2744, 25.1972] },
      amenities: ['Burj Khalifa Access', 'Spa', 'Rooftop Pool', 'Multiple Restaurants', 'Butler Service'],
      tags: ['iconic', 'luxury', 'downtown', 'design'],
      checkInTime: '15:00', checkOutTime: '12:00',
      transferPrice: 180, distanceFromAirport: 19,
      rating: 4.8, reviewCount: 1203, isFeatured: true, isActive: true,
    },
    {
      name: 'Address Boulevard', slug: 'address-boulevard',
      description: 'Sophisticated urban luxury hotel in the heart of Downtown Dubai, offering stunning views of Burj Khalifa and Dubai Fountain.',
      shortDescription: 'Chic luxury hotel with Burj Khalifa views in Downtown.',
      stars: 5, category: 'luxury',
      coverImage: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80',
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80',
      ],
      location: { address: 'Boulevard Road, Downtown Dubai', area: 'Downtown Dubai', city: 'Dubai', country: 'UAE', coordinates: [55.2823, 25.1985] },
      amenities: ['Rooftop Infinity Pool', 'Spa', 'Multiple Restaurants', 'Fitness Centre', 'Concierge'],
      tags: ['downtown', 'luxury', 'city-view', 'business'],
      checkInTime: '15:00', checkOutTime: '12:00',
      transferPrice: 170, distanceFromAirport: 20,
      rating: 4.6, reviewCount: 890, isFeatured: false, isActive: true,
    },
    {
      name: 'JW Marriott Marquis', slug: 'jw-marriott-marquis',
      description: 'The world\'s tallest hotel, twin towers offering exceptional service in Business Bay with magnificent city and creek views.',
      shortDescription: 'World\'s tallest hotel with stunning city views in Business Bay.',
      stars: 5, category: 'luxury',
      coverImage: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80',
        'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80',
        'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&q=80',
      ],
      location: { address: 'Sheikh Zayed Road, Business Bay', area: 'Business Bay', city: 'Dubai', country: 'UAE', coordinates: [55.2868, 25.1833] },
      amenities: ['10 Restaurants', 'Spa & Wellness', 'Outdoor Pool', 'Tennis Courts', 'Business Centre'],
      tags: ['business', 'luxury', 'city-view', 'restaurants'],
      checkInTime: '15:00', checkOutTime: '12:00',
      transferPrice: 160, distanceFromAirport: 18,
      rating: 4.5, reviewCount: 2103, isFeatured: false, isActive: true,
    },
    {
      name: 'Rove City Centre', slug: 'rove-city-centre',
      description: 'Modern and social hotel adjacent to Deira City Centre mall. Perfect for budget-conscious travellers who want comfort and convenience.',
      shortDescription: 'Modern mid-range hotel next to Deira City Centre mall.',
      stars: 3, category: 'midrange',
      coverImage: 'https://images.unsplash.com/photo-1587213811864-c814f25e8987?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1587213811864-c814f25e8987?w=800&q=80',
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80',
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
      ],
      location: { address: 'Al Garhoud, Deira', area: 'Deira', city: 'Dubai', country: 'UAE', coordinates: [55.3508, 25.2478] },
      amenities: ['Pool', 'Gym', 'Free Wi-Fi', 'Restaurant', 'Mall Access'],
      tags: ['budget-friendly', 'central', 'shopping', 'modern'],
      checkInTime: '14:00', checkOutTime: '11:00',
      transferPrice: 80, distanceFromAirport: 5,
      rating: 4.2, reviewCount: 3200, isFeatured: false, isActive: true,
    },
    {
      name: 'One&Only The Palm', slug: 'one-and-only-the-palm',
      description: 'Intimate luxury resort on Palm Jumeirah\'s west crescent, offering a tranquil beachfront retreat with world-class cuisine.',
      shortDescription: 'Intimate beachfront luxury resort on Palm Jumeirah.',
      stars: 5, category: 'ultra-luxury',
      coverImage: 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=800&q=80',
        'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80',
        'https://images.unsplash.com/photo-1439130490301-25e322d88054?w=800&q=80',
      ],
      location: { address: 'West Crescent, Palm Jumeirah', area: 'Palm Jumeirah', city: 'Dubai', country: 'UAE', coordinates: [55.1031, 25.1125] },
      amenities: ['Private Beach', 'Infinity Pool', 'ESPA Spa', 'Fitness Centre', '3 Restaurants', 'Water Sports'],
      tags: ['romantic', 'beachfront', 'intimate', 'luxury'],
      checkInTime: '15:00', checkOutTime: '12:00',
      transferPrice: 220, distanceFromAirport: 35,
      rating: 4.8, reviewCount: 765, isFeatured: true, isActive: true,
    },
    {
      name: 'ibis Dubai Al Barsha', slug: 'ibis-dubai-al-barsha',
      description: 'Smart, comfortable budget hotel in Al Barsha, close to Mall of the Emirates. Great value with easy metro access.',
      shortDescription: 'Smart budget hotel near Mall of the Emirates with metro access.',
      stars: 3, category: 'budget',
      coverImage: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80',
        'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=800&q=80',
        'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800&q=80',
      ],
      location: { address: 'Al Barsha, Near Mall of the Emirates', area: 'Al Barsha', city: 'Dubai', country: 'UAE', coordinates: [55.2007, 25.1195] },
      amenities: ['Restaurant', 'Bar', 'Free Wi-Fi', '24hr Front Desk', 'Metro Access'],
      tags: ['budget', 'metro-access', 'mall', 'value'],
      checkInTime: '14:00', checkOutTime: '12:00',
      transferPrice: 60, distanceFromAirport: 22,
      rating: 4.0, reviewCount: 5100, isFeatured: false, isActive: true,
    },
  ]

  for (const hotel of hotels) {
    await Hotel.findOneAndUpdate({ slug: hotel.slug }, hotel, { upsert: true, new: true })
  }
  console.log('✅ Hotels seeded (8)')

  // ── 6. Attractions (8 original + 6 new) ──────────────────────────────────
  const attractions = [
    // ── Original 8 ──
    {
      name: 'Burj Khalifa', slug: 'burj-khalifa',
      description: 'Standing at 828 metres, the Burj Khalifa is the world\'s tallest building. Take the At the Top observation deck for breathtaking 360° views over Dubai and beyond.',
      shortDescription: 'The world\'s tallest building at 828m with incredible observation decks.',
      category: 'landmark',
      coverImage: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80',
        'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=800&q=80',
        'https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=800&q=80',
      ],
      location: { address: 'Downtown Dubai', area: 'Downtown Dubai', city: 'Dubai', coordinates: [55.2744, 25.1972] },
      admissionFee: { adult: 149, child: 119, currency: 'AED' },
      openingHours: { monday: '10:00 AM - 10:00 PM', tuesday: '10:00 AM - 10:00 PM', wednesday: '10:00 AM - 10:00 PM', thursday: '10:00 AM - 10:00 PM', friday: '10:00 AM - 11:00 PM', saturday: '10:00 AM - 11:00 PM', sunday: '10:00 AM - 10:00 PM' },
      duration: '2-3 hours', tips: 'Book online in advance to save AED 20. Visit at sunset for magical views.',
      tags: ['iconic', 'views', 'photography', 'family'],
      transferPrice: 70, distanceFromAirport: 19,
      rating: 4.8, reviewCount: 31200, isFeatured: true, isActive: true,
    },
    {
      name: 'The Dubai Mall', slug: 'dubai-mall',
      description: 'The world\'s largest shopping mall by total area. Home to over 1,200 stores, Dubai Aquarium, an Olympic-size ice rink, and the spectacular Dubai Fountain.',
      shortDescription: 'World\'s largest mall with aquarium, ice rink, and Dubai Fountain.',
      category: 'shopping',
      coverImage: 'https://images.unsplash.com/photo-1585938389612-a552a28d6914?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1585938389612-a552a28d6914?w=800&q=80',
        'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80',
        'https://images.unsplash.com/photo-1519566335946-e6f65f0f4fdf?w=800&q=80',
      ],
      location: { address: 'Financial Centre Road, Downtown Dubai', area: 'Downtown Dubai', city: 'Dubai', coordinates: [55.2796, 25.1985] },
      admissionFee: { adult: 0, child: 0, currency: 'AED' },
      openingHours: { monday: '10:00 AM - 12:00 AM', tuesday: '10:00 AM - 12:00 AM', wednesday: '10:00 AM - 12:00 AM', thursday: '10:00 AM - 12:00 AM', friday: '10:00 AM - 1:00 AM', saturday: '10:00 AM - 1:00 AM', sunday: '10:00 AM - 12:00 AM' },
      duration: '3-5 hours', tips: 'Visit at 6 PM on weekdays to see the free Dubai Fountain show at the doorstep.',
      tags: ['shopping', 'entertainment', 'family', 'food'],
      transferPrice: 70, distanceFromAirport: 19,
      rating: 4.6, reviewCount: 44800, isFeatured: true, isActive: true,
    },
    {
      name: 'Dubai Frame', slug: 'dubai-frame',
      description: 'A magnificent architectural landmark shaped like a giant picture frame, offering panoramic views of old and new Dubai from 150 metres up with a glass-floored sky bridge.',
      shortDescription: 'Giant picture frame offering views of old and new Dubai from 150m.',
      category: 'landmark',
      coverImage: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=800&q=80',
        'https://images.unsplash.com/photo-1512632578888-169bbbc64f33?w=800&q=80',
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
      ],
      location: { address: 'Zabeel Park, Zabeel, Dubai', area: 'Zabeel', city: 'Dubai', coordinates: [55.2997, 25.2351] },
      admissionFee: { adult: 50, child: 30, currency: 'AED' },
      openingHours: { monday: '9:00 AM - 9:00 PM', tuesday: '9:00 AM - 9:00 PM', wednesday: '9:00 AM - 9:00 PM', thursday: '9:00 AM - 9:00 PM', friday: '9:00 AM - 9:00 PM', saturday: '9:00 AM - 9:00 PM', sunday: '9:00 AM - 9:00 PM' },
      duration: '1-2 hours', tips: 'Visit at golden hour for the best photos. The glass floor can be nerve-wracking — worth it!',
      tags: ['views', 'architecture', 'photography', 'landmark'],
      transferPrice: 55, distanceFromAirport: 12,
      rating: 4.4, reviewCount: 8900, isFeatured: false, isActive: true,
    },
    {
      name: 'Palm Jumeirah', slug: 'palm-jumeirah',
      description: 'The world\'s largest artificial island, shaped like a palm tree and home to luxury hotels, residences, and beaches. A true engineering wonder visible from space.',
      shortDescription: 'The world\'s largest artificial island — an engineering marvel.',
      category: 'landmark',
      coverImage: 'https://images.unsplash.com/photo-1569263979104-865ab7cd8d13?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1569263979104-865ab7cd8d13?w=800&q=80',
        'https://images.unsplash.com/photo-1570957936583-0a64e3e0bb20?w=800&q=80',
        'https://images.unsplash.com/photo-1596627116790-af6f46dddbfd?w=800&q=80',
      ],
      location: { address: 'Palm Jumeirah, Dubai', area: 'Palm Jumeirah', city: 'Dubai', coordinates: [55.1172, 25.1124] },
      admissionFee: { adult: 0, child: 0, currency: 'AED' },
      openingHours: { monday: 'Open 24 hours', tuesday: 'Open 24 hours', wednesday: 'Open 24 hours', thursday: 'Open 24 hours', friday: 'Open 24 hours', saturday: 'Open 24 hours', sunday: 'Open 24 hours' },
      duration: '2-4 hours', tips: 'Take the Palm Monorail for the full experience. Visit Atlantis Aquaventure while you\'re here.',
      tags: ['iconic', 'beachfront', 'views', 'family'],
      transferPrice: 90, distanceFromAirport: 32,
      rating: 4.5, reviewCount: 19400, isFeatured: true, isActive: true,
    },
    {
      name: 'Dubai Creek & Old Souk', slug: 'dubai-creek-souk',
      description: 'The historic heart of Dubai. Cross the creek by traditional abra, explore the Gold Souk with its dazzling displays, and meander through the aromatic Spice Souk.',
      shortDescription: 'Historic Dubai with traditional abras, Gold Souk, and Spice Souk.',
      category: 'cultural',
      coverImage: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&q=80',
        'https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=800&q=80',
        'https://images.unsplash.com/photo-1553697388-94e804e2f0f6?w=800&q=80',
      ],
      location: { address: 'Al Seef, Deira, Dubai', area: 'Deira', city: 'Dubai', coordinates: [55.3018, 25.2697] },
      admissionFee: { adult: 0, child: 0, currency: 'AED' },
      openingHours: { monday: '9:00 AM - 10:00 PM', tuesday: '9:00 AM - 10:00 PM', wednesday: '9:00 AM - 10:00 PM', thursday: '9:00 AM - 10:00 PM', friday: '2:00 PM - 11:00 PM', saturday: '9:00 AM - 11:00 PM', sunday: '9:00 AM - 10:00 PM' },
      duration: '2-3 hours', tips: 'Haggling is expected and part of the experience! Go early morning or evening to avoid the heat.',
      tags: ['cultural', 'historic', 'shopping', 'authentic'],
      transferPrice: 40, distanceFromAirport: 8,
      rating: 4.5, reviewCount: 22300, isFeatured: false, isActive: true,
    },
    {
      name: 'Dubai Desert Safari', slug: 'dubai-desert-safari',
      description: 'Experience the authentic Arabian desert with dune bashing, camel rides, sandboarding, and a traditional Bedouin camp dinner under the stars with live entertainment.',
      shortDescription: 'Dune bashing, camel rides, and Bedouin dinner under the stars.',
      category: 'adventure',
      coverImage: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80',
        'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=800&q=80',
        'https://images.unsplash.com/photo-1542401886-65d6c61db217?w=800&q=80',
      ],
      location: { address: 'Al Lahbab Desert, Dubai', area: 'Al Lahbab', city: 'Dubai', coordinates: [55.5665, 24.8928] },
      admissionFee: { adult: 180, child: 120, currency: 'AED' },
      openingHours: { monday: '3:30 PM - 9:30 PM', tuesday: '3:30 PM - 9:30 PM', wednesday: '3:30 PM - 9:30 PM', thursday: '3:30 PM - 9:30 PM', friday: '3:30 PM - 9:30 PM', saturday: '3:30 PM - 9:30 PM', sunday: '3:30 PM - 9:30 PM' },
      duration: '6 hours', tips: 'Wear comfortable, loose clothing. Avoid heavy meals beforehand if you are sensitive to motion.',
      tags: ['adventure', 'cultural', 'family', 'outdoor', 'evening'],
      transferPrice: 120, distanceFromAirport: 55,
      rating: 4.7, reviewCount: 15600, isFeatured: true, isActive: true,
    },
    {
      name: 'Global Village', slug: 'global-village',
      description: 'A seasonal multicultural festival park with pavilions from over 90 countries, featuring cuisine, entertainment, shopping, and cultural performances. Open October to April.',
      shortDescription: 'Multicultural festival park with 90+ country pavilions. Oct–Apr.',
      category: 'entertainment',
      coverImage: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80',
        'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80',
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80',
      ],
      location: { address: 'Sheikh Mohammed Bin Zayed Road, Dubai', area: 'Dubailand', city: 'Dubai', coordinates: [55.3080, 25.0698] },
      admissionFee: { adult: 25, child: 0, currency: 'AED' },
      openingHours: { monday: '4:00 PM - 12:00 AM', tuesday: '4:00 PM - 12:00 AM', wednesday: '4:00 PM - 12:00 AM', thursday: '4:00 PM - 12:00 AM', friday: '4:00 PM - 1:00 AM', saturday: '4:00 PM - 1:00 AM', sunday: '4:00 PM - 12:00 AM' },
      duration: '3-4 hours', tips: 'Weeknights are much quieter. Try street food from different pavilions — each country brings authentic flavours.',
      tags: ['family', 'cultural', 'food', 'entertainment', 'seasonal'],
      transferPrice: 80, distanceFromAirport: 30,
      rating: 4.6, reviewCount: 28900, isFeatured: false, isActive: true,
    },
    {
      name: 'Museum of the Future', slug: 'museum-of-the-future',
      description: 'Billed as the most beautiful building on earth, this architectural marvel explores future technologies and human innovation with immersive, multi-sensory experiences.',
      shortDescription: 'Architectural marvel exploring future tech with immersive experiences.',
      category: 'cultural',
      coverImage: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=800&q=80',
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
        'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&q=80',
      ],
      location: { address: 'Sheikh Zayed Road, Trade Centre, Dubai', area: 'Trade Centre', city: 'Dubai', coordinates: [55.2814, 25.2198] },
      admissionFee: { adult: 149, child: 149, currency: 'AED' },
      openingHours: { monday: '10:00 AM - 6:00 PM', tuesday: '10:00 AM - 6:00 PM', wednesday: '10:00 AM - 6:00 PM', thursday: '10:00 AM - 6:00 PM', friday: '10:00 AM - 8:00 PM', saturday: '10:00 AM - 8:00 PM', sunday: 'Closed' },
      duration: '2-3 hours', tips: 'Book weeks in advance as it sells out. The building exterior is worth seeing even without a ticket.',
      tags: ['cultural', 'technology', 'architecture', 'unique'],
      transferPrice: 65, distanceFromAirport: 18,
      rating: 4.7, reviewCount: 7800, isFeatured: true, isActive: true,
    },

    // ── 6 New Attractions ──
    {
      name: 'Dubai Miracle Garden', slug: 'dubai-miracle-garden',
      description: 'The world\'s largest natural flower garden with over 150 million flowers blooming across 72,000 square metres. Stunning floral sculptures including full-size Airbus A380 covered in flowers.',
      shortDescription: 'World\'s largest flower garden with 150 million blooms. Open Nov–Apr.',
      category: 'nature',
      coverImage: 'https://images.unsplash.com/photo-1607013407627-6352b8ec4d4b?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1607013407627-6352b8ec4d4b?w=800&q=80',
        'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&q=80',
        'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80',
      ],
      location: { address: 'Al Barsha South, Dubai', area: 'Al Barsha South', city: 'Dubai', coordinates: [55.2447, 25.0601] },
      admissionFee: { adult: 55, child: 40, currency: 'AED' },
      openingHours: { monday: '9:00 AM - 9:00 PM', tuesday: '9:00 AM - 9:00 PM', wednesday: '9:00 AM - 9:00 PM', thursday: '9:00 AM - 9:00 PM', friday: '9:00 AM - 11:00 PM', saturday: '9:00 AM - 11:00 PM', sunday: '9:00 AM - 9:00 PM' },
      duration: '2-3 hours', tips: 'Visit on a weekday morning for fewer crowds. Opens November — closed in summer.',
      tags: ['nature', 'photography', 'family', 'romantic', 'seasonal'],
      transferPrice: 75, distanceFromAirport: 28,
      rating: 4.6, reviewCount: 18400, isFeatured: true, isActive: true,
    },
    {
      name: 'IMG Worlds of Adventure', slug: 'img-worlds-of-adventure',
      description: 'The world\'s largest indoor theme park covering 1.5 million square feet. Home to Marvel, Cartoon Network, and Lost Valley dinosaur zones with thrilling rides for all ages.',
      shortDescription: 'World\'s largest indoor theme park with Marvel & Cartoon Network zones.',
      category: 'entertainment',
      coverImage: 'https://images.unsplash.com/photo-1537440374-c9b7b6e84e04?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1537440374-c9b7b6e84e04?w=800&q=80',
        'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&q=80',
        'https://images.unsplash.com/photo-1573575155376-b5010099301b?w=800&q=80',
      ],
      location: { address: 'Sheikh Mohammed Bin Zayed Road, Dubai', area: 'City of Arabia', city: 'Dubai', coordinates: [55.3224, 25.0723] },
      admissionFee: { adult: 299, child: 249, currency: 'AED' },
      openingHours: { monday: '11:00 AM - 10:00 PM', tuesday: '11:00 AM - 10:00 PM', wednesday: '11:00 AM - 10:00 PM', thursday: '11:00 AM - 10:00 PM', friday: '11:00 AM - 11:00 PM', saturday: '11:00 AM - 11:00 PM', sunday: '11:00 AM - 10:00 PM' },
      duration: '5-8 hours', tips: 'Buy tickets online for a discount. Arrive early — popular rides have long queues after noon.',
      tags: ['family', 'entertainment', 'adventure', 'indoor', 'kids'],
      transferPrice: 85, distanceFromAirport: 32,
      rating: 4.5, reviewCount: 12300, isFeatured: true, isActive: true,
    },
    {
      name: 'Dubai Aquarium & Underwater Zoo', slug: 'dubai-aquarium',
      description: 'One of the world\'s largest suspended aquariums inside Dubai Mall. Home to thousands of aquatic animals including sharks and rays. Walk through a 48-metre underwater tunnel.',
      shortDescription: 'One of the world\'s largest aquariums with a stunning underwater tunnel.',
      category: 'entertainment',
      coverImage: 'https://images.unsplash.com/photo-1509128841709-3ebb08902f24?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1509128841709-3ebb08902f24?w=800&q=80',
        'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80',
        'https://images.unsplash.com/photo-1571752726703-5e7d1f6a986d?w=800&q=80',
      ],
      location: { address: 'Dubai Mall, Downtown Dubai', area: 'Downtown Dubai', city: 'Dubai', coordinates: [55.2796, 25.1985] },
      admissionFee: { adult: 130, child: 100, currency: 'AED' },
      openingHours: { monday: '10:00 AM - 11:00 PM', tuesday: '10:00 AM - 11:00 PM', wednesday: '10:00 AM - 11:00 PM', thursday: '10:00 AM - 11:00 PM', friday: '10:00 AM - 12:00 AM', saturday: '10:00 AM - 12:00 AM', sunday: '10:00 AM - 11:00 PM' },
      duration: '1-2 hours', tips: 'Viewing the aquarium from outside Dubai Mall is free. Pay only to enter the tunnel and zoo.',
      tags: ['family', 'kids', 'marine', 'indoor', 'entertainment'],
      transferPrice: 70, distanceFromAirport: 19,
      rating: 4.5, reviewCount: 21600, isFeatured: false, isActive: true,
    },
    {
      name: 'Jumeirah Beach', slug: 'jumeirah-beach',
      description: 'Dubai\'s most famous public beach stretching along the Jumeirah coastline with pristine white sand and clear turquoise waters. Stunning views of Burj Al Arab from the shore.',
      shortDescription: 'Pristine white sand beach with iconic Burj Al Arab views.',
      category: 'beach',
      coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
        'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80',
        'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&q=80',
      ],
      location: { address: 'Jumeirah Beach Road, Jumeirah', area: 'Jumeirah', city: 'Dubai', coordinates: [55.1944, 25.1657] },
      admissionFee: { adult: 0, child: 0, currency: 'AED' },
      openingHours: { monday: 'Open 24 hours', tuesday: 'Open 24 hours', wednesday: 'Open 24 hours', thursday: 'Open 24 hours', friday: 'Open 24 hours', saturday: 'Open 24 hours', sunday: 'Open 24 hours' },
      duration: '2-4 hours', tips: 'Visit early morning or after 4 PM to avoid peak sun. Kite Beach nearby is great for watersports.',
      tags: ['beach', 'outdoor', 'family', 'free', 'swimming'],
      transferPrice: 55, distanceFromAirport: 22,
      rating: 4.6, reviewCount: 34500, isFeatured: true, isActive: true,
    },
    {
      name: 'Dubai Opera', slug: 'dubai-opera',
      description: 'A stunning dhow-shaped multi-format performing arts venue in the heart of Downtown Dubai. Hosts world-class opera, ballet, theatre, concerts, and art exhibitions.',
      shortDescription: 'Iconic dhow-shaped performing arts venue in Downtown Dubai.',
      category: 'cultural',
      coverImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80',
        'https://images.unsplash.com/photo-1543807535-eceef0bc6599?w=800&q=80',
      ],
      location: { address: 'Downtown Dubai, Sheikh Mohammed Bin Rashid Blvd', area: 'Downtown Dubai', city: 'Dubai', coordinates: [55.2765, 25.1948] },
      admissionFee: { adult: 200, child: 150, currency: 'AED' },
      openingHours: { monday: '10:00 AM - 11:00 PM', tuesday: '10:00 AM - 11:00 PM', wednesday: '10:00 AM - 11:00 PM', thursday: '10:00 AM - 11:00 PM', friday: '10:00 AM - 11:00 PM', saturday: '10:00 AM - 11:00 PM', sunday: '10:00 AM - 11:00 PM' },
      duration: '2-3 hours', tips: 'Check the schedule and book tickets in advance. The rooftop terrace has stunning Burj Khalifa views.',
      tags: ['cultural', 'arts', 'music', 'architecture', 'romantic'],
      transferPrice: 65, distanceFromAirport: 20,
      rating: 4.7, reviewCount: 9200, isFeatured: false, isActive: true,
    },
    {
      name: 'Dubai Marina Walk', slug: 'dubai-marina-walk',
      description: 'A vibrant 7km waterfront promenade lined with restaurants, cafes, and luxury yachts. Enjoy stunning views of the Marina skyline, take a boat tour, or dine al fresco by the water.',
      shortDescription: '7km waterfront promenade with restaurants, yachts, and skyline views.',
      category: 'entertainment',
      coverImage: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=800&q=80',
        'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800&q=80',
        'https://images.unsplash.com/photo-1582672060674-bc2bd808a8b5?w=800&q=80',
      ],
      location: { address: 'Dubai Marina, Sheikh Zayed Road', area: 'Dubai Marina', city: 'Dubai', coordinates: [55.1458, 25.0777] },
      admissionFee: { adult: 0, child: 0, currency: 'AED' },
      openingHours: { monday: 'Open 24 hours', tuesday: 'Open 24 hours', wednesday: 'Open 24 hours', thursday: 'Open 24 hours', friday: 'Open 24 hours', saturday: 'Open 24 hours', sunday: 'Open 24 hours' },
      duration: '2-3 hours', tips: 'Best visited in the evening when the skyline is lit up. Take the Dubai Tram for easy access.',
      tags: ['dining', 'outdoor', 'romantic', 'waterfront', 'free'],
      transferPrice: 90, distanceFromAirport: 35,
      rating: 4.6, reviewCount: 27800, isFeatured: true, isActive: true,
    },
  ]

  for (const attraction of attractions) {
    await Attraction.findOneAndUpdate({ slug: attraction.slug }, attraction, { upsert: true, new: true })
  }
  console.log('✅ Attractions seeded (14)')

  // ── 7. Site Pages ───────────────────────────────────────────────────────────
  const sitePages = [
    {
      pageKey: 'about',
      pageType: 'static',
      routePath: '/about',
      title: 'About DuneTrip',
      summary: 'Premium Dubai transfers, curated stays, and signature experiences run by locals.',
      sections: [
        {
          sectionKey: 'about-hero',
          sectionType: 'hero',
          eyebrow: 'Our Story',
          title: 'Dubai hospitality, perfected.',
          subtitle:
            'We combine luxury transport, handpicked hotels, and insider attractions to make every arrival feel effortless.',
          ctaPrimary: { label: 'Book a transfer', href: '/transfers' },
          ctaSecondary: { label: 'Plan a trip', href: '/trip-planner' },
          image: {
            url: 'https://images.unsplash.com/photo-1505761671935-60b3a7427bad?w=1200&q=80',
            alt: 'Dubai skyline at dusk',
          },
          isVisible: true,
          sortOrder: 1,
        },
        {
          sectionKey: 'about-rich-text',
          sectionType: 'rich-text',
          title: 'What makes us different',
          body:
            'Locally based, verified drivers, transparent pricing in AED, live support, and curated partners from airports to attractions.',
          isVisible: true,
          sortOrder: 2,
        },
        {
          sectionKey: 'about-faq',
          sectionType: 'faq',
          title: 'FAQ',
          faqs: [
            {
              question: 'Do you cover all Dubai airports?',
              answer: 'Yes — DXB, DWC, and SHJ with meet & greet available.',
              sortOrder: 1,
            },
            {
              question: 'Can I book hotels and transfers together?',
              answer: 'Yes. Use Trip Planner or contact support to bundle your stay with transfers.',
              sortOrder: 2,
            },
          ],
          isVisible: true,
          sortOrder: 3,
        },
      ],
      seo: {
        title: 'About DuneTrip | Dubai Transfers & Stays',
        description: 'Meet DuneTrip: Dubai locals delivering premium airport transfers, curated hotels, and signature experiences.',
        keywords: ['Dubai transfers', 'Dubai airport taxi', 'luxury transfers', 'Dubai hotels', 'DuneTrip'],
      },
      status: 'published',
      isActive: true,
      version: 1,
      publishedAt: new Date(),
    },
  ]

  for (const page of sitePages) {
    await SitePage.findOneAndUpdate({ pageKey: page.pageKey }, page, { upsert: true, new: true })
  }
  console.log(`✅ Site pages seeded (${sitePages.length})`)

  await mongoose.disconnect()
  console.log('\n🎉 Seed complete! You can now run the app.')
  console.log(`   Admin login: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`)
})
