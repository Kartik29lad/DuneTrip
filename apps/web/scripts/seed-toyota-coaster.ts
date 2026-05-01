import '@/lib/loadEnv';
import mongoose from 'mongoose';
import RideType from '../models/RideType';
import Vehicle from '../models/Vehicle';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined in apps/web/.env.local');
  process.exit(1);
}

async function seedCoaster() {
  try {
    await mongoose.connect(MONGODB_URI!);
    console.log('✅ Connected to MongoDB');

    // 1. Ensure the Group Minibus ride type exists
    let groupMinibus = await RideType.findOne({ slug: 'group-minibus' });
    if (!groupMinibus) {
      groupMinibus = await RideType.create({
        name: 'Group Minibus',
        slug: 'group-minibus',
        description: 'Professional group transportation for up to 14 passengers with ample luggage space.',
        passengerCapacity: 14,
        luggageCapacity: 14,
        isActive: true,
        pricingRule: {
          basePrice: 200,
          pricePerKm: 5,
          minimumPrice: 250,
          airportSurcharge: 40,
          currency: 'AED'
        }
      });
      console.log('✨ Created Group Minibus RideType');
    }

    // 2. Create the Toyota Coaster Vehicle
    const coasterData = {
      make: 'Toyota',
      model: 'Coaster',
      year: 2024,
      color: 'Polar White',
      plateNumber: 'DXB 55024',
      vin: 'TR77889900XCOASTER',
      rideTypeId: groupMinibus._id,
      passengerCapacity: 14,
      luggageCapacity: 14,
      isActive: true,
      maintenanceStatus: 'ready',
      images: [
        'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2000&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=2000&auto=format&fit=crop'
      ],
      specifications: {
        'Generation': 'B80 Series (current)',
        'Body Style': 'Medium-duty minibus',
        'Engine': '4.0L V6 petrol',
        'Horsepower': '218 hp',
        'Torque': '317 Nm',
        'Transmission': '6-speed automatic',
        'Fuel Tank': '100 litres',
        'Top Speed': '140 km/h'
      },
      interiorFeatures: [
        '14 passengers + driver',
        'Premium cloth with leather headrests',
        '2+1 configuration',
        'Seat Reclining',
        'Overhead Luggage Racks',
        'Non-slip rubber flooring'
      ],
      technology: [
        'Front Infotainment Screen',
        'Passenger Entertainment Screen',
        'Bluetooth Audio',
        'PA / Microphone System',
        'USB Charging',
        'WiFi Hotspot',
        'Reverse Camera'
      ],
      safetyFeatures: [
        'ABS',
        'EBD',
        'Vehicle Stability Control',
        'Hill Start Assist',
        '3-point Seat Belts',
        'Emergency Exit',
        'First Aid Kit',
        'Fire Extinguisher'
      ],
      amenities: [
        'Free WiFi (14 devices)',
        'Bottled Water',
        'USB Charging',
        'Air Conditioning',
        'Hand Sanitiser Dispenser'
      ],
      bestFor: [
        'Corporate group airport transfers',
        'Wedding party group transfers',
        'Hotel group pickups',
        'Tour groups',
        'Sports teams'
      ],
      notes: 'The gold standard of group transportation in the Middle East. Trusted for over 40 years.'
    };

    await Vehicle.findOneAndUpdate(
      { plateNumber: coasterData.plateNumber },
      coasterData,
      { upsert: true, new: true }
    );

    console.log('✨ Toyota Coaster 2024 seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedCoaster();
