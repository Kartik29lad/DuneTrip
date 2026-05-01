import '@/lib/loadEnv';
import mongoose from 'mongoose';
import Hotel from '../models/Hotel';

async function seedArmaniHotel() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI not found. Please run with --env-file=.env.local');
    process.exit(1);
  }

  console.log('📡 Connecting to database...');
  await mongoose.connect(uri);
  console.log('✅ Connected!');

  const armaniHotel = {
    name: "Armani Hotel Dubai",
    slug: "armani-hotel-dubai",
    category: "ultra-luxury",
    stars: 5,
    rating: 4.9,
    reviewCount: 2100,
    shortDescription: "The world's first Armani Hotel, personally designed by Giorgio Armani within the iconic Burj Khalifa.",
    description: `The world's first Armani Hotel, nestled within the lower floors of the iconic Burj Khalifa — the world's tallest building. Personally designed by Giorgio Armani himself, every detail of the hotel reflects his philosophy: simplicity, elegance, and understated luxury.
    
No gold, no chandeliers, no ostentation — just pure, refined design in every surface, fabric, and light. Armani Hotel Dubai offers an experience of sophisticated comfort that is synonymous with the Armani brand.`,
    coverImage: "https://images.unsplash.com/photo-1549294411-ee71d3a01f97?auto=format&fit=crop&q=80&w=1600", 
    gallery: [
      { url: "https://images.unsplash.com/photo-1549294411-ee71d3a01f97?auto=format&fit=crop&q=80&w=800", alt: "Armani Hotel Exterior", isVisible: true, sortOrder: 0 },
      { url: "https://images.unsplash.com/photo-1605538108593-5494d455483f?auto=format&fit=crop&q=80&w=800", alt: "Minimalist Armani Suite", isVisible: true, sortOrder: 1 },
      { url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=800", alt: "Burj Khalifa Views", isVisible: true, sortOrder: 2 },
      { url: "https://images.unsplash.com/photo-1544161515-4ae6ce6db874?auto=format&fit=crop&q=80&w=800", alt: "Armani/SPA Interior", isVisible: true, sortOrder: 3 },
      { url: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800", alt: "Armani/Ristorante Dining", isVisible: true, sortOrder: 4 },
    ],
    location: {
      address: "Burj Khalifa, Downtown Dubai",
      area: "Downtown Dubai",
      city: "Dubai",
      country: "UAE",
      coordinates: [55.2743, 25.1972]
    },
    distanceFromAirport: 19,
    transferPrice: 180, // Business Sedan (Recommended)
    checkInTime: "15:00",
    checkOutTime: "12:00",
    amenities: [
      "Armani/SPA", "Armani/Fitness", "Temperature-controlled Pool", "Burj Khalifa Access", 
      "Armani Retail Boutique", "Lifestyle Concierge", "Private Event Spaces", 
      "Priority At The Top SKY Access"
    ],
    tags: ["Minimalist", "Designer", "Burj Khalifa", "Understated", "Elegant"],
    highlights: [
      { icon: "🏛️", text: "Personally designed by Giorgio Armani", isVisible: true },
      { icon: "🏙️", text: "Priority access to floor 148 of Burj Khalifa", isVisible: true },
      { icon: "✨", text: "Philosophy of simplicity and understated luxury", isVisible: true },
      { icon: "🍽️", text: "Signature Armani/Ristorante with fountain views", isVisible: true },
      { icon: "🛋️", text: "Armani/Casa furniture and fabrics throughout", isVisible: true },
    ],
    sections: [
      {
        title: "Pure Armani: The Philosophy",
        content: `Every surface, fabric, and light in the Armani Hotel reflects Giorgio Armani's personal design philosophy. Here, luxury isn't about ostentation but about refined curves and high-end materials. The signature Eramosa stone floors and custom-made Armani/Casa furniture create a sanctuary of tranquility within the world's tallest building.`,
        image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=1200" 
      },
      {
        title: "Gastronomy at the Tallest Point",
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
                <td class="py-3 px-2 font-bold">Armani/Ristorante</td>
                <td class="py-3 px-2">Italian Fine Dining</td>
                <td class="py-3 px-2">Michelin-star level quality</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Armani/Amal</td>
                <td class="py-3 px-2">Modern Indian</td>
                <td class="py-3 px-2">Contemporary twist on classics</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Armani/Prive</td>
                <td class="py-3 px-2">Nightclub</td>
                <td class="py-3 px-2">Dubai's most exclusive club</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Armani/Lounge</td>
                <td class="py-3 px-2">Lounge</td>
                <td class="py-3 px-2">Piano and fountain views</td>
              </tr>
            </tbody>
          </table>
        </div>`,
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1200"
      },
      {
        title: "Designer Living",
        content: `The Armani experience extends beyond design to a dedicated 'Lifestyle Manager' assigned to every guest. Whether it's priority access to At The Top SKY (floor 148) or a private designer suite stay, every detail of the Armani journey is managed with the same precision as a tailored suit.`,
        image: "https://images.unsplash.com/photo-1605538108593-5494d455483f?auto=format&fit=crop&q=80&w=1200" 
      }
    ],
    policies: [
      { title: "Dress Code", content: "Elegant smart casual is required in all public areas and signatures restaurants.", isVisible: true },
      { title: "Arrival", content: "Check-in at 3:00 PM. Access to Burj Khalifa decks can be arranged via the lifestyle concierge.", isVisible: true },
      { title: "Burj Khalifa", content: "Guests have separate private access elevator to the hotel floors.", isVisible: true },
    ],
    faq: [
      { question: "Is the Burj Khalifa entry included?", answer: "Hotel guests can arrange priority access to Burj Khalifa's observation decks through their Lifestyle Manager, though standard entry depends on the booking package.", isVisible: true },
      { question: "Are there fountain views?", answer: "Yes, the Armani Fountain Suites and Armani/Amal terrace offer the most direct front-row views of the Dubai Fountain show.", isVisible: true },
    ],
    contacts: [
      { label: "Bookings", type: "phone", value: "+971 4 888 3888", isVisible: true },
      { label: "Website", type: "link", value: "https://www.armanihotels.com/en/dubai", isVisible: true },
      { label: "Lifestyle Concierge", type: "whatsapp", value: "+97148883888", isVisible: true },
    ],
    seo: {
      title: "Armani Hotel Dubai | Burj Khalifa Designer Luxury",
      description: "Book your stay at the world's first Armani Hotel, personally designed by Giorgio Armani inside the world's tallest building, Burj Khalifa.",
      ogImage: "https://images.unsplash.com/photo-1549294411-ee71d3a01f97?auto=format&fit=crop&q=80&w=1600"
    },
    isActive: true,
    isFeatured: true
  };

  try {
    const existing = await Hotel.findOne({ slug: armaniHotel.slug });
    if (existing) {
      Object.assign(existing, armaniHotel);
      await existing.save();
      console.log('✅ Armani Hotel Dubai updated!');
    } else {
      await Hotel.create(armaniHotel);
      console.log('✅ Armani Hotel Dubai created!');
    }
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seedArmaniHotel();
