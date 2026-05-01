import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedDubaiAquarium() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'Dubai Aquarium & Underwater Zoo',
      slug: 'dubai-aquarium-underwater-zoo',
      category: 'nature',
      shortDescription: 'One of the world’s most spectacular aquatic attractions, featuring a 10 million litre suspended tank and over 33,000 marine animals.',
      description: 'Located inside The Dubai Mall, the Dubai Aquarium & Underwater Zoo is home to thousands of aquatic animals, representing several hundred species. The main tank—a 10 million litre suspended aquarium visible from the mall floor—holds over 33,000 aquatic animals including one of the world’s largest collections of Sand Tiger Sharks. A 48-metre underwater tunnel walkway takes visitors deep into the heart of this oceanic world.',
      coverImage: 'https://images.unsplash.com/photo-1544551763-47a18411c976?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1444464666168-49d633b867ad?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1571752726703-5e7d1f6a986d?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1510133769068-084d5dfb086e?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'The Dubai Mall, Financial Centre Road, Downtown Dubai',
        area: 'Downtown Dubai',
        city: 'Dubai',
        coordinates: [55.2785, 25.1985] 
      },
      admissionFee: {
        adult: 130,
        child: 100,
        currency: 'AED'
      },
      openingHours: {
        monday: '10:00 AM – 11:00 PM',
        tuesday: '10:00 AM – 11:00 PM',
        wednesday: '10:00 AM – 11:00 PM',
        thursday: '10:00 AM – 12:00 AM',
        friday: '10:00 AM – 12:00 AM',
        saturday: '10:00 AM – 12:00 AM',
        sunday: '10:00 AM – 11:00 PM'
      },
      duration: '2-3 hours',
      tips: 'Viewing the massive aquarium tank from the outside (Dubai Mall floor) is free—the tunnel and zoo require tickets for the internal tour.\nThe 48-metre underwater tunnel is the centerpiece; allow at least 45 minutes to soak in the 270-degree marine views.\nShark Dives and Cage Snorkeling must be booked at least 48 hours in advance due to high demand and strict safety slots.',
      tags: ['aquarium', 'sharks', 'downtown', 'nature', 'kids'],
      transferPrice: 155,
      distanceFromAirport: 19,
      rating: 4.7,
      reviewCount: 33000,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'The Shark Tunnel',
          content: 'The 48-metre transparent tunnel experience is a journey through the heart of the 10-million-litre tank. Visitors walk 11 metres below the surface, surrounded by Sand Tiger Sharks, Stingrays, and over 400 other sharks and rays. It is a mesmerizing, 270-degree perspective of the world’s most feared and fascinating predators.',
          image: 'https://images.unsplash.com/photo-1510133769068-084d5dfb086e?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'King Croc & Penguin Cove',
          content: 'Beyond the main tank, the Underwater Zoo houses incredible land-dwelling creatures. Meet the 5-metre-long King Croc, one of nature’s most formidable reptiles, and visit the interactive Penguin Cove—home to a colony of resident King and Gentoo penguins in a climate-controlled Antarctic sanctuary.',
          image: 'https://images.unsplash.com/photo-1444464666168-49d633b867ad?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Underwater Adventure',
          content: 'For the ultimate thrill, the aquarium offers Shark Dives, Cage Snorkeling, and Glass-Bottom Boat tours. These experiences get you closer than ever to the marine life, providing a unique vantage point of the complex ecosystem that thrives behind the massive acrylic panels of the mall.',
          image: 'https://images.unsplash.com/photo-1544551763-47a18411c976?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ Dubai Aquarium seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedDubaiAquarium()
