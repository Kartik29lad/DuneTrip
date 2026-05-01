import '@/lib/loadEnv'
import mongoose from 'mongoose'
import Attraction from '../models/Attraction'

async function seedDubaiMarina() {
  const MONGODB_URI = process.env.MONGODB_URI
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined')
    process.exit(1)
  }

  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    const data = {
      name: 'Dubai Marina Walk',
      slug: 'dubai-marina-walk',
      category: 'entertainment',
      shortDescription: 'A 7-kilometre waterfront promenade winding around one of the world’s most spectacular man-made marinas.',
      description: 'Dubai Marina Walk is a stunning urban canal city that didn’t exist 25 years ago. Today, it is home to over 200 residential towers, dozens of luxury yachts, and some of Dubai’s best restaurants. The 7-kilometre promenade is a vibrant social hub that comes alive every evening, offering world-class dining, urban views, and a unique maritime atmosphere.',
      coverImage: 'https://images.unsplash.com/photo-1598230559092-be2069720760?q=80&w=2000&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1549468057-5b7fa1a41d7a?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=1000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1000&auto=format&fit=crop'
      ],
      location: {
        address: 'Dubai Marina, Sheikh Zayed Road, Dubai',
        area: 'Dubai Marina',
        city: 'Dubai',
        coordinates: [55.1403, 25.0768]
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
      duration: '2-3 hours',
      tips: 'Walk the full 7-kilometre loop in one direction and take the Metro or Waterbus back to your starting point to save your legs.\nThe best panoramic views of the marina are found at rooftop venues—Pier 7 offers seven levels of world-class dining with absolute waterfront perspectives.\nJBR Beach is just a 5-minute walk away, making it easy to combine a morning on the sand with an evening stroll along the marina.',
      tags: ['marina', 'waterfront', 'dining', 'lifestyle', 'nightlife'],
      transferPrice: 195,
      distanceFromAirport: 35,
      rating: 4.7,
      reviewCount: 42000,
      isFeatured: true,
      isActive: true,
      sections: [
        {
          title: 'The Urban Canal City',
          content: 'Dubai Marina is a masterpiece of modern urban planning. Constructed from the desert dunes in under three decades, it is now one of the world’s largest man-made marinas. Its sheer density of architectural marvels and high-end residential towers creates a unique "city within a city" feel that is defined by its connection to the sea.',
          image: 'https://images.unsplash.com/photo-1598230559092-be2069720760?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Marina by Night',
          content: 'As the sun sets, the Marina transforms into a shimmering landscape of gold and neon. The yachts light up the water, the promenade fills with a global mix of residents and travelers, and the reflections of the massive skyscrapers dance on the surface of the canal, creating one of the most romantic urban atmospheres on earth.',
          image: 'https://images.unsplash.com/photo-1489087584469-437d40177a45?q=80&w=1000&auto=format&fit=crop'
        },
        {
          title: 'Waterfront Dining at Pier 7',
          content: 'Located right on the water’s edge, Pier 7 is the culinary centerpiece of the Marina. Each of its seven floors features a different, world-class restaurant with 360-degree views of the canal. From Pan-Asian delicacies to classic British fare, it offers a diverse range of premium dining experiences with an unmatchable backdrop.',
          image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1000&auto=format&fit=crop'
        }
      ]
    }

    await Attraction.findOneAndUpdate(
      { slug: data.slug },
      data,
      { upsert: true, new: true }
    )

    console.log('✨ Dubai Marina seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seedDubaiMarina()
