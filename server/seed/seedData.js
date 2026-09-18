const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: __dirname + '/../.env' });

const User = require('../models/User');
const Provider = require('../models/Provider');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nearby';
    await mongoose.connect(mongoUri);
    console.log(`Connected to MongoDB at ${mongoUri}`);

    // Cleanly drop database collections and any stale indexes
    try {
      await mongoose.connection.db.dropDatabase();
      console.log('Cleanly dropped database collections and indexes...');
    } catch (e) {
      await User.deleteMany({});
      await Provider.deleteMany({});
      await Service.deleteMany({});
      await Booking.deleteMany({});
      await Review.deleteMany({});
    }

    // 1. Create Default Users (Customer, Provider, Admin)
    const defaultPassword = 'password123';

    const testUser = await User.create({
      name: 'Harish Kumar',
      email: 'user@nearby.com',
      password: defaultPassword,
      role: 'user',
      phone: '+91 98450 12345',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    });

    const secondUser = await User.create({
      name: 'Pooja Hegde',
      email: 'pooja@nearby.com',
      password: defaultPassword,
      role: 'user',
      phone: '+91 97412 67890',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    });

    const adminUser = await User.create({
      name: 'Nearby Admin',
      email: 'admin@nearby.com',
      password: defaultPassword,
      role: 'admin',
      phone: '+91 80 4000 8888',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    });

    // 2. Providers list across Bengaluru
    const providerUsersData = [
      {
        name: 'Ramesh Sharma',
        email: 'provider@nearby.com', // main test provider
        businessName: 'SparkleClean Home Services',
        category: 'Cleaning',
        area: 'Koramangala',
        fakeX: 56,
        fakeY: 62,
        priceRange: '₹499 - ₹1,899',
        rating: 4.8,
        reviewsCount: 42,
        experienceYears: 6,
        phone: '+91 98860 11223',
        image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=400&q=80',
        description: 'Bengaluru’s premier deep home cleaning, sofa sanitation, and kitchen sanitization team based in Koramangala 4th Block.',
        services: [
          { name: 'Full 2BHK Deep Home Cleaning', price: 1799, duration: '3.5 hrs', description: 'Intensive scrubbing of kitchen tiles, bathrooms, floors, and balcony washing.' },
          { name: 'Bathroom Intensive Scrubbing', price: 549, duration: '1 hr', description: 'Removal of hard water stains, lime scale, and tile buffing.' },
          { name: 'Sofa & Upholstery Deep Vacuum & Wash', price: 799, duration: '1.5 hrs', description: 'Dry and wet vacuum shampooing for 5-seater sofa set.' },
        ],
      },
      {
        name: 'Suresh Gowda',
        email: 'suresh.electric@nearby.com',
        businessName: 'Gowda Electricals & Automation',
        category: 'Electrician',
        area: 'Indiranagar',
        fakeX: 64,
        fakeY: 46,
        priceRange: '₹249 - ₹1,299',
        rating: 4.9,
        reviewsCount: 58,
        experienceYears: 9,
        phone: '+91 94480 33445',
        image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=400&q=80',
        description: 'Certified master electrician serving 100ft Road and Defense Colony. Short circuit diagnostics, inverter setup, and smart lights.',
        services: [
          { name: 'Ceiling Fan Installation / Replacement', price: 299, duration: '45 mins', description: 'Assembly and secure hook mounting with balancing.' },
          { name: 'MCB Tripping Diagnostics & Repair', price: 449, duration: '1 hr', description: 'Comprehensive load checking and faulty wire isolation.' },
          { name: 'Inverter & Battery Wiring Setup', price: 899, duration: '2 hrs', description: 'Full home inverter backup bypass connection.' },
        ],
      },
      {
        name: 'Mohammed Rafiq',
        email: 'rafiq.plumb@nearby.com',
        businessName: 'Apex Plumbing Works',
        category: 'Plumber',
        area: 'HSR Layout',
        fakeX: 63,
        fakeY: 71,
        priceRange: '₹199 - ₹899',
        rating: 4.7,
        reviewsCount: 31,
        experienceYears: 7,
        phone: '+91 98441 55667',
        image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=80',
        description: 'Fast response plumbing services in HSR Sector 1 to 7. Blockage clearance, tap leakage, sanitary installations.',
        services: [
          { name: 'Kitchen Sink / Bathroom Drain Unblocking', price: 399, duration: '45 mins', description: 'Mechanical drain auger clearing of tough clogs.' },
          { name: 'Mixer Tap & Shower Jet Replacement', price: 299, duration: '30 mins', description: 'Leak-proof cartridge replacement and silicone sealing.' },
          { name: 'Overhead Water Tank Cleaning', price: 799, duration: '2 hrs', description: 'High-pressure jet wash and UV disinfection of 1000L tank.' },
        ],
      },
      {
        name: 'Ananya Rao',
        email: 'ananya.salon@nearby.com',
        businessName: 'Glow & Grace Home Salon',
        category: 'Salon',
        area: 'Koramangala',
        fakeX: 53,
        fakeY: 59,
        priceRange: '₹399 - ₹2,499',
        rating: 4.9,
        reviewsCount: 76,
        experienceYears: 8,
        phone: '+91 97311 88990',
        image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=400&q=80',
        description: 'Premium doorstep salon and spa for women. Organic facials, Rica waxing, keratin hair treatments.',
        services: [
          { name: 'Hydra Glow Herbal Facial', price: 899, duration: '1 hr', description: 'Cleansing, steam, gentle extraction, and aloe vera cooling pack.' },
          { name: 'Full Arms + Full Legs Rica Waxing', price: 699, duration: '45 mins', description: 'Gentle Italian Rica wax suitable for sensitive skin.' },
          { name: 'Relaxing Aromatherapy Head & Shoulder Massage', price: 499, duration: '30 mins', description: 'Warm herbal oils for deep stress relief.' },
        ],
      },
      {
        name: 'Prof. Arvind Nambiar',
        email: 'arvind.tutor@nearby.com',
        businessName: 'Nambiar STEM & Coding Academy',
        category: 'Tutoring',
        area: 'Whitefield',
        fakeX: 86,
        fakeY: 50,
        priceRange: '₹600 - ₹1,500/hr',
        rating: 4.9,
        reviewsCount: 29,
        experienceYears: 12,
        phone: '+91 96111 22334',
        image: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=400&q=80',
        description: 'Ex-IITian providing 1-on-1 home and hybrid tutoring in Mathematics, Physics, and Python Programming for grades 8-12.',
        services: [
          { name: '1-on-1 CBSE/ICSE High School Mathematics', price: 650, duration: '1.5 hrs', description: 'Concept clarity, calculus, trigonometry, and past board papers.' },
          { name: 'Python & Data Structures for Beginners', price: 800, duration: '1.5 hrs', description: 'Interactive coding sessions with real-world mini-projects.' },
        ],
      },
      {
        name: 'Venkatesh Babu',
        email: 'venkat.appliance@nearby.com',
        businessName: 'Whitefield Tech Appliance Care',
        category: 'Appliance Repair',
        area: 'Whitefield',
        fakeX: 83,
        fakeY: 54,
        priceRange: '₹349 - ₹1,499',
        rating: 4.6,
        reviewsCount: 38,
        experienceYears: 5,
        phone: '+91 98800 44556',
        image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=400&q=80',
        description: 'Authorized service for Washing Machines, Refrigerators, and Microwave Ovens. Genuine spare parts guaranteed.',
        services: [
          { name: 'Automatic Washing Machine Diagnosis', price: 349, duration: '45 mins', description: 'Drum motor, water inlet valve, and PCB inspection.' },
          { name: 'Double-Door Fridge Gas Charging & Thermostat', price: 999, duration: '1.5 hrs', description: 'Refrigerant leak detection and fresh gas refill.' },
        ],
      },
      {
        name: 'Anthony D’Souza',
        email: 'anthony.carpenter@nearby.com',
        businessName: 'Craftsman Woodworks & Furniture',
        category: 'Carpentry',
        area: 'Indiranagar',
        fakeX: 66,
        fakeY: 43,
        priceRange: '₹350 - ₹2,000',
        rating: 4.8,
        reviewsCount: 24,
        experienceYears: 14,
        phone: '+91 99000 77889',
        image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=400&q=80',
        description: 'Artisanal wood repairs, door alignments, modular kitchen hinge adjustments, and custom timber furniture.',
        services: [
          { name: 'Door Lock Installation & Alignment', price: 399, duration: '1 hr', description: 'Godrej/Yale cylinder lock fitting and strike plate tuning.' },
          { name: 'Modular Kitchen Hydraulic Hinge Repair', price: 499, duration: '1 hr', description: 'Soft-close hinge replacements and cabinet re-hanging.' },
        ],
      },
      {
        name: 'Pradeep Kumar',
        email: 'pradeep.paint@nearby.com',
        businessName: 'Colours of Bengaluru Painting',
        category: 'Painting',
        area: 'Jayanagar',
        fakeX: 42,
        fakeY: 65,
        priceRange: '₹1,499 - ₹7,999',
        rating: 4.7,
        reviewsCount: 19,
        experienceYears: 8,
        phone: '+91 94800 22119',
        image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=400&q=80',
        description: 'Interior and exterior house painting, waterproof damping treatment, and modern texture walls in South Bangalore.',
        services: [
          { name: 'Single Accent Room Painting (Asian Royale)', price: 1899, duration: '4 hrs', description: 'Wall putty leveling, primer coat, and 2 coats luxury emulsion.' },
          { name: 'Balcony & Terrace Waterproofing Patch', price: 1499, duration: '3 hrs', description: 'Dr. Fixit polymer coating to stop dampness and mold.' },
        ],
      },
      {
        name: 'Manjunath Reddy',
        email: 'manju.electric@nearby.com',
        businessName: 'Reddy Express Electric',
        category: 'Electrician',
        area: 'Electronic City',
        fakeX: 74,
        fakeY: 86,
        priceRange: '₹249 - ₹999',
        rating: 4.8,
        reviewsCount: 45,
        experienceYears: 7,
        phone: '+91 98455 66778',
        image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80',
        description: 'Fast-response electrician for Phase 1 & 2 Electronic City. Tech-park residential apartments and villas.',
        services: [
          { name: 'Switchboard Overhaul & Smart Plug Setup', price: 349, duration: '45 mins', description: 'Modular socket replacement and Wi-Fi smart switch installation.' },
          { name: 'Geyser Heating Coil Replacement', price: 499, duration: '1 hr', description: 'Thermostat testing and scale removal from geyser tank.' },
        ],
      },
      {
        name: 'Geetha Sundaram',
        email: 'geetha.clean@nearby.com',
        businessName: 'Heritage Clean & Shine',
        category: 'Cleaning',
        area: 'Malleshwaram',
        fakeX: 30,
        fakeY: 34,
        priceRange: '₹399 - ₹1,599',
        rating: 4.9,
        reviewsCount: 52,
        experienceYears: 10,
        phone: '+91 99450 11882',
        image: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=400&q=80',
        description: 'Eco-friendly cleaning with non-toxic solutions. Specializing in heritage homes and modern flats in Malleshwaram & Rajajinagar.',
        services: [
          { name: 'Traditional & Chimney Kitchen Degreasing', price: 799, duration: '2 hrs', description: 'Exhaust fan degreasing, backsplash oil removal, and rack cleaning.' },
          { name: 'Window Mesh & Sliding Track Scrubbing', price: 499, duration: '1.5 hrs', description: 'Deep vacuuming of aluminum channels and mesh wash.' },
        ],
      },
      {
        name: 'Karthik Balakrishnan',
        email: 'karthik.plumb@nearby.com',
        businessName: 'CBD Plumbing & Sanitization',
        category: 'Plumber',
        area: 'MG Road',
        fakeX: 49,
        fakeY: 44,
        priceRange: '₹299 - ₹1,199',
        rating: 4.6,
        reviewsCount: 33,
        experienceYears: 6,
        phone: '+91 96860 33441',
        image: 'https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&w=400&q=80',
        description: 'Prompt plumbing services for Central Bengaluru (MG Road, Brigade Road, Richmond Town, Shanthi Nagar).',
        services: [
          { name: 'Bathroom Commode & Flush Valve Repair', price: 449, duration: '1 hr', description: 'Concealed flush tank repair and dual-flush syphon replacement.' },
          { name: 'RO Water Purifier Filter Service', price: 599, duration: '1 hr', description: 'Sediment, carbon filter change and TDS calibration.' },
        ],
      },
      {
        name: 'Zoya Khan',
        email: 'zoya.salon@nearby.com',
        businessName: 'Zoya Glamour At-Home Studio',
        category: 'Salon',
        area: 'Indiranagar',
        fakeX: 62,
        fakeY: 48,
        priceRange: '₹499 - ₹2,999',
        rating: 4.9,
        reviewsCount: 64,
        experienceYears: 9,
        phone: '+91 97400 99887',
        image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=400&q=80',
        description: 'Luxury grooming, bridal makeup trial, manicure, pedicure, and styling in the comfort of your home.',
        services: [
          { name: 'Deluxe Ice-Cream Pedicure & Manicure', price: 899, duration: '1.5 hrs', description: 'Cuticle trimming, gentle scrub, paraffin wax dip, and polish.' },
          { name: 'Korean Glass Skin Radiance Facial', price: 1299, duration: '1.5 hrs', description: 'Double cleanse, hyaluronic acid booster, and peel-off mask.' },
        ],
      },
    ];

    let createdProviders = [];

    for (const pData of providerUsersData) {
      const user = await User.create({
        name: pData.name,
        email: pData.email,
        password: defaultPassword,
        role: 'provider',
        phone: pData.phone,
        avatar: pData.image,
      });

      const provider = await Provider.create({
        userId: user._id,
        businessName: pData.businessName,
        category: pData.category,
        description: pData.description,
        priceRange: pData.priceRange,
        area: pData.area,
        fakeX: pData.fakeX,
        fakeY: pData.fakeY,
        rating: pData.rating,
        reviewsCount: pData.reviewsCount,
        experienceYears: pData.experienceYears,
        phone: pData.phone,
        image: pData.image,
        isApproved: true,
      });

      for (const s of pData.services) {
        await Service.create({
          providerId: provider._id,
          name: s.name,
          price: s.price,
          duration: s.duration,
          description: s.description,
          category: pData.category,
        });
      }

      createdProviders.push(provider);
    }

    console.log(`Created ${createdProviders.length} providers with services.`);

    // 3. Create sample Reviews for test provider
    const mainProvider = createdProviders[0]; // SparkleClean Home Services
    await Review.create([
      {
        userId: testUser._id,
        providerId: mainProvider._id,
        rating: 5,
        comment: 'Ramesh and his team arrived right on time in Koramangala! They completely transformed my 2BHK. Highly recommended!',
      },
      {
        userId: secondUser._id,
        providerId: mainProvider._id,
        rating: 5,
        comment: 'Super thorough cleaning, especially the kitchen chimney and bathrooms. Will definitely book again.',
      },
    ]);

    // 4. Create sample Bookings
    const mainServices = await Service.find({ providerId: mainProvider._id });
    if (mainServices.length > 0) {
      await Booking.create([
        {
          userId: testUser._id,
          providerId: mainProvider._id,
          serviceId: mainServices[0]._id,
          date: '2026-09-22',
          timeSlot: '10:00 AM - 11:30 AM',
          status: 'confirmed',
          totalPrice: mainServices[0].price,
          customerNotes: 'Please ring flat 304, call if gate security stops you.',
          customerAddress: '#304, Green Glen Layout, Koramangala 4th Block, Bengaluru',
          customerPhone: '+91 98450 12345',
        },
        {
          userId: secondUser._id,
          providerId: mainProvider._id,
          serviceId: mainServices[1]._id,
          date: '2026-09-25',
          timeSlot: '02:00 PM - 03:30 PM',
          status: 'pending',
          totalPrice: mainServices[1].price,
          customerNotes: 'Extra attention to master bathroom stains please.',
          customerAddress: 'Villa 12, 1st Cross, Indiranagar, Bengaluru',
          customerPhone: '+91 97412 67890',
        },
      ]);
      console.log('Sample bookings and reviews created!');
    }

    console.log('\n=============================================');
    console.log(' SEED COMPLETED SUCCESSFULLY!');
    console.log(' Local MongoDB database "nearby" populated.');
    console.log(' Demo Accounts:');
    console.log('  Customer: user@nearby.com / password123');
    console.log('  Provider: provider@nearby.com / password123');
    console.log('  Admin:    admin@nearby.com / password123');
    console.log('=============================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
