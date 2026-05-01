import '@/lib/loadEnv';
import mongoose from 'mongoose';
import Hotel from '../models/Hotel';

async function seedJWMarriottMarquis() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI not found. Please run with --env-file=.env.local');
    process.exit(1);
  }

  console.log('📡 Connecting to database...');
  await mongoose.connect(uri);
  console.log('✅ Connected!');

  const jwMarriott = {
    name: "JW Marriott Marquis Dubai",
    slug: "jw-marriott-marquis-dubai",
    category: "luxury",
    stars: 5,
    rating: 4.6,
    reviewCount: 3100,
    shortDescription: "The world's tallest hotel, dominating the Business Bay skyline with its iconic twin 72-storey towers.",
    description: `Holding the Guinness World Record as the world's tallest hotel, the JW Marriott Marquis Dubai dominates the Business Bay skyline with its twin 72-storey towers. 
    
With over 1,600 rooms, 10 restaurants, a world-class spa, and direct connectivity to the Dubai Water Canal, it is one of the most complete luxury hotel experiences in the city, catering to global travelers seeking both scale and sophistication.`,
    coverImage: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/JW_Marriott_Marquis_gsr9ap.jpg", 
    gallery: [
      { url: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/JW_Marriott_Marquis_gsr9ap.jpg", alt: "JW Marriott Twin Towers", isVisible: true, sortOrder: 0 },
      { url: "https://images.unsplash.com/photo-1579487785973-74d2ca7abdd5?auto=format&fit=crop&q=80&w=800", alt: "Executive Suite Living Area", isVisible: true, sortOrder: 1 },
      { url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=800", alt: "Business Bay View", isVisible: true, sortOrder: 2 },
      { url: "https://images.unsplash.com/photo-1544161515-4ae6ce6db874?auto=format&fit=crop&q=80&w=800", alt: "Saray Spa Hammam", isVisible: true, sortOrder: 3 },
      { url: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800", alt: "Prime68 Steakhouse Dining", isVisible: true, sortOrder: 4 },
    ],
    location: {
      address: "Sheikh Zayed Road, Business Bay, Dubai",
      area: "Business Bay",
      city: "Dubai",
      country: "UAE",
      coordinates: [55.2573, 25.1872]
    },
    distanceFromAirport: 18,
    transferPrice: 170, // Business Sedan (Recommended)
    checkInTime: "15:00",
    checkOutTime: "12:00",
    amenities: [
      "Saray Spa", "2,000 sqm Wellness", "2 Outdoor Pools", "Tennis Courts", 
      "Executive Lounge (Floors 68-72)", "24-Hour Fitness Centre", "Business Centre", 
      "Shopping Arcade"
    ],
    tags: ["World-Record", "Tallest-Hotel", "Business-Hub", "Grand-Scale", "Marquis"],
    highlights: [
      { icon: "🏆", text: "Guinness World Record for 'World's Tallest Hotel'", isVisible: true },
      { icon: "🏙️", text: "Iconic twin 72-storey towers in Business Bay", isVisible: true },
      { icon: "🍽️", text: "10 award-winning restaurants including Prime68", isVisible: true },
      { icon: "🧖", text: "Saray Spa with traditional Turkish Hammam", isVisible: true },
      { icon: "🚉", text: "Prime location on Sheikh Zayed Road near Canal", isVisible: true },
    ],
    sections: [
      {
        title: "The Pinnacle of Hospitality",
        content: `Dominating the Business Bay skyline, the JW Marriott Marquis is a vertical city unto itself. The twin 72-storey towers house 1,608 rooms, each designed with a refined urban aesthetic. From the moment you arrive in the sprawling lobby, the scale of this Guinness World Record holder is palpable, offering a seamless blend of grand-scale business facilities and intimate luxury.`,
        image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=1200" 
      },
      {
        title: "Gastronomy in the Clouds",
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
                <td class="py-3 px-2 font-bold">Prime68</td>
                <td class="py-3 px-2">Steakhouse</td>
                <td class="py-3 px-2">68th Floor City Panorama</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Rang Mahal</td>
                <td class="py-3 px-2">Modern Indian</td>
                <td class="py-3 px-2">Celebrity Chef Atul Kochhar</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Tong Thai</td>
                <td class="py-3 px-2">Thai</td>
                <td class="py-3 px-2">Authentic Elevated Street Food</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Izakaya</td>
                <td class="py-3 px-2">Japanese</td>
                <td class="py-3 px-2">Sake Bar & Teppanyaki</td>
              </tr>
            </tbody>
          </table>
        </div>`,
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1200"
      },
      {
        title: "Elevated Wellness",
        content: `Escape the desert heat at the Saray Spa, an 2,000 sqm sanctuary of luxury featuring a traditional Turkish Hammam and 24 treatment rooms. For those moments of quiet focus, the Executive Lounge—spanning the 68th to 72nd floors—offers a private haven with panoramic views of the Dubai Water Canal and the sprawling metropolis beyond.`,
        image: "https://images.unsplash.com/photo-1544161515-4ae6ce6db874?auto=format&fit=crop&q=80&w=1200" 
      }
    ],
    policies: [
      { title: "Arrival", content: "Check-in at 3:00 PM. Dedicated VIP check-in for Executive room and suite guests.", isVisible: true },
      { title: "Dress Code", content: "Smart casual is encouraged in all signature restaurants, particularly Prime68.", isVisible: true },
      { title: "Canal Access", content: "The hotel is within easy walking distance to the Dubai Water Canal promenade.", isVisible: true },
    ],
    faq: [
      { question: "Is Prime68 difficult to book?", answer: "We recommend booking at least 48 hours in advance for weekend dinners to secure a table with a direct city panorama view.", isVisible: true },
      { question: "How large is the Saray Spa?", answer: "The spa spans over 2,000 sqm and is one of the most comprehensive wellness facilities in Business Bay.", isVisible: true },
    ],
    contacts: [
      { label: "Bookings", type: "phone", value: "+971 4 414 0000", isVisible: true },
      { label: "Website", type: "link", value: "https://www.marriott.com/hotels/travel/dxbjw-jw-marriott-marquis-hotel-dubai/", isVisible: true },
       { label: "Official WhatsApp", type: "whatsapp", value: "+97144140000", isVisible: true },
    ],
    seo: {
      title: "JW Marriott Marquis Dubai | World's Tallest Hotel | Business Bay",
      description: "Experience the world's tallest hotel at JW Marriott Marquis Dubai, featuring twin 72-storey towers and panoramic city views in Business Bay.",
      ogImage: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/JW_Marriott_Marquis_gsr9ap.jpg"
    },
    isActive: true,
    isFeatured: true
  };

  try {
    const existing = await Hotel.findOne({ slug: jwMarriott.slug });
    if (existing) {
      Object.assign(existing, jwMarriott);
      await existing.save();
      console.log('✅ JW Marriott Marquis updated!');
    } else {
      await Hotel.create(jwMarriott);
      console.log('✅ JW Marriott Marquis created!');
    }
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seedJWMarriottMarquis();
