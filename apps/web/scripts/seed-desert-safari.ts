import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedDesertSafari() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'Dubai Desert Safari',
      slug: 'dubai-desert-safari',
      category: 'adventure',
      shortDescription: 'An exhilarating journey across the red-gold dunes of the Al Lahbab Desert, featuring Bedouin hospitality and campfire shows.',
      description: 'No visit to Dubai is complete without experiencing the desert. The Dubai Desert Safari is one of the most exhilarating, culturally rich and visually stunning experiences in the entire Middle East. Just 45 minutes from the city center, the vast red-gold dunes of the Al Lahbab Desert stretch endlessly to the horizon — a world away from the steel and glass of Downtown Dubai.',
      coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1544971587-b842c27f8e14?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'Al Lahbab Desert, Dubai–Al Ain Road, Dubai',
        area: 'Al Lahbab',
        city: 'Dubai',
        coordinates: [55.6124, 25.0124]
      },
      admissionFee: {
        adult: 180,
        child: 120,
        currency: 'AED'
      },
      openingHours: {
        monday: '03:30 PM – 09:30 PM',
        tuesday: '03:30 PM – 09:30 PM',
        wednesday: '03:30 PM – 09:30 PM',
        thursday: '03:30 PM – 09:30 PM',
        friday: '03:30 PM – 10:00 PM',
        saturday: '03:30 PM – 10:00 PM',
        sunday: '03:30 PM – 09:30 PM'
      },
      duration: '6-7 hours',
      tips: 'Don’t eat a heavy meal before dune bashing—the high-speed 4x4 ride can be thrilling but intense.\nSit in the front seat of the Land Cruiser for the most adrenaline-pumping perspective during the dunes.\nBook a "Private Safari" to avoid the crowds and enjoy a personalized Bedouin camp experience.',
      tags: ['safari', 'adventure', 'desert', 'dune bashing', 'heritage'],
      transferPrice: 215,
      distanceFromAirport: 55,
      rating: 4.9,
      reviewCount: 52000,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'Dune Bashing Thrills',
          content: 'The adventure begins with an adrenaline-pumping 45-minute drive across the high red dunes of Al Lahbab. Masterful desert drivers navigate steep drops and vertical slopes in powerful 4x4 vehicles, kicking up plumes of golden sand as the sun starts its descent.',
          image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Bedouin Heritage',
          content: 'At the heart of the desert, step back in time at a traditional Bedouin-style camp. Experience the "Ship of the Desert" with a sunset camel ride, watch a mesmerizing falconry demonstration, or receive a delicate henna design—all cornerstones of Emirati nomadic life.',
          image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Dining Under the Stars',
          content: 'As night falls, gather around the stage for a lavish BBQ buffet dinner. Under the wide Arabian sky, enjoy authentic performances of Belly Dancing and the hypnotic Tanoura—a spinning dervish dance that tells the story of the celestial connection between earth and sky.',
          image: 'https://images.unsplash.com/photo-1544971587-b842c27f8e14?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ Desert Safari seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedDesertSafari()
