import '@/lib/loadEnv';
import mongoose from 'mongoose';
import Hotel from '../models/Hotel';
import dbConnect from '../middleware/dbConnect';

async function seedBurjAlArab() {
  await dbConnect();

  const burjAlArab = {
    name: "Burj Al Arab",
    slug: "burj-al-arab",
    category: "ultra-luxury",
    stars: 7,
    rating: 5.0,
    reviewCount: 1250,
    shortDescription: "The world's most iconic sail-shaped architectural masterpiece, rising 321m above the Arabian Gulf.",
    description: `The Burj Al Arab is the world's most iconic hotel and one of the most recognizable structures on earth. Rising 321 metres above the Arabian Gulf on its own man-made island, connected to the mainland by a private curving bridge, this sail-shaped architectural masterpiece has redefined the meaning of luxury hospitality since its opening in 1999.

Often referred to as the world's only 7-star hotel — a title the hotel itself never officially claims but the world enthusiastically bestows — the Burj Al Arab offers an experience so extraordinary that the building itself is a destination.`,
    coverImage: "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&q=80&w=1600", // Generic Dubai Burj image
    gallery: [
      { url: "", alt: "Burj Al Arab Exterior", isVisible: true, sortOrder: 0 },
      { url: "", alt: "Luxury Suite Living Room", isVisible: true, sortOrder: 1 },
      { url: "", alt: "Al Muntaha Restaurant View", isVisible: true, sortOrder: 2 },
      { url: "", alt: "Talise Spa Interior", isVisible: true, sortOrder: 3 },
      { url: "", alt: "Private Beach Club", isVisible: true, sortOrder: 4 },
    ],
    location: {
      address: "Jumeirah Beach Road, Umm Suqeim 3, Dubai",
      area: "Jumeirah Beach",
      city: "Dubai",
      country: "UAE",
      coordinates: [55.1853, 25.1412]
    },
    distanceFromAirport: 24,
    transferPrice: 250,
    checkInTime: "15:00",
    checkOutTime: "12:00",
    amenities: [
      "Private Beach", "Helicopter Pad", "Temperature-controlled pools", "Talise Spa", 
      "Fitness Centre", "Water Sports", "Luxury Boutiques", "Rolls-Royce Silver Seraph Fleet", 
      "Private Cinema", "Meeting Rooms"
    ],
    tags: ["Iconic", "7-Star", "Sail-Shaped", "Ultra-Luxury", "Island"],
    highlights: [
      { icon: "🏛️", text: "Rising 321m above the Arabian Gulf on a private island", isVisible: true },
      { icon: "🤵", text: "24/7 Personal butler service for every duplex suite", isVisible: true },
      { icon: "🚁", text: "World-famous rooftop helipad for arrivals and tennis", isVisible: true },
      { icon: "🍽️", text: "9 signature restaurants including Michelin-starred Al Muntaha", isVisible: true },
      { icon: "✨", text: "Often recognized as the world's only 7-star hotel", isVisible: true },
    ],
    sections: [
      {
        title: "The Pinnacle of Accommodation",
        content: `Each of the 202 suites is a duplex masterpiece. From the 170 sqm Deluxe Suite to the massive 780 sqm Royal Suite, every space features floor-to-ceiling windows with Gulf views, gold-plated iPads for room control, Bvlgari toiletries, and a 15-option pillow menu. The Royal Suite even features a rotating king-sized bed.`,
        image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1200" // Placeholder
      },
      {
        title: "Signature Gastronomy",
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
                <td class="py-3 px-2 font-bold">Al Muntaha</td>
                <td class="py-3 px-2">Modern European</td>
                <td class="py-3 px-2">Michelin-starred, 200m levels high</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Al Mahara</td>
                <td class="py-3 px-2">Seafood</td>
                <td class="py-3 px-2">Underwater aquarium dining</td>
              </tr>
              <tr class="border-b border-gold/10">
                <td class="py-3 px-2 font-bold">Skyview Bar</td>
                <td class="py-3 px-2">Cocktails</td>
                <td class="py-3 px-2">Best views in Dubai, 27th floor</td>
              </tr>
            </tbody>
          </table>
        </div>`,
        image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=1200" // Placeholder
      },
      {
        title: "Signature Experiences",
        content: `Indulge in the legendary Burj Al Arab Afternoon Tea with gold-dusted scones, or land directly on the rooftop helipad. For ultimate relaxation, the 24-karat gold facial at Talise Spa offers an unmatched level of pampering.`,
        image: "https://images.unsplash.com/photo-1544161515-4ae6ce6db874?auto=format&fit=crop&q=80&w=1200" // Placeholder
      }
    ],
    policies: [
      { title: "Arrival", content: "Check-in at 3:00 PM. Helicopter arrival and Rolls-Royce transfers available on request.", isVisible: true },
      { title: "Children", content: "Families are welcome with specialized kids' amenities and play areas.", isVisible: true },
      { title: "Dress Code", content: "Smart casual is required in public areas and restaurants.", isVisible: true },
    ],
    faq: [
      { question: "Is it really a 7-star hotel?", answer: "While the official rating is 5-star Deluxe, the level of service and luxury is so high that the international press dubbed it the world's only 7-star hotel.", isVisible: true },
      { question: "Can I enter the hotel for a visit?", answer: "Access is restricted to hotel guests and those with restaurant or spa reservations to ensure privacy.", isVisible: true },
    ],
    contacts: [
      { label: "Bookings", type: "phone", value: "+971 4 301 7777", isVisible: true },
      { label: "Official WhatsApp", type: "whatsapp", value: "+97143017777", isVisible: true },
      { label: "Email", type: "email", value: "BAAinfo@jumeirah.com", isVisible: true },
      { label: "Website", type: "link", value: "https://www.jumeirah.com/en/stay/dubai/burj-al-arab-jumeirah", isVisible: true },
    ],
    seo: {
      title: "Burj Al Arab | World's Most Luxurious Hotel | Dubai",
      description: "Book your stay at the iconic Burj Al Arab, the sail-shaped architectural masterpiece of Dubai offering 7-star luxury and unparalleled service.",
      ogImage: "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&q=80&w=1600"
    },
    isActive: true,
    isFeatured: true
  };

  try {
    const existing = await Hotel.findOne({ slug: burjAlArab.slug });
    if (existing) {
      Object.assign(existing, burjAlArab);
      await existing.save();
      console.log('✅ Burj Al Arab updated!');
    } else {
      await Hotel.create(burjAlArab);
      console.log('✅ Burj Al Arab created!');
    }
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seedBurjAlArab();
