import '@/lib/loadEnv';
import mongoose from 'mongoose';
import Hotel from '../models/Hotel';

async function seedOneOnlyPalm() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI not found. Please run with --env-file=.env.local');
    process.exit(1);
  }

  console.log('📡 Connecting to database...');
  await mongoose.connect(uri);
  console.log('✅ Connected!');

  const oneOnlyThePalm = {
    name: "One&Only The Palm",
    slug: "one-only-the-palm",
    category: "ultra-luxury",
    stars: 5,
    rating: 4.9,
    reviewCount: 1550,
    shortDescription: "Dubai's most intimate luxury resort — a tranquil, adults-focused sanctuary on the western crescent of Palm Jumeirah.",
    description: `One&Only The Palm is Dubai's most intimate luxury resort — a tranquil, adults-focused sanctuary tucked on the western crescent of Palm Jumeirah. 
    
Where other resorts are grand and bustling, One&Only is private, personal, and peaceful. With just 90 rooms and 16 bungalows spread across 4.5 hectares of lush gardens and private beach, it is the closest thing to a private island resort in Dubai, catering to those seeking complete seclusion.`,
    coverImage: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/One_Only_The_Palm_r7kyu3.jpg", 
    gallery: [
      { url: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/One_Only_The_Palm_r7kyu3.jpg", alt: "One&Only The Palm Manor House", isVisible: true, sortOrder: 0 },
      { url: "https://images.unsplash.com/photo-1544161515-4ae6ce6db874?auto=format&fit=crop&q=80&w=800", alt: "Luxury Garden Room Interior", isVisible: true, sortOrder: 1 },
      { url: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800", alt: "Overwater Dining at 101", isVisible: true, sortOrder: 2 },
      { url: "https://images.unsplash.com/photo-1549221165-06ec1de1da85?auto=format&fit=crop&q=80&w=800", alt: "Private Beach Sanctuary", isVisible: true, sortOrder: 3 },
      { url: "https://images.unsplash.com/photo-1615571022219-eb73cb34f9a2?auto=format&fit=crop&q=80&w=800", alt: "Hammman-Inspired Bathroom", isVisible: true, sortOrder: 4 },
    ],
    location: {
      address: "West Crescent, Palm Jumeirah, Dubai",
      area: "Palm Jumeirah",
      city: "Dubai",
      country: "UAE",
      coordinates: [55.1214, 25.0934]
    },
    distanceFromAirport: 35,
    transferPrice: 225, // Business Sedan (Recommended)
    checkInTime: "15:00",
    checkOutTime: "12:00",
    amenities: [
      "500m Private Beach", "ESPA Spa & Wellness", "Michelin-Starred Dining", "Yacht Charter", 
      "Adults-Only Infinity Pool", "Water Sports Centre", "Kids Only Explorers Club", "Tennis Court", 
      "Personal Butler Service"
    ],
    tags: ["Intimate-Resort", "Private-Island", "Michelin-Dining", "Palm-Seclusion", "Adults-Focused"],
    highlights: [
      { icon: "🏝️", text: "Closet thing to a private island resort in Dubai", isVisible: true },
      { icon: "🍽️", text: "STAY by Yannick Alléno — Modern French Michelin dining", isVisible: true },
      { icon: "⛵", text: "Signature 101 Dining Lounge — Overwater yacht views", isVisible: true },
      { icon: "🧖", text: "Exclusive ESPA Spa with 10 treatment rooms", isVisible: true },
      { icon: "✨", text: "Only 90 rooms and 16 beach bungalows on 4.5 hectares", isVisible: true },
    ],
    sections: [
      {
        title: "The Art of Intimacy",
        content: `Where other Palm Jumeirah resorts embrace scale, One&Only The Palm embraces seclusion. Each of the 90 rooms and 16 bungalows is a masterclass in understated elegance, featuring hand-embroidered linen and Hammam-inspired bathrooms. Spread across 4.5 hectares of lush manicured gardens and a 500m private beach, every guest experience is customized, quiet, and deeply personal.`,
        image: "https://images.unsplash.com/photo-1549221165-06ec1de1da85?auto=format&fit=crop&q=80&w=1200" 
      },
      {
        title: "Culinary Mastery",
        content: `<div class="overflow-x-auto my-6">
          <table class="w-full text-left text-sm border-collapse">
            <thead>
              <tr class="border-b border-gold/20 text-gold font-bold">
                <th class="py-3 px-2">Restaurant</th>
                <th class="py-3 px-2">Cuisine</th>
                <th class="py-3 px-2">Highlight</th>
              </tr>
            </thead>
            <tbody class="text-sand/80">
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">STAY by Yannick Alléno</td>
                <td class="py-3 px-2">Modern French</td>
                <td class="py-3 px-2">Michelin-starred excellence</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">101 Dining Lounge</td>
                <td class="py-3 px-2">Mediterranean</td>
                <td class="py-3 px-2">Overwater venue & yacht views</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Zest Health Café</td>
                <td class="py-3 px-2">Raw & Health Food</td>
                <td class="py-3 px-2">Cold press juices & spa cuisine</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Beach Bar & Grill</td>
                <td class="py-3 px-2">Grilled Seafood</td>
                <td class="py-3 px-2">Feet-in-the-sand dining</td>
              </tr>
            </tbody>
          </table>
        </div>`,
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1200"
      },
      {
        title: "Serene Sanctuary",
        content: `Your journey to rejuvenation begins at the ESPA Spa, a 10-room sanctuary of wellness featuring hydrotherapy pools and private treatment villas. For those who prefer the pulse of the ocean, the resort offers private yacht charters from its dedicated jetty and a 50m adults-only infinity pool designed for zero distractions.`,
        image: "https://images.unsplash.com/photo-1544161515-4ae6ce6db874?auto=format&fit=crop&q=80&w=1200" 
      }
    ],
    policies: [
      { title: "Arrival", content: "Check-in at 3:00 PM. Private yacht arrival from Dubai Marina can be arranged.", isVisible: true },
      { title: "Dress Code", content: "Smart casual in all public venues. Elegant for signature dining.", isVisible: true },
      { title: "Private Use", content: "Entire private villas can be reserved for exclusive use residents.", isVisible: true },
    ],
    faq: [
      { question: "Is the pool adults-focused?", answer: "Yes, our main 50m infinity pool is designed to be a quiet, adults-focused sanctuary, though families are welcome in our garden areas.", isVisible: true },
      { question: "How far is the yacht jetty?", answer: "The resort has its own private overwater jetty, used by the 101 Dining Lounge and for private guest yacht arrivals.", isVisible: true },
    ],
    contacts: [
      { label: "Bookings", type: "phone", value: "+971 4 440 1010", isVisible: true },
      { label: "Official WhatsApp", type: "whatsapp", value: "+97144401010", isVisible: true },
      { label: "Website", type: "link", value: "https://www.oneandonlyresorts.com/the-palm", isVisible: true },
    ],
    seo: {
      title: "One&Only The Palm | Dubai's Most Intimate Luxury Resort",
      description: "Book your seclusion at One&Only The Palm, Dubai's premier private-island style luxury resort featuring Michelin-starred dining and private beach bungalows.",
      ogImage: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/One_Only_The_Palm_r7kyu3.jpg"
    },
    isActive: true,
    isFeatured: true
  };

  try {
    const existing = await Hotel.findOne({ slug: oneOnlyThePalm.slug });
    if (existing) {
      Object.assign(existing, oneOnlyThePalm);
      await existing.save();
      console.log('✅ One&Only The Palm updated!');
    } else {
      await Hotel.create(oneOnlyThePalm);
      console.log('✅ One&Only The Palm created!');
    }
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seedOneOnlyPalm();
