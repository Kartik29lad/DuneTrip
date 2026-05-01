import '@/lib/loadEnv'
import mongoose from 'mongoose'
import RideType from '../models/RideType'
import Vehicle from '../models/Vehicle'

async function seedFleet() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const rideTypes = [
      {
        name: 'Business Sedan',
        slug: 'business-sedan',
        description: 'The preferred choice for the modern executive. Discrete, elegant, and perfectly appointed for comfortable urban travel.',
        icon: 'car',
        coverImage: 'https://images.unsplash.com/photo-1554673892-000305886d34?q=80&w=2000&auto=format&fit=crop',
        images: [
          'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop'
        ],
        passengerCapacity: 3,
        luggageCapacity: 2,
        features: ['Professional Chauffeur', 'Onboard Wi-Fi', 'Leather Interior'],
        pricingRule: { basePrice: 150, pricePerKm: 4, minimumPrice: 180, airportSurcharge: 25, currency: 'AED' },
        isPopular: true,
        isActive: true
      },
      {
        name: 'Luxury First-Class',
        slug: 'luxury-first-class',
        description: 'The absolute pinnacle of private transportation. Featuring the Mercedes S-Class and BMW 7-Series.',
        icon: 'diamond',
        coverImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=2000&auto=format&fit=crop',
        images: [
          'https://images.unsplash.com/photo-1563720223185-11003d516905?q=80&w=1000&auto=format&fit=crop'
        ],
        passengerCapacity: 3,
        luggageCapacity: 2,
        features: ['Elite Chauffeur', 'Heated/Massaging Seats', 'Meet & Greet'],
        pricingRule: { basePrice: 280, pricePerKm: 6, minimumPrice: 350, airportSurcharge: 45, currency: 'AED' },
        isPopular: true,
        isActive: true
      },
      {
        name: 'Premium SUV',
        slug: 'premium-suv',
        description: 'Ideal for families or those traveling with significant luggage.',
        icon: 'shield',
        coverImage: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?q=80&w=2000&auto=format&fit=crop',
        images: [
          'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1000&auto=format&fit=crop'
        ],
        passengerCapacity: 6,
        luggageCapacity: 5,
        features: ['High-Capacity Luggage', 'Multi-Zone AC', 'Panoramic Moonroof'],
        pricingRule: { basePrice: 200, pricePerKm: 5, minimumPrice: 250, airportSurcharge: 35, currency: 'AED' },
        isPopular: false,
        isActive: true
      },
      {
        name: 'Group Minibus',
        slug: 'group-minibus',
        description: 'The definitive solution for group transfers. Ideal for corporate shuttles and tour groups.',
        icon: 'bus',
        coverImage: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2000&auto=format&fit=crop',
        images: [
          'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=1000&auto=format&fit=crop'
        ],
        passengerCapacity: 14,
        luggageCapacity: 14,
        features: ['PA / Microphone System', 'Front monitor', 'Overhead Luggage Racks'],
        pricingRule: { basePrice: 200, pricePerKm: 5, minimumPrice: 250, airportSurcharge: 40, currency: 'AED' },
        isPopular: false,
        isActive: true
      }
    ]

    for (const data of rideTypes) {
      await RideType.findOneAndUpdate(
        { slug: data.slug },
        data,
        { upsert: true, new: true }
      )
    }

    // --- Seed High-Fidelity Vehicles ---
    const minibusType = await RideType.findOne({ slug: 'group-minibus' })

    if (minibusType) {
      const coaster = {
        make: 'Toyota',
        model: 'Coaster',
        year: 2024,
        color: 'Polar White',
        plateNumber: 'DXB 55024',
        vin: 'TR77889900XCOASTER',
        rideTypeId: minibusType._id,
        passengerCapacity: 14,
        luggageCapacity: 14,
        isActive: true,
        maintenanceStatus: 'ready',
        images: [
          'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2000&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=2000&auto=format&fit=crop'
        ],
        specifications: {
          'Generation': 'B80 Series (current)',
          'Body Style': 'Medium-duty minibus',
          'Engine': '4.0L V6 petrol',
          'Horsepower': '218 hp',
          'Top Speed': '140 km/h'
        },
        interiorFeatures: [
          '14 passengers + driver',
          'Premium cloth with leather headrests',
          'Seat Reclining',
          'Overhead Luggage Racks'
        ],
        technology: [
          'Front Infotainment Screen',
          'Passenger Entertainment Screen',
          'WiFi Hotspot',
          'PA / Microphone System'
        ],
        safetyFeatures: [
          'ABS/EBD',
          'Vehicle Stability Control',
          'Emergency Exit',
          'First Aid Kit'
        ],
        amenities: [
          'Free WiFi (14 devices)',
          'Bottled Water',
          'USB Charging',
          'Air Conditioning'
        ],
        bestFor: [
          'Corporate airport transfers',
          'Wedding group transfers',
          'Tour groups'
        ],
        notes: 'The gold standard of group transportation in Dubai. Trusted reliability for over 40 years.'
      }

      await Vehicle.findOneAndUpdate(
        { plateNumber: coaster.plateNumber },
        coaster,
        { upsert: true, new: true }
      )
      console.log('✨ Toyota Coaster 2024 seeded successfully!')
    }

    console.log('✨ Premium Fleet & Vehicles seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedFleet()
