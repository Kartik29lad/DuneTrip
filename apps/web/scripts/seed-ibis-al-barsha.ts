import '@/lib/loadEnv';
import mongoose from 'mongoose';
import Hotel from '../models/Hotel';

async function seedIbisAlBarsha() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI not found. Please run with --env-file=.env.local');
    process.exit(1);
  }

  console.log('📡 Connecting to database...');
  await mongoose.connect(uri);
  console.log('✅ Connected!');

  const ibisAlBarsha = {
    name: "ibis Dubai Al Barsha",
    slug: "ibis-dubai-al-barsha",
    category: "budget",
    stars: 3,
    rating: 4.2,
    reviewCount: 1450,
    shortDescription: "The smart traveler's choice in Al Barsha, steps from Mall of the Emirates and the Dubai Metro Red Line.",
    description: `ibis Dubai Al Barsha is the smart traveler's choice — a clean, modern, affordable hotel in one of Dubai's most convenient locations. 
    
Situated steps from Mall of the Emirates (home to Ski Dubai) and directly on the Dubai Metro Red Line, ibis Al Barsha puts you in the center of everything without the luxury price tag. Part of the Accor Group, the ibis brand is trusted by over 180 million guests worldwide for consistent quality and value.`,
    coverImage: "https://images.unsplash.com/photo-1549294411-ee71d3a01f97?auto=format&fit=crop&q=80&w=1600", 
    gallery: [
      { url: "https://images.unsplash.com/photo-1549294411-ee71d3a01f97?auto=format&fit=crop&q=80&w=800", alt: "ibis Hotel Exterior", isVisible: true, sortOrder: 0 },
      { url: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=800", alt: "Standard Room Interior", isVisible: true, sortOrder: 1 },
      { url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=800", alt: "Al Barsha Skyline Views", isVisible: true, sortOrder: 2 },
      { url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800", alt: "Business Corner Area", isVisible: true, sortOrder: 3 },
      { url: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800", alt: "La Table Dining", isVisible: true, sortOrder: 4 },
    ],
    location: {
      address: "Al Barsha, Dubai (near Mall of the Emirates)",
      area: "Al Barsha",
      city: "Dubai",
      country: "UAE",
      coordinates: [55.1973, 25.1172]
    },
    distanceFromAirport: 22,
    transferPrice: 50, // Economy Sedan (Best Value)
    checkInTime: "15:00",
    checkOutTime: "12:00",
    amenities: [
      "Rooftop Pool", "24-Hour Gym", "Business Corner", "Self-Service Laundry", 
      "Free High-Speed WiFi", "Paid Covered Parking", "Metro Access", "Mall Proximity"
    ],
    tags: ["Smart-Choice", "Metro-Connected", "Al-Barsha", "Ski-Dubai", "Accor"],
    highlights: [
      { icon: "🛍️", text: "Steps from Mall of the Emirates (Ski Dubai, 650+ shops)", isVisible: true },
      { icon: "🚄", text: "5-minute walk to the Dubai Metro Red Line Station", isVisible: true },
      { icon: "🏊", text: "Rooftop terrace pool open daily for guests", isVisible: true },
      { icon: "💻", text: "24-hour business corner with computers and printing", isVisible: true },
      { icon: "✨", text: "Trusted ibis global quality and modern smart design", isVisible: true },
    ],
    sections: [
      {
        title: "Smart Living in Al Barsha",
        content: `Located in the heart of one of Dubai's most vibrant residential and retail districts, ibis Al Barsha is designed for those who want the city at their fingertips without the city's highest prices. From the sleek, modern lobby to the optimized standard and superior rooms, every inch of the hotel is built for the smart traveler: clean, functional, and perfectly located.`,
        image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=1200" 
      },
      {
        title: "Urban Essentials",
        content: `Stay connected and refreshed with our full range of urban essentials. Take a dip in the rooftop pool after a day of shopping at the Mall of the Emirates (just a 5-minute walk away), keep up with your goals in the 24-hour fitness centre, or catch up on work in the dedicated business corner. With the Dubai Metro Red Line station just minutes away, the entire city—from Dubai Marina to the Airport—is easily accessible.`,
        image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200" 
      },
      {
        title: "Simple, Modern Dining",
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
                <td class="py-3 px-2 font-bold">La Table</td>
                <td class="py-3 px-2">International Buffet</td>
                <td class="py-3 px-2">All-day dining and breakfast</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">The Bar</td>
                <td class="py-3 px-2">Bar & Snacks</td>
                <td class="py-3 px-2">Craft cocktails and light bites</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Grab & Go</td>
                <td class="py-3 px-2">Quick Bites</td>
                <td class="py-3 px-2">24h snacks and coffee</td>
              </tr>
            </tbody>
          </table>
        </div>`,
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1200"
      }
    ],
    policies: [
      { title: "Arrival", content: "Check-in at 3:00 PM. Early check-in available on request.", isVisible: true },
      { title: "Parking", content: "Paid covered parking is available on-site for all guests.", isVisible: true },
      { title: "Sustainability", content: "ibis is committed to reducing single-use plastics across all guest rooms.", isVisible: true },
    ],
    faq: [
      { question: "Is Ski Dubai nearby?", answer: "Yes, ibis Al Barsha is a short 5-minute walk from Mall of the Emirates, where Ski Dubai is located.", isVisible: true },
      { question: "How far is the Metro?", answer: "The Mall of the Emirates Metro Station is approximately 5 minutes by foot, providing direct links across Dubai.", isVisible: true },
    ],
    contacts: [
      { label: "Bookings", type: "phone", value: "+971 4 399 6699", isVisible: true },
      { label: "Email", type: "email", value: "H6540@accor.com", isVisible: true },
      { label: "Website", type: "link", value: "https://all.accor.com/hotel/6540/index.en.shtml", isVisible: true },
    ],
    seo: {
      title: "ibis Dubai Al Barsha | Smart Affordable Hotel in Al Barsha",
      description: "Book your stay at ibis Dubai Al Barsha, the smart choice near Mall of the Emirates and Ski Dubai. Affordable comfort with rooftop pool and metro access.",
      ogImage: "https://images.unsplash.com/photo-1549294411-ee71d3a01f97?auto=format&fit=crop&q=80&w=1600"
    },
    isActive: true,
    isFeatured: true
  };

  try {
    const existing = await Hotel.findOne({ slug: ibisAlBarsha.slug });
    if (existing) {
      Object.assign(existing, ibisAlBarsha);
      await existing.save();
      console.log('✅ ibis Dubai Al Barsha updated!');
    } else {
      await Hotel.create(ibisAlBarsha);
      console.log('✅ ibis Dubai Al Barsha created!');
    }
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seedIbisAlBarsha();
