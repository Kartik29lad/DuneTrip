import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedImgWorlds() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'IMG Worlds of Adventure',
      slug: 'img-worlds-of-adventure',
      category: 'entertainment',
      shortDescription: 'The world’s largest indoor theme park—a climate-controlled universe of Marvel superheroes, Cartoon Network, and prehistoric thrills.',
      description: 'IMG Worlds of Adventure is the world’s largest indoor theme park—a 1.5 million square foot air-conditioned entertainment universe that never closes regardless of Dubai’s extreme summer heat. Divided into 5 themed zones, it brings together Marvel superheroes, Cartoon Network characters, dinosaurs, and a spine-chilling Haunted Hotel under one enormous climate-controlled roof.',
      coverImage: 'https://images.unsplash.com/photo-1541746972996-4e0b0f43e03a?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1533418264835-98fe1e49c115?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'Sheikh Mohammed Bin Zayed Road, City of Arabia, Dubai',
        area: 'City of Arabia',
        city: 'Dubai',
        coordinates: [55.3185, 25.0685]
      },
      admissionFee: {
        adult: 299,
        child: 249,
        currency: 'AED'
      },
      openingHours: {
        monday: '11:00 AM – 10:00 PM',
        tuesday: '11:00 AM – 10:00 PM',
        wednesday: '11:00 AM – 10:00 PM',
        thursday: '11:00 AM – 10:00 PM',
        friday: '11:00 AM – 11:00 PM',
        saturday: '11:00 AM – 11:00 PM',
        sunday: '11:00 AM – 10:00 PM'
      },
      duration: '6-8 hours',
      tips: 'Arrive right at opening to experience the most popular rides like Avengers Battle of Ultron before the 1 PM crowds build.\nThe "Haunted Hotel" is an intense, immersive horror experience and is not suitable for children under the age of 12.\nBook your tickets online in advance to skip the main ticketing queues and often save up to AED 50 on standard entry.',
      tags: ['theme park', 'indoor', 'marvel', 'cartoon network', 'adventure'],
      transferPrice: 195,
      distanceFromAirport: 32,
      rating: 4.6,
      reviewCount: 28500,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'The Marvel Universe',
          content: 'Step into the Marvel zone and join the Avengers in their fight against Ultron. This immersive zone features high-tech dark rides, multi-sensory experiences, and 3D simulations that bring the world’s most iconic superheroes to life in a way that is both thrilling and narratively deep.',
          image: 'https://images.unsplash.com/photo-1533418264835-98fe1e49c115?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Lost Valley Adventure',
          content: 'The Lost Valley is a prehistoric world inhabited by life-size dinosaurs. Its centerpiece, the Predator, is a vertical-drop roller coaster that provides heart-pounding thrills, while the Dino Carousel offers a more nostalgic, family-friendly journey through the Jurassic era.',
          image: 'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'The Haunted Hotel',
          content: 'For the ultimate test of courage, enter the Haunted Hotel. This walk-through attraction uses live actors, terrifying set designs, and jump scares to create a genuine horror experience. It is a world-class attraction for horror fans looking for a thrill beyond the standard theme park rides.',
          image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ IMG Worlds seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedImgWorlds()
