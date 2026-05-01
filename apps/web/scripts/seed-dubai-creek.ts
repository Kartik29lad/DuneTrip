import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedDubaiCreek() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'Dubai Creek & Old Souk',
      slug: 'dubai-creek-old-souk',
      category: 'heritage',
      shortDescription: 'The historic heart of Dubai, where the city’s story began as a small pearl-diving settlement.',
      description: 'Dubai Creek is where it all began. Long before the skyscrapers, before the malls, before the man-made islands — there was a narrow saltwater inlet dividing a small fishing and pearl-diving settlement into two halves: Deira on the north bank and Bur Dubai on the south. The Creek was the economic heart of old Dubai, and today it remains a living, breathing window into the city’s authentic soul.',
      coverImage: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1526495124232-a02e18494d17?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1582236940822-67858c7e6c0c?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'Al Seef, Deira & Bur Dubai, Dubai',
        area: 'Deira & Bur Dubai',
        city: 'Dubai',
        coordinates: [55.3082, 25.2638]
      },
      admissionFee: {
        adult: 0,
        child: 0,
        currency: 'AED'
      },
      openingHours: {
        monday: '06:00 AM – 12:00 AM',
        tuesday: '06:00 AM – 12:00 AM',
        wednesday: '06:00 AM – 12:00 AM',
        thursday: '06:00 AM – 12:00 AM',
        friday: '06:00 AM – 12:00 AM',
        saturday: '06:00 AM – 12:00 AM',
        sunday: '06:00 AM – 12:00 AM'
      },
      duration: '3-4 hours',
      tips: 'Go early morning or after 8 PM to avoid the midday heat and see the merchants at their most active.\nThe dhow dinner cruise at sunset is one of old Dubai’s most romantic experiences.\nBring cash — most souk shops prefer it and it will significantly improve your bargaining power.',
      tags: ['heritage', 'history', 'souk', 'gold', 'abra'],
      transferPrice: 85,
      distanceFromAirport: 8,
      rating: 4.6,
      reviewCount: 15400,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'The Gold Souk',
          content: 'The Dubai Gold Souk is one of the most extraordinary retail experiences on earth. Over 300 shops line narrow alleyways, their windows gleaming with an almost incomprehensible quantity of gold jewellery—from delicate 18K chains to elaborate 24K wedding sets. Bargaining is expected, and the pricing is strictly governed by the day’s market weight.',
          image: 'https://images.unsplash.com/photo-1586938334419-f5979bb8876c?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Aromatic Spice Lanes',
          content: 'Just across from the Gold Souk, the Spice Souk fills the air with the intoxicating scents of Persian saffron, Omani frankincense, and high-grade oud. Traded from across the Indian Ocean for centuries, these colourful sacks of cardamom, cinnamon, and dried limes represent the true flavour of the Arabian trade route.',
          image: 'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'The Iconic Abra Ride',
          content: 'For just AED 1, you can cross the Creek on a traditional wooden boat known as an Abra. These flat-bottomed vessels have been the lifeline of the city for over 100 years, offering a peaceful, low-slung perspective of the heritage buildings and traditional Dhows that still line the saltwater inlet.',
          image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ Dubai Creek seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedDubaiCreek()
