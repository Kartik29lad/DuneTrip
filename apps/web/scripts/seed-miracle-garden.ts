import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedMiracleGarden() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'Dubai Miracle Garden',
      slug: 'dubai-miracle-garden',
      category: 'nature',
      shortDescription: 'The world’s largest natural flower garden, a seasonal wonderland featuring 150 million blooms in the heart of the desert.',
      description: 'The Dubai Miracle Garden is the world’s largest natural flower garden—a seasonal wonderland of colour, fragrance, and floral artistry that transforms 72,000 square metres of desert land into a breathtaking landscape. Open from November to April, the garden changes its displays every season, featuring over 150 million flowers arranged in spectacular structures and immersive archways.',
      coverImage: 'https://images.unsplash.com/photo-1544971587-b842c27f8e14?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1551008475-4533d141425b?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1533418264835-98fe1e49c115?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'Al Barsha South 3, Dubai',
        area: 'Al Barsha South',
        city: 'Dubai',
        coordinates: [55.2445, 25.0595]
      },
      admissionFee: {
        adult: 55,
        child: 55,
        currency: 'AED'
      },
      openingHours: {
        monday: '09:00 AM – 09:00 PM',
        tuesday: '09:00 AM – 09:00 PM',
        wednesday: '09:00 AM – 09:00 PM',
        thursday: '09:00 AM – 09:00 PM',
        friday: '09:00 AM – 11:00 PM',
        saturday: '09:00 AM – 11:00 PM',
        sunday: '09:00 AM – 09:00 PM'
      },
      duration: '3-4 hours',
      tips: 'Miracle Garden is a seasonal attraction open only from November to April—ensure you check the current season dates before booking.\nVisit early morning (before 11 AM) or late afternoon to avoid the intense midday sun, as most of the garden is outdoors.\nThe Emirates A380 structure is the world’s largest floral installation—it’s located at the far end of the garden, so head there first to beat the crowds.',
      tags: ['nature', 'flowers', 'garden', 'seasonal', 'photography'],
      transferPrice: 165,
      distanceFromAirport: 28,
      rating: 4.7,
      reviewCount: 38000,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'The Floral A380',
          content: 'A true centerpiece of the garden, the life-size Emirates Airbus A380 is the world’s largest floral installation. Covered in more than 500,000 fresh flowers and living plants, including petunias, coleus, and marigolds, this massive structure is a tribute to Dubai’s connection to the world through flight.',
          image: 'https://images.unsplash.com/photo-1544256677-44f331604561?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Heart Tunnel & Romance',
          content: 'The Heart Tunnel is perhaps the most photographed spot in the city. A series of heart-shaped archways, densely packed with vibrant floral blooms, creates a romantic walkway that leads guests deeper into the garden’s floral fantasy. It is the ultimate symbol of love and artistry blooming in the arid desert.',
          image: 'https://images.unsplash.com/photo-1533418264835-98fe1e49c115?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Disney Avenue & Beyond',
          content: 'Disney Avenue brings childhood dreams to life with giant floral replicas of iconic characters. From an 18-metre-tall Mickey Mouse to the whimsical Smurfs Village, these sculptures use intricate irrigation systems to keep millions of flowers blooming even in the Dubai sun.',
          image: 'https://images.unsplash.com/photo-1551008475-4533d141425b?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ Dubai Miracle Garden seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedMiracleGarden()
