import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedBurjKhalifa() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'Burj Khalifa',
      slug: 'burj-khalifa',
      category: 'landmark',
      shortDescription: 'The crown jewel of Dubai’s skyline and the world’s tallest building at 828 metres.',
      description: 'The Burj Khalifa is not just a building — it is a symbol of human ambition, a testament to what Dubai represents: the audacity to dream bigger than anyone else on earth. Standing at a breathtaking 828 metres across 163 floors, this architectural marvel was designed by Adrian Smith of Skidmore, Owings & Merrill and completed in January 2010. It took 12,000 workers from 100+ countries working around the clock for 6 years to build.',
      coverImage: 'https://images.unsplash.com/photo-1597659840241-37e2b9c2f55f?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1582672060674-bc2bd808a8b5?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1526495124232-a02e18494d17?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1544971587-b842c27f8e14?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: '1 Sheikh Mohammed Bin Rashid Boulevard, Downtown Dubai',
        area: 'Downtown Dubai',
        city: 'Dubai',
        coordinates: [55.2744, 25.1972] // [lng, lat]
      },
      admissionFee: {
        adult: 149,
        child: 119,
        currency: 'AED'
      },
      openingHours: {
        monday: '10:00 AM – 10:00 PM',
        tuesday: '10:00 AM – 10:00 PM',
        wednesday: '10:00 AM – 10:00 PM',
        thursday: '10:00 AM – 10:00 PM',
        friday: '10:00 AM – 11:00 PM',
        saturday: '10:00 AM – 11:00 PM',
        sunday: '10:00 AM – 10:00 PM'
      },
      duration: '2-3 hours',
      tips: 'Book online 3–7 days in advance to save up to AED 50 on entry fees.\nVisit 1 hour before sunset to experience the transition from golden hour to the city lights.\nThe queue for Level 148 (SKY) is significantly shorter if you’re looking for a priority experience.',
      tags: ['tallest building', 'observation deck', 'downtown', 'iconic'],
      transferPrice: 155,
      distanceFromAirport: 19,
      rating: 4.9,
      reviewCount: 12500,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'At The Top SKY',
          content: 'Ascend to the 148th floor for the world’s highest observation deck experience. At 555 metres, you are treated to a premium lounge experience, signature refreshments, and a personalized tour of the horizon through high-tech telescopes.',
          image: 'https://images.unsplash.com/photo-1489087584469-437d40177a45?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Architectural Audacity',
          content: 'Designed by Adrian Smith, the tower’s design is derived from the Hymenocallis flower, a regional desert bloom. The Y-shaped tripartite floor plan is designed to maximize views of the Arabian Gulf while ensuring structural integrity against the desert winds.',
          image: 'https://images.unsplash.com/photo-1549944850-840fc504626d?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'The Dubai Fountain',
          content: 'At the foot of the Burj Khalifa lies the world’s largest choreographed fountain system. Watch as 22,000 gallons of water soar 150 metres into the air, synchronized with classical, Arabic, and world music in a spectacular show of light and sound.',
          image: 'https://images.unsplash.com/photo-1528702748617-c64d49f918af?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ Burj Khalifa seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedBurjKhalifa()
