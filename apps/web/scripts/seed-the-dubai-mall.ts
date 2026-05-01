import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedDubaiMall() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'The Dubai Mall',
      slug: 'the-dubai-mall',
      category: 'shopping',
      shortDescription: 'The largest shopping and entertainment destination in the world, featuring 1,200+ stores and a massive aquarium.',
      description: 'The Dubai Mall is officially the world’s largest shopping mall by total area — a jaw-dropping 5.9 million square feet of retail, entertainment, dining, and leisure spread across 1,200+ stores. It sits at the heart of Downtown Dubai, attracting over 100 million visitors per year — more than the Eiffel Tower and Times Square combined. Far more than just a mall, it is a complete entertainment destination where you can spend an entire day without entering a single store.',
      coverImage: 'https://images.unsplash.com/photo-1617937395029-797747805179?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1598230559092-be2069720760?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'Financial Centre Road, Downtown Dubai',
        area: 'Downtown Dubai',
        city: 'Dubai',
        coordinates: [55.2785, 25.1985]
      },
      admissionFee: {
        adult: 0, // Mall entry is free
        child: 0,
        currency: 'AED'
      },
      openingHours: {
        monday: '10:00 AM – 12:00 AM',
        tuesday: '10:00 AM – 12:00 AM',
        wednesday: '10:00 AM – 12:00 AM',
        thursday: '10:00 AM – 01:00 AM',
        friday: '10:00 AM – 01:00 AM',
        saturday: '10:00 AM – 01:00 AM',
        sunday: '10:00 AM – 12:00 AM'
      },
      duration: '4-8 hours',
      tips: 'Visit on a Tuesday or Wednesday morning to experience the stores with the smallest crowds.\nThe "Waterfall" inside the mall is an iconic 4-storey photography spot you shouldn’t miss.\nUse the direct Metro covered bridge to reach the mall without dealing with Downtown traffic.',
      tags: ['shopping', 'entertainment', 'aquarium', 'downtown'],
      transferPrice: 155, // Business Sedan standard
      distanceFromAirport: 19,
      rating: 4.8,
      reviewCount: 45000,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'Fashion Avenue',
          content: 'The ultimate destination for luxury. Home to over 200 of the world’s most prestigious fashion brands—including Chanel, Louis Vuitton, Gucci, and Hermès—this elegantly designed wing offers a personalized shopping experience with dedicated concierge and valet services.',
          image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'The Aquarium Hub',
          content: 'At the heart of the mall lies one of the world’s largest suspended aquariums. The 10-million-litre tank houses over 140 species of sea life, including one of the largest collections of Sand Tiger Sharks. Guests can view the massive acrylic panel from the mall floor or walk through the 48-metre glass tunnel.',
          image: 'https://images.unsplash.com/photo-1544551763-47a18411c976?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Gourmet Dining',
          content: 'With over 1,200 restaurants and cafes, the dining opportunities are endless. From "The Terrace" overlooking the Dubai Fountain to casual food courts and fine dining venues, the mall caters to every palate with cuisines from every corner of the globe.',
          image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ The Dubai Mall seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedDubaiMall()
