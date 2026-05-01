import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedDubaiOpera() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'Dubai Opera',
      slug: 'dubai-opera',
      category: 'entertainment',
      shortDescription: 'The cultural crown of Downtown Dubai—a dhow-shaped architectural masterpiece hosting world-class performing arts.',
      description: 'Dubai Opera is a 2,000-seat multi-format performing arts venue shaped like a traditional dhow (Arabian sailing vessel), designed by world-renowned architect Janus Rothe. Opened in August 2016, it has established itself as one of the finest opera houses in the world, hosting everything from the Royal Opera House to Broadway musicals and Arabic concerts in an internationally award-winning acoustic space.',
      coverImage: 'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'Sheikh Mohammed Bin Rashid Boulevard, Downtown Dubai',
        area: 'Downtown Dubai',
        city: 'Dubai',
        coordinates: [55.2731, 25.1955]
      },
      admissionFee: {
        adult: 100, // Starting price
        child: 100,
        currency: 'AED'
      },
      openingHours: {
        monday: '10:00 AM – 10:00 PM',
        tuesday: '10:00 AM – 10:00 PM',
        wednesday: '10:00 AM – 10:00 PM',
        thursday: '10:00 AM – 11:00 PM',
        friday: '10:00 AM – 11:00 PM',
        saturday: '10:00 AM – 11:00 PM',
        sunday: '10:00 AM – 10:00 PM'
      },
      duration: '3-4 hours',
      tips: 'Check the performance schedule at least 2–3 months in advance—top Broadway and Opera shows sell out incredibly fast.\nThe rooftop terrace is accessible even without a performance ticket and offers some of the most spectacular, balanced views of the Burj Khalifa.\nTime your arrival to catch the 8 PM fountain show—the venue is just a 3-minute walk from the water’s edge.',
      tags: ['culture', 'opera', 'theatre', 'architecture', 'downtown'],
      transferPrice: 180,
      distanceFromAirport: 20,
      rating: 4.9,
      reviewCount: 15000,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'A Dhow-Inspired Masterpiece',
          content: 'The venue’s shape pays homage to Dubai’s maritime heritage. Architect Janus Rothe designed the building to resemble a traditional Arabian dhow—a symbol of trade and connection. At night, the glass and steel facade glows with gold and white light, reflecting majestically off the surrounding waterways.',
          image: 'https://images.unsplash.com/photo-1526495124232-a02e18494d17?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'World-Class Programming',
          content: 'From the Royal Opera House and the Vienna Symphony to global stage phenomena like "The Lion King" and "Phantom of the Opera," the venue is a high-end cultural hub. Its award-winning acoustic design can transform from a concert hall into a theatre or flat-floor banquet hall in minutes.',
          image: 'https://images.unsplash.com/photo-1514300345986-466528e08d1c?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'The Iconic Rooftop Terrace',
          content: 'High above the stage lies the rooftop terrace, offering a 360-degree panoramic perspective of the Downtown Dubai skyline. Here, guests can enjoy a pre-show drink while standing almost at the base of the Burj Khalifa, watching the fountain’s aquatic choreography from a unique vantage point.',
          image: 'https://images.unsplash.com/photo-1528702748617-c64d49f918af?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ Dubai Opera seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedDubaiOpera()
