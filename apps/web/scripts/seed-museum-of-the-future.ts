import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedMuseumOfTheFuture() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'Museum of the Future',
      slug: 'museum-of-the-future',
      category: 'landmark',
      shortDescription: 'The most beautiful building on earth—a torus-shaped marvel exploring the world in 2071 through science, art, and philosophy.',
      description: 'Opened in February 2022 on Sheikh Zayed Road, the Museum of the Future is described as "the most beautiful building on earth." This extraordinary torus-shaped building—covered in Arabic calligraphy and glowing from within—explores what our world could look like in the year 2071. This is not a museum of artefacts; it is an immersive journey into the future.',
      coverImage: 'https://images.unsplash.com/photo-1647427060118-4911c9821b82?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1647427017067-8f33ccbc4704?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1645516007433-727870046a61?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1645516007435-0e6d6d8478d1?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'Sheikh Zayed Road, Trade Centre, Dubai',
        area: 'Trade Centre',
        city: 'Dubai',
        coordinates: [55.2819, 25.2191]
      },
      admissionFee: {
        adult: 149,
        child: 149,
        currency: 'AED'
      },
      openingHours: {
        monday: '10:00 AM – 06:00 PM',
        tuesday: '10:00 AM – 06:00 PM',
        wednesday: '10:00 AM – 06:00 PM',
        thursday: '10:00 AM – 06:00 PM',
        friday: '10:00 AM – 08:00 PM',
        saturday: '10:00 AM – 08:00 PM',
        sunday: 'Closed'
      },
      duration: '3-4 hours',
      tips: 'Booking 2-3 weeks in advance is mandatory—tickets sell out almost every single day.\nVisit at night to see the building’s calligraphy glow from within; it’s one of the most photographed spots in the city.\nStart your journey on Floor 7 at the OSS Hope space station and work your way down for the best narrative flow.',
      tags: ['museum', 'future', 'architecture', 'landmark', 'technology'],
      transferPrice: 145,
      distanceFromAirport: 18,
      rating: 4.8,
      reviewCount: 22000,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'The Torus of Time',
          content: 'The building is an architectural torus—a hollow oval that represents the fertile floor of the earth and the sky above, but most importantly, the central void that symbolizes the unknown future. Its facade is a masterpiece of 17,600 unique stainless steel panels engraved with the poetry of Sheikh Mohammed Bin Rashid Al Maktoum.',
          image: 'https://images.unsplash.com/photo-1647427060118-4911c9821b82?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'OSS Hope & Earth Orbit',
          content: 'Journey to the year 2071 and board the OSS Hope space station. From 600 kilometers above the earth, witness the planet’s beauty and its challenges from a lunar perspective. This floor combines heavy scientific research with breathtaking visual storytelling about the survival of the species.',
          image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Al Waha: The Oasis',
          content: 'The journey takes a philosophical turn at Al Waha. This floor is a sanctuary for the human senses, offering a space for mindfulness and meditation in a world dominated by technology. It explores the future of human health and the essential connection between our inner world and the environment.',
          image: 'https://images.unsplash.com/photo-1544971587-b842c27f8e14?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ Museum of the Future seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedMuseumOfTheFuture()
