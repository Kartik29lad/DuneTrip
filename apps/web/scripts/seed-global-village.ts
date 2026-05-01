import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedGlobalVillage() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'Global Village',
      slug: 'global-village',
      category: 'entertainment',
      shortDescription: 'The world’s largest tourism and leisure project, bringing together 90+ countries under one sky for a seasonal festival of culture.',
      description: 'Global Village is a truly unique concept that brings together 90+ countries under one sky. Running from October to April every year, this open-air festival park spans over 1.5 million square metres and hosts over 7 million visitors per season, making it one of the most visited attractions in the entire Middle East. It is a world of culture, shopping, and entertainment where every corner reveals a new international discovery.',
      coverImage: 'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1533418264835-98fe1e49c115?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1526495124232-a02e18494d17?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'Sheikh Mohammed Bin Zayed Road, Dubailand, Dubai',
        area: 'Dubailand',
        city: 'Dubai',
        coordinates: [55.3045, 25.0675]
      },
      admissionFee: {
        adult: 25,
        child: 0,
        currency: 'AED'
      },
      openingHours: {
        monday: '04:00 PM – 12:00 AM',
        tuesday: '04:00 PM – 12:00 AM',
        wednesday: '04:00 PM – 12:00 AM',
        thursday: '04:00 PM – 12:00 AM',
        friday: '04:00 PM – 01:00 AM',
        saturday: '04:00 PM – 01:00 AM',
        sunday: '04:00 PM – 12:00 AM'
      },
      duration: '4-6 hours',
      tips: 'Global Village is a seasonal attraction typically open from October to April—check the official dates before planning your visit.\nAvoid the extreme weekend crowds by visiting on a Monday or Tuesday evening.\nPrepare for a lot of walking across its 1.5 million square metre park—comfortable shoes are non-negotiable.',
      tags: ['festival', 'culture', 'shopping', 'entertainment', 'seasonal'],
      transferPrice: 165,
      distanceFromAirport: 30,
      rating: 4.8,
      reviewCount: 65000,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'A Global Journey',
          content: 'With over 90 country pavilions, the park is a kaleidoscope of world cultures. Each pavilion is architecturally inspired by its home nation and offers authentic handicrafts, traditional textiles, and live cultural performances that bring the spirit of the world to the Dubai desert.',
          image: 'https://images.unsplash.com/photo-1533418264835-98fe1e49c115?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'The Carnaval & Thrills',
          content: 'For those seeking excitement, the Carnaval zone features over 170 rides and attractions. From high-speed thrill rides for adrenaline junkies to the kid-friendly Stargate and the quirky Ripley’s Believe It or Not museum, there is something for every level of adventure.',
          image: 'https://images.unsplash.com/photo-1531050171642-4f96440f3532?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Street Food & Stage Shows',
          content: 'No visit is complete without exploring the 200+ restaurants and cafes representing 50+ cuisines. While you dine on authentic street food, catch one of the thousands of daily live shows and stage spectaculars—including high-dive stunts, circus acts, and world-class musical performances.',
          image: 'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ Global Village seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedGlobalVillage()
