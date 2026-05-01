import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedJumeirahBeach() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'Jumeirah Beach',
      slug: 'jumeirah-beach',
      category: 'nature',
      shortDescription: 'Dubai’s most iconic public coastline, featuring pristine white sand and the world-famous silhouette of the Burj Al Arab.',
      description: 'Jumeirah Beach is a stretch of pristine white sand and clear turquoise Arabian Gulf water running along the Jumeirah coastline. Free to access and open 24 hours, it is the perfect coastal escape from the city’s high-rises. With the unmistakable silhouette of the Burj Al Arab standing tall in the background, it represents the purest version of Dubai’s sunshine luxury.',
      coverImage: 'https://images.unsplash.com/photo-1544971587-b842c27f8e14?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1512413911193-3dec5976501c?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1582236940822-67858c7e6c0c?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'Jumeirah Beach Road, Jumeirah 1, Dubai',
        area: 'Jumeirah',
        city: 'Dubai',
        coordinates: [55.2012, 25.1412]
      },
      admissionFee: {
        adult: 0,
        child: 0,
        currency: 'AED'
      },
      openingHours: {
        monday: '24 Hours',
        tuesday: '24 Hours',
        wednesday: '24 Hours',
        thursday: '24 Hours',
        friday: '24 Hours',
        saturday: '24 Hours',
        sunday: '24 Hours'
      },
      duration: '2-4 hours',
      tips: 'Sunset from Kite Beach facing the Burj Al Arab is the unmissable photo opportunity for every visitor.\nVisit on a weekday morning to enjoy the pristine white sand without the large weekend crowds.\nThe food trucks at Kite Beach offer some of the city’s best authentic street food, including high-quality shawarma and juices.',
      tags: ['beach', 'public', 'sunset', 'burj al arab', 'kite beach'],
      transferPrice: 160,
      distanceFromAirport: 22,
      rating: 4.8,
      reviewCount: 45000,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'Sunset Beach & The Burj View',
          content: 'The most popular section of Jumeirah Beach, often called Sunset Beach, offers the most iconic perspective of the Burj Al Arab. It is a peaceful stretch of sand where the turquoise waters of the Gulf meet the architectural majesty of the world’s only seven-star hotel, creating a visual symphony that is essentially Dubai.',
          image: 'https://images.unsplash.com/photo-1512413911193-3dec5976501c?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Kite Beach: The Social Hub',
          content: 'Kite Beach is the most vibrant social destination on the Jumeirah coast. Known for its kite surfing zone, food trucks, and free outdoor gyms, it attracts a high-energy crowd of fitness enthusiasts and socialites. It is the perfect place to experience the active, outdoor lifestyle that thrives under the Dubai sun.',
          image: 'https://images.unsplash.com/photo-1582236940822-67858c7e6c0c?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'La Mer: Coastal Chic',
          content: 'Located at the northern end of Jumeirah, La Mer is a trendy beachside destination that combines upscale dining with coastal aesthetics. Featuring beachfront boutiques, a waterpark, and a host of premium beach clubs, it offers a more structured and luxurious beach experience for those seeking chic vibes and gourmet cuisine.',
          image: 'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ Jumeirah Beach seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedJumeirahBeach()
