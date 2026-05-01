import '@/lib/loadEnv';
import mongoose from 'mongoose';
import Hotel from '../models/Hotel';

async function seedRoveCityCentre() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI not found. Please run with --env-file=.env.local');
    process.exit(1);
  }

  console.log('📡 Connecting to database...');
  await mongoose.connect(uri);
  console.log('✅ Connected!');

  const roveCityCentre = {
    name: "Rove City Centre",
    slug: "rove-city-centre",
    category: "midrange",
    stars: 3,
    rating: 4.5,
    reviewCount: 2200,
    shortDescription: "Smart comfort and social vibes in Deira, directly connected to the City Centre mall and minutes from DXB.",
    description: `Rove City Centre is Dubai's most popular mid-range hotel, loved for its unbeatable location directly connected to Deira City Centre mall and its proximity to Dubai International Airport. 
    
Part of Emaar's Rove Hotels brand, it delivers smart comfort without the luxury price tag — perfect for budget-conscious travelers who don't want to compromise on quality, featuring an industrial-chic design and a vibrant social atmosphere.`,
    coverImage: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/Rove_City_Centre_m7xrgv.jpg", 
    gallery: [
      { url: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/Rove_City_Centre_m7xrgv.jpg", alt: "Rove City Centre Building", isVisible: true, sortOrder: 0 },
      { url: "https://images.unsplash.com/photo-1579487785973-74d2ca7abdd5?auto=format&fit=crop&q=80&w=800", alt: "Cozy Rove Room Interior", isVisible: true, sortOrder: 1 },
      { url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=800", alt: "Deira Skyline", isVisible: true, sortOrder: 2 },
      { url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800", alt: "24/7 Co-working Lounge", isVisible: true, sortOrder: 3 },
      { url: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800", alt: "Healthy Dining at The Daily", isVisible: true, sortOrder: 4 },
    ],
    location: {
      address: "Al Garhoud, Deira, Dubai",
      area: "Deira",
      city: "Dubai",
      country: "UAE",
      coordinates: [55.3343, 25.2472]
    },
    distanceFromAirport: 5,
    transferPrice: 60, // Economy Sedan (Best Value)
    checkInTime: "15:00",
    checkOutTime: "12:00",
    amenities: [
      "24-Hour Co-working Space", "Self-Service Laundry", "Free Bike Rentals", "Outdoor Pool", 
      "24-Hour Fitness Centre", "Mall Connectivity", "Smart TVs", "Free High-Speed WiFi"
    ],
    tags: ["Airport-Close", "Budget-Friendly", "Industrial-Chic", "Connected", "Social"],
    highlights: [
      { icon: "✈️", text: "Only 5km from DXB — the closest hotel to the airport", isVisible: true },
      { icon: "🛍️", text: "Direct covered access to Deira City Centre Mall", isVisible: true },
      { icon: "🚲", text: "Free bicycle rentals for local Deira exploration", isVisible: true },
      { icon: "💻", text: "24-hour social co-working spaces with free printing", isVisible: true },
      { icon: "🧺", text: "On-site self-service laundry rooms for explorers", isVisible: true },
    ],
    sections: [
      {
        title: "Smart Comfort for the Modern Nomad",
        content: `Rove City Centre redefines mid-range hospitality with an industrial-chic aesthetic that’s as Instagrammable as it is comfortable. Each 'Rove Room' is optimized for the modern nomad, featuring smart storage, designer rain showers, and high-speed tech. The hotel isn't just a place to sleep; it's a social hub where co-working, community events, and eclectic art collide.`,
        image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200" 
      },
      {
        title: "Urban Connectivity",
        content: `Located in the heart of old-meets-new Dubai, Rove is directly connected to Deira City Centre mall and its 200+ shops. Whether you're hopping on the Metro (just 2 minutes away) to explore the Creek or catching an early flight from DXB (8 minutes away), the city is at your fingertips. For those who prefer two wheels, our free bike rentals offer the perfect way to explore Deira's hidden gems.`,
        image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=1200" 
      },
      {
        title: "Refuel & Recharge",
        content: `<div class="overflow-x-auto my-6">
          <table class="w-full text-left text-sm border-collapse">
            <thead>
              <tr class="border-b border-gold/20 text-gold font-bold">
                <th class="py-3 px-2">Venue</th>
                <th class="py-3 px-2">Cuisine</th>
                <th class="py-3 px-2">Highlight</th>
              </tr>
            </thead>
            <tbody class="text-sand/80">
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">The Daily</td>
                <td class="py-3 px-2">International</td>
                <td class="py-3 px-2">Healthy options and all-day dining</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">The Brew Bar</td>
                <td class="py-3 px-2">Bar & Snacks</td>
                <td class="py-3 px-2">Craft beers and live sports TV</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Rove Lounge</td>
                <td class="py-3 px-2">Coffee & Snacks</td>
                <td class="py-3 px-2">Social hub for explorers</td>
              </tr>
            </tbody>
          </table>
        </div>`,
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1200"
      }
    ],
    policies: [
      { title: "Arrival", content: "Check-in at 3:00 PM. Self-service check-in kiosks available in the lobby.", isVisible: true },
      { title: "Laundry", content: "24-hour self-service laundry available on the lower levels.", isVisible: true },
      { title: "Sustainability", content: "Rove is committed to being plastic-free and energy-efficient.", isVisible: true },
    ],
    faq: [
      { question: "How close is the Airport?", answer: "We are the closest hotel to DXB (5km). In normal traffic, it takes less than 8 minutes by sedan.", isVisible: true },
      { question: "Is the mall connection covered?", answer: "Yes, there is a direct, fully air-conditioned covered walkway to Deira City Centre Mall.", isVisible: true },
    ],
    contacts: [
      { label: "Bookings", type: "phone", value: "+971 4 561 9999", isVisible: true },
      { label: "Official WhatsApp", type: "whatsapp", value: "+97145619999", isVisible: true },
      { label: "Website", type: "link", value: "https://www.rovehotels.com/en/hotels/rove-city-centre/", isVisible: true },
    ],
    seo: {
      title: "Rove City Centre Dubai | Budget Smart Hotel & Co-working",
      description: "Stay at Rove City Centre, Dubai's top mid-range hotel near DXB airport with mall access, 24h co-working, and industrial-chic design.",
      ogImage: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/Rove_City_Centre_m7xrgv.jpg"
    },
    isActive: true,
    isFeatured: true
  };

  try {
    const existing = await Hotel.findOne({ slug: roveCityCentre.slug });
    if (existing) {
      Object.assign(existing, roveCityCentre);
      await existing.save();
      console.log('✅ Rove City Centre updated!');
    } else {
      await Hotel.create(roveCityCentre);
      console.log('✅ Rove City Centre created!');
    }
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seedRoveCityCentre();
