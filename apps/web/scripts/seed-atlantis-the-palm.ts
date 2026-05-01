import '@/lib/loadEnv';
import mongoose from 'mongoose';
import Hotel from '../models/Hotel';

async function seedAtlantisThePalm() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI not found. Please run with --env-file=.env.local');
    process.exit(1);
  }

  console.log('📡 Connecting to database...');
  await mongoose.connect(uri);
  console.log('✅ Connected!');

  const atlantisThePalm = {
    name: "Atlantis The Palm",
    slug: "atlantis-the-palm",
    category: "ultra-luxury",
    stars: 5,
    rating: 4.8,
    reviewCount: 3420,
    shortDescription: "A legendary pink palace at the apex of Palm Jumeirah, combining theme park thrills with world-class luxury.",
    description: `Atlantis The Palm is Dubai's legendary resort destination — an iconic pink palace perched at the apex of Palm Jumeirah, the world's largest man-made island. Inspired by the lost city of Atlantis, this extraordinary resort combines world-class hospitality with theme park thrills, making it the ultimate family and luxury destination in Dubai.
    
With its distinctive Royal Towers and sprawling aquatic attractions, Atlantis is more than just a hotel; it's a massive entertainment ecosystem catering to the most discerning travelers and thrill-seekers alike.`,
    coverImage: "https://images.unsplash.com/photo-1549221165-06ec1de1da85?auto=format&fit=crop&q=80&w=1600", 
    gallery: [
      { url: "https://images.unsplash.com/photo-1549221165-06ec1de1da85?auto=format&fit=crop&q=80&w=800", alt: "Atlantis Exterior", isVisible: true, sortOrder: 0 },
      { url: "https://images.unsplash.com/photo-1615571022219-eb73cb34f9a2?auto=format&fit=crop&q=80&w=800", alt: "Underwater Living Room", isVisible: true, sortOrder: 1 },
      { url: "https://images.unsplash.com/photo-1512101176959-c557f3516787?auto=format&fit=crop&q=80&w=800", alt: "Aquaventure Waterpark", isVisible: true, sortOrder: 2 },
      { url: "https://images.unsplash.com/photo-1621611750244-c6893630f653?auto=format&fit=crop&q=80&w=800", alt: "The Lost Chambers Aquarium", isVisible: true, sortOrder: 3 },
      { url: "https://images.unsplash.com/photo-1510626398611-c7d274439150?auto=format&fit=crop&q=80&w=800", alt: "Nobu Dubai Dining", isVisible: true, sortOrder: 4 },
    ],
    location: {
      address: "Crescent Road, The Palm, Dubai",
      area: "Palm Jumeirah",
      city: "Dubai",
      country: "UAE",
      coordinates: [55.1264, 25.1304]
    },
    distanceFromAirport: 32,
    transferPrice: 200, // Business Sedan (Recommended)
    checkInTime: "15:00",
    checkOutTime: "12:00",
    amenities: [
      "Aquaventure Waterpark", "Lost Chambers Aquarium", "Dolphin Bay", "Private Beach", 
      "17 Swimming Pools", "ShuiQi Spa", "Kids Club", "Luxury Shopping Mall", 
      "Sea Lion Point", "Nightlife Venues"
    ],
    tags: ["Iconic", "Family", "Theme Park", "Ocean-View", "Underwater"],
    highlights: [
      { icon: "🏰", text: "Iconic pink palace at the apex of Palm Jumeirah", isVisible: true },
      { icon: "🦈", text: "Home to 65,000 marine animals in The Lost Chambers", isVisible: true },
      { icon: "🌊", text: "Unlimited access to Aquaventure, world's largest waterpark", isVisible: true },
      { icon: "🍽️", text: "23 restaurants including Nobu and Gordon Ramsay", isVisible: true },
      { icon: "🐚", text: "Unique underwater suites with floor-to-ceiling aquarium views", isVisible: true },
    ],
    sections: [
      {
        title: "The Aquatic Kingdom",
        content: `Immerse yourself in a world of wonder at The Lost Chambers Aquarium. With over 65,000 marine animals across 20 exhibits, the resort brings the myth of the lost city to life. Guests in our signature Underwater Suites can even watch the sharks and rays glide past their floor-to-ceiling bedroom windows for a truly ethereal experience.`,
        image: "https://images.unsplash.com/photo-1544551763-47a0159f92ad?auto=format&fit=crop&q=80&w=1200" 
      },
      {
        title: "Gastronomy Under the Sea",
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
                <td class="py-3 px-2 font-bold">Nobu Dubai</td>
                <td class="py-3 px-2">Japanese-Peruvian</td>
                <td class="py-3 px-2">Celebrity Chef Nobu Matsuhisa</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Ossiano</td>
                <td class="py-3 px-2">Underwater Seafood</td>
                <td class="py-3 px-2">Inside the aquarium tunnel</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Bread Street Kitchen</td>
                <td class="py-3 px-2">British</td>
                <td class="py-3 px-2">Gordon Ramsay Signature</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Saffron</td>
                <td class="py-3 px-2">Indian Buffet</td>
                <td class="py-3 px-2">Largest Indian buffet in Dubai</td>
              </tr>
            </tbody>
          </table>
        </div>`,
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1200"
      },
      {
        title: "Ocean-Side Adventure",
        content: `From the 17 hectares of high-speed slides at Aquaventure Waterpark to the serene 700m private beach, Atlantis offers every level of island pulse. Interact with dolphins at Dolphin Bay, indulge in a 24-karat gold treatment at ShuiQi Spa, or shop the exclusive Avenue at Atlantis.`,
        image: "https://images.unsplash.com/photo-1549221165-06ec1de1da85?auto=format&fit=crop&q=80&w=1200" 
      }
    ],
    policies: [
      { title: "Arrival", content: "Check-in at 3:00 PM. Complimentary access to Aquaventure and Lost Chambers for all guests.", isVisible: true },
      { title: "Dress Code", content: "Casual to smart casual. High-end restaurants like Nobu require elegant attire.", isVisible: true },
      { title: "Family", content: "Comprehensive kids and teen clubs available. All ages welcome in the waterpark.", isVisible: true },
    ],
    faq: [
      { question: "Is waterpark access free?", answer: "Yes, every room and suite booking includes unlimited daily access to Aquaventure Waterpark and The Lost Chambers Aquarium.", isVisible: true },
      { question: "How large is the Bridge Suite?", answer: "The Royal Bridge Suite spans the entire width of the hotel bridge and offers 1,200 sqm of unparalleled luxury with private elevator access.", isVisible: true },
    ],
    contacts: [
      { label: "Bookings", type: "phone", value: "+971 4 426 2000", isVisible: true },
      { label: "Official WhatsApp", type: "whatsapp", value: "+97144262000", isVisible: true },
      { label: "Website", type: "link", value: "https://www.atlantis.com/dubai", isVisible: true },
    ],
    seo: {
      title: "Atlantis The Palm | Luxury Resort & Waterpark | Dubai",
      description: "Discover the iconic Atlantis The Palm, Dubai's legendary resort offering underwater suites, world-class dining, and the Aquaventure Waterpark.",
      ogImage: "https://images.unsplash.com/photo-1549221165-06ec1de1da85?auto=format&fit=crop&q=80&w=1600"
    },
    isActive: true,
    isFeatured: true
  };

  try {
    const existing = await Hotel.findOne({ slug: atlantisThePalm.slug });
    if (existing) {
      Object.assign(existing, atlantisThePalm);
      await existing.save();
      console.log('✅ Atlantis The Palm updated!');
    } else {
      await Hotel.create(atlantisThePalm);
      console.log('✅ Atlantis The Palm created!');
    }
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seedAtlantisThePalm();
