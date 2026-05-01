import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedDubaiFrame() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'Dubai Frame',
      slug: 'dubai-frame',
      category: 'landmark',
      shortDescription: 'A 150-metre-tall architectural masterpiece that frames two centuries of Dubai history.',
      description: 'The Dubai Frame is one of the most brilliantly conceived architectural landmarks in the world. Shaped like a giant picture frame standing 150 metres tall and 93 metres wide, it quite literally frames two versions of Dubai — old Dubai on one side, new Dubai on the other. Opened in January 2018, it has quickly become one of the city’s most popular tourist attractions and a symbol of the city’s rapid evolution.',
      coverImage: 'https://images.unsplash.com/photo-1583212292454-1fe6229603b7?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1528701192455-ce04e892c554?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1546412414-80b4e13cbc32?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'Zabeel Park, Za’abeel, Dubai',
        area: 'Za’abeel',
        city: 'Dubai',
        coordinates: [55.3003, 25.2355]
      },
      admissionFee: {
        adult: 50,
        child: 30,
        currency: 'AED'
      },
      openingHours: {
        monday: '09:00 AM – 09:00 PM',
        tuesday: '09:00 AM – 09:00 PM',
        wednesday: '09:00 AM – 09:00 PM',
        thursday: '09:00 AM – 09:00 PM',
        friday: '09:00 AM – 09:00 PM',
        saturday: '09:00 AM – 09:00 PM',
        sunday: '09:00 AM – 09:00 PM'
      },
      duration: '1.5-2 hours',
      tips: 'The glass floor bridge is 150m high — it can be intimidating, so take your time and follow the guide.\nVisit during "Golden Hour" (one hour before sunset) for the best views of both Old and New Dubai.\nCombine your ticket with a walk through Zabeel Park for the best exterior photo angles.',
      tags: ['architecture', 'views', 'landmark', 'old dubai', 'new dubai'],
      transferPrice: 115,
      distanceFromAirport: 12,
      rating: 4.7,
      reviewCount: 8200,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'The Sky Bridge',
          content: 'Connecting the two towers of the frame is a 93-metre long sky bridge featuring a 25-square-metre glass panel in the middle. At 150 metres above ground, the transparent floor offers a bird’s-eye view of the park below, providing an exhilarating sense of vertigo for the brave.',
          image: 'https://images.unsplash.com/photo-1541746972996-4e0b0f43e03a?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Dubai’s Past & Future',
          content: 'The journey begins at the ground floor with an immersive multimedia exhibition showcasing the city’s humble beginnings as a pearl-diving village. Upon exiting the towers, guests visit the "Future Gallery," which uses cutting-edge projections to imagine Dubai’s skyline 50 years from now.',
          image: 'https://images.unsplash.com/photo-1526495124232-a02e18494d17?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'A Literal Connection',
          content: 'The Frame was strategically placed to capture the most significant landmarks of the city. Turning north, you see the historic neighborhoods of Deira and Karama; turning south, the modern pulse of Sheikh Zayed Road and the Burj Khalifa dominate the horizon.',
          image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ Dubai Frame seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedDubaiFrame()
