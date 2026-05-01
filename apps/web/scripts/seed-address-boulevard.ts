import '@/lib/loadEnv';
import mongoose from 'mongoose';
import Hotel from '../models/Hotel';

async function seedAddressBoulevard() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI not found. Please run with --env-file=.env.local');
    process.exit(1);
  }

  console.log('📡 Connecting to database...');
  await mongoose.connect(uri);
  console.log('✅ Connected!');

  const addressBoulevard = {
    name: "Address Boulevard",
    slug: "address-boulevard",
    category: "luxury",
    stars: 5,
    rating: 4.7,
    reviewCount: 1850,
    shortDescription: "A soaring 72-storey urban resort in the heart of Downtown Dubai, offering unparalleled views of Burj Khalifa.",
    description: `Address Boulevard stands as one of Downtown Dubai's most sophisticated luxury addresses. A soaring 72-storey tower offering stunning direct views of the Burj Khalifa and Dubai Fountain, this urban resort combines contemporary design with seamless service.
    
Part of Emaar's Address Hotels collection, it is a favourite among business travelers and discerning leisure guests who want to be in the heart of the action, featuring direct covered access to the Dubai Mall and a world-class lifestyle experience.`,
    coverImage: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/Address_Boulevard_irbuv6.jpg", 
    gallery: [
      { url: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/Address_Boulevard_irbuv6.jpg", alt: "Address Boulevard Tower", isVisible: true, sortOrder: 0 },
      { url: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=800", alt: "Luxury Bedroom Design", isVisible: true, sortOrder: 1 },
      { url: "https://images.unsplash.com/photo-1549294411-ee71d3a01f97?auto=format&fit=crop&q=80&w=800", alt: "Downtown Dubai Skyline", isVisible: true, sortOrder: 2 },
      { url: "https://images.unsplash.com/photo-1544161515-4ae6ce6db874?auto=format&fit=crop&q=80&w=800", alt: "ESPA Spa Relaxation Room", isVisible: true, sortOrder: 3 },
      { url: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=800", alt: "Poolside Dining at Zeta", isVisible: true, sortOrder: 4 },
    ],
    location: {
      address: "Boulevard Road, Downtown Dubai",
      area: "Downtown Dubai",
      city: "Dubai",
      country: "UAE",
      coordinates: [55.2783, 25.1972]
    },
    distanceFromAirport: 20,
    transferPrice: 190, // Business Sedan (Recommended)
    checkInTime: "15:00",
    checkOutTime: "12:00",
    amenities: [
      "63rd Floor Infinity Pool", "ESPA Spa", "24-Hour Fitness Centre", "Qix Kids Club", 
      "Direct Dubai Mall Access", "Valet Parking", "Business Centre", "Club Lounge"
    ],
    tags: ["Urban-Resort", "Downtown", "Burj-View", "Sophisticated", "Emaar"],
    highlights: [
      { icon: "🏙️", text: "72-storey masterpiece with direct Burj Khalifa views", isVisible: true },
      { icon: "🏊", text: "Rooftop infinity pool on the 63rd floor", isVisible: true },
      { icon: "🛍️", text: "Direct covered walkway to Dubai Mall", isVisible: true },
      { icon: "✨", text: "Home to the world-renowned ESPA Spa", isVisible: true },
      { icon: "🤵", text: "Legendary Address 'Signature Service'", isVisible: true },
    ],
    sections: [
      {
        title: "Urban Sophistication",
        content: `Rising elegantly above the Downtown Dubai skyline, Address Boulevard is more than just a hotel; it's a 72-storey vertical resort. Each of the 196 rooms and 508 apartments features contemporary Art Deco-inspired interiors, with floor-to-ceiling windows that perfectly frame the architectural drama of the Burj Khalifa and the nightly dance of the Dubai Fountain.`,
        image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=1200" 
      },
      {
        title: "A Taste of the Boulevard",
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
                <td class="py-3 px-2 font-bold">The Eloquent Elephant</td>
                <td class="py-3 px-2">British Gastropub</td>
                <td class="py-3 px-2">Craft beers and live sports</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Cabaret Rouge</td>
                <td class="py-3 px-2">French Brasserie</td>
                <td class="py-3 px-2">Classic French favorites</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">SIP Bar</td>
                <td class="py-3 px-2">Champagne & Dessert</td>
                <td class="py-3 px-2">65 collections of champagne</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Zeta</td>
                <td class="py-3 px-2">Pool Bar</td>
                <td class="py-3 px-2">Sunset cocktails with Burj views</td>
              </tr>
            </tbody>
          </table>
        </div>`,
        image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=1200"
      },
      {
        title: "The Height of Relaxation",
        content: `Escape the city's pulse at the ESPA Spa, a 1,200 sqm sanctuary of holistic wellness. For a truly unforgettable experience, head to the 63rd floor where our rooftop infinity pool offers a front-row seat to the world's most iconic tower. Whether you're here for business or the ultimate shopping spree at the adjacent Dubai Mall, Address Boulevard is your urban anchor.`,
        image: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/Address_Boulevard_irbuv6.jpg" 
      }
    ],
    policies: [
      { title: "Arrival", content: "Check-in at 3:00 PM. Complimentary valet parking is provided to all hotel guests.", isVisible: true },
      { title: "Mall Access", content: "Direct covered bridge to Dubai Mall is available on Level 2.", isVisible: true },
      { title: "Dress Code", content: "Smart casual in all dining venues and public lobby areas.", isVisible: true },
    ],
    faq: [
      { question: "Is the pool child-friendly?", answer: "Yes, we have family-friendly pools, though the 63rd-floor infinity pool is preferred for its quiet, adult-oriented Burj Khalifa views.", isVisible: true },
      { question: "Can I stay in an apartment?", answer: "Yes, Address Boulevard offers Studio to 3-bedroom fully furnished apartments with full hotel services.", isVisible: true },
    ],
    contacts: [
      { label: "Bookings", type: "phone", value: "+971 4 561 8888", isVisible: true },
      { label: "Official WhatsApp", type: "whatsapp", value: "+97145618888", isVisible: true },
      { label: "Website", type: "link", value: "https://www.addresshotels.com/en/hotels/address-boulevard/", isVisible: true },
    ],
    seo: {
      title: "Address Boulevard Dubai | Luxury Urban Resort & Apartments",
      description: "Book your stay at Address Boulevard, a sophisticated 72-storey tower in Downtown Dubai with direct mall access and 63rd-floor infinity pool.",
      ogImage: "https://res.cloudinary.com/dxgk5wjzx/image/upload/v1774937809/Address_Boulevard_irbuv6.jpg"
    },
    isActive: true,
    isFeatured: true
  };

  try {
    const existing = await Hotel.findOne({ slug: addressBoulevard.slug });
    if (existing) {
      Object.assign(existing, addressBoulevard);
      await existing.save();
      console.log('✅ Address Boulevard updated!');
    } else {
      await Hotel.create(addressBoulevard);
      console.log('✅ Address Boulevard created!');
    }
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seedAddressBoulevard();
