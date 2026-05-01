import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedPalmJumeirah() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'Palm Jumeirah',
      slug: 'palm-jumeirah',
      category: 'landmark',
      shortDescription: 'The world’s largest man-made island and an engineering feat visible from space.',
      description: 'Palm Jumeirah is quite simply one of the greatest engineering achievements in human history. An entirely man-made island shaped like a palm tree, built from 94 million cubic metres of sand and 7 million tonnes of rock dredged from the Arabian Gulf. It has extended Dubai’s coastline by 520 kilometres and is now a global symbol of luxury, home to world-class resorts, private beaches, and high-end dining.',
      coverImage: 'https://images.unsplash.com/photo-1544971587-b842c27f8e14?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1578330107292-628f8f2b7a97?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'Palm Jumeirah, Dubai',
        area: 'Palm Jumeirah',
        city: 'Dubai',
        coordinates: [55.1327, 25.1124]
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
      duration: '4-6 hours',
      tips: 'Take the Palm Monorail from Gateway Station to Atlantis for the most iconic aerial views of the fronds.\nThe Boardwalk along the outer crescent is the best place to catch a Dubai sunset over the Arabian Gulf.\nVisit Nakheel Mall on the trunk for a quieter, premium shopping experience away from the crowds.',
      tags: ['island', 'man-made', 'beach', 'atlantis', 'monorail'],
      transferPrice: 205,
      distanceFromAirport: 32,
      rating: 4.8,
      reviewCount: 32000,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'An Engineering Marvel',
          content: 'Constructed using a process called land reclamation, the Palm Jumeirah required enough sand and rock to build a two-metre-wide wall that could circle the world three times. Its masterfully designed fronds and protective breakwater crescent now house some of the globe’s most exclusive real estate.',
          image: 'https://images.unsplash.com/photo-1582672060674-bc2bd808a8b5?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'The Destination: Atlantis',
          content: 'Rising majestically at the tip of the Palm is Atlantis, The Palm—a destination in itself. Home to the world-record-breaking Aquaventure Waterpark and The Lost Chambers Aquarium, it serves as the centerpiece of the island’s vibrant entertainment scene.',
          image: 'https://images.unsplash.com/photo-1549944850-840fc504626d?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Coastal Serenity',
          content: 'The outer crescent of the Palm features an 11-kilometre boardwalk that provides a peaceful retreat for walking or cycling. With the Dubai Marina skyline shimmering on one side and the vast Arabian Gulf on the other, it is the ultimate vantage point for coastal tranquility.',
          image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ Palm Jumeirah seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedPalmJumeirah()
