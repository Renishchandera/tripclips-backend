const mongoose = require('mongoose');
const Place = require('./src/models/Place'); // Adjust path as needed
const VibeRating = require('./src/models/VibeRating'); // Adjust path as needed
require('dotenv').config();

// Sample places data
const samplePlaces = [
  {
    name: "Eiffel Tower",
    type: "landmark",
    categories: ["historical", "cultural", "architecture"],
    coordinates: {
      latitude: 48.8584,
      longitude: 2.2945,
      plusCode: "8FW4+QJ Paris, France",
      accuracy: "rooftop"
    },
    address: {
      formatted: "Champ de Mars, 5 Avenue Anatole France, 75007 Paris, France",
      components: [
        { type: "street_number", name: "5", shortName: "5" },
        { type: "route", name: "Avenue Anatole France", shortName: "Avenue Anatole France" },
        { type: "locality", name: "Paris", shortName: "Paris" },
        { type: "postal_code", name: "75007", shortName: "75007" },
        { type: "country", name: "France", shortName: "FR" }
      ]
    },
    description: "The Eiffel Tower is a wrought-iron lattice tower on the Champ de Mars in Paris, France. It is named after the engineer Gustave Eiffel, whose company designed and built the tower.",
    shortDescription: "Iconic iron tower offering city views",
    history: "Constructed from 1887 to 1889 as the centerpiece of the 1889 World's Fair, it was initially criticized by some of France's leading artists and intellectuals for its design.",
    significance: "One of the most recognizable structures in the world and a global cultural icon of France.",
    facts: [
      "Height: 330 meters (1,083 ft)",
      "Weight: Approximately 10,100 tonnes",
      "Construction period: 2 years, 2 months, 5 days",
      "Visitors: Nearly 7 million annually"
    ],
    mainImage: "https://images.unsplash.com/photo-1543349689-9a4d426bee8e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
    images: [
      {
        url: "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Eiffel Tower at night",
        credit: "Unsplash"
      },
      {
        url: "https://images.unsplash.com/photo-1431274172761-fca41d930114?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "View from below",
        credit: "Unsplash"
      }
    ],
    openingHours: [
      { day: "monday", open: "09:30", close: "23:45", type: "standard" },
      { day: "tuesday", open: "09:30", close: "23:45", type: "standard" },
      { day: "wednesday", open: "09:30", close: "23:45", type: "standard" },
      { day: "thursday", open: "09:30", close: "23:45", type: "standard" },
      { day: "friday", open: "09:30", close: "23:45", type: "standard" },
      { day: "saturday", open: "09:30", close: "23:45", type: "standard" },
      { day: "sunday", open: "09:30", close: "23:45", type: "standard" }
    ],
    bestTimesToVisit: [
      {
        period: "April-June",
        description: "Pleasant weather and fewer crowds",
        crowdLevel: "moderate",
        weather: "Mild and sunny"
      },
      {
        period: "September-October",
        description: "Beautiful autumn colors",
        crowdLevel: "moderate",
        weather: "Cool and comfortable"
      }
    ],
    pricing: {
      level: "moderate",
      currency: "EUR",
      approximateCost: {
        adult: 25.50,
        child: 12.80,
        student: 12.80
      },
      description: "Prices vary by access level (stairs vs elevator)"
    },
    duration: {
      suggested: "2-3 hours",
      min: 1,
      max: 4
    },
    capacity: 5000,
    contact: {
      phone: {
        international: "+33 892 70 12 39",
        local: "0892 70 12 39"
      },
      website: "https://www.toureiffel.paris/",
      socialMedia: {
        facebook: "https://www.facebook.com/toureiffelofficielle/",
        instagram: "https://www.instagram.com/toureiffelofficielle/"
      }
    },
    bookingOptions: [
      {
        provider: "official_site",
        name: "Official Eiffel Tower Tickets",
        url: "https://www.toureiffel.paris/en/rates-opening-times",
        price: {
          amount: 25.50,
          currency: "EUR"
        },
        instantConfirmation: true,
        cancellationPolicy: "strict"
      }
    ],
    reservationRequired: true,
    amenities: [
      { category: "facilities", name: "Elevators", available: true },
      { category: "dining", name: "Restaurant", available: true },
      { category: "facilities", name: "Gift Shop", available: true },
      { category: "accessibility", name: "Wheelchair Access", available: true }
    ],
    accessibility: {
      wheelchair: true,
      visuallyImpaired: true,
      hearingImpaired: true,
      details: "Elevator access to all levels, braille guides available"
    },
    vibeRatings: {
      romantic: { total: 485, count: 5, average: 97 },
      cultural: { total: 460, count: 5, average: 92 },
      instaFamous: { total: 490, count: 5, average: 98 },
      mindBlowing: { total: 470, count: 5, average: 94 },
      serene: { total: 300, count: 5, average: 60 }
    },
    popularityScore: 950,
    trendingScore: 120,
    featured: true,
    tags: ["paris", "landmark", "architecture", "views", "romantic"],
    source: "official",
    verified: true,
    status: "active",
    seasonality: "year_round"
  },
  {
    name: "Central Park",
    type: "park",
    categories: ["natural", "recreation", "cultural"],
    coordinates: {
      latitude: 40.7829,
      longitude: -73.9654,
      plusCode: "862G+XW New York, NY, USA",
      accuracy: "geometric_center"
    },
    address: {
      formatted: "Central Park, New York, NY 10024, USA",
      components: [
        { type: "locality", name: "New York", shortName: "NYC" },
        { type: "administrative_area_level_1", name: "New York", shortName: "NY" },
        { type: "postal_code", name: "10024", shortName: "10024" },
        { type: "country", name: "United States", shortName: "US" }
      ]
    },
    description: "Central Park is an urban park in New York City located between the Upper West and Upper East Sides of Manhattan. It is the fifth-largest park in the city by area, covering 843 acres.",
    shortDescription: "Iconic urban park in Manhattan",
    history: "The park was established in 1857 on 778 acres of land acquired by the city. In 1858, Frederick Law Olmsted and Calvert Vaux won a design competition to improve and expand the park.",
    significance: "A National Historic Landmark that receives approximately 42 million visitors annually.",
    facts: [
      "Size: 843 acres (341 ha)",
      "Annual visitors: 42 million",
      "Length: 2.5 miles (4.0 km)",
      "Width: 0.5 miles (0.8 km)"
    ],
    mainImage: "https://images.unsplash.com/photo-1568515387631-8b650bbcdb90?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    images: [
      {
        url: "https://images.unsplash.com/photo-1506003094589-53954a26283f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Central Park Lake",
        credit: "Unsplash"
      }
    ],
    openingHours: [
      { day: "monday", open: "06:00", close: "01:00", type: "standard" },
      { day: "tuesday", open: "06:00", close: "01:00", type: "standard" },
      { day: "wednesday", open: "06:00", close: "01:00", type: "standard" },
      { day: "thursday", open: "06:00", close: "01:00", type: "standard" },
      { day: "friday", open: "06:00", close: "01:00", type: "standard" },
      { day: "saturday", open: "06:00", close: "01:00", type: "standard" },
      { day: "sunday", open: "06:00", close: "01:00", type: "standard" }
    ],
    bestTimesToVisit: [
      {
        period: "Spring",
        description: "Beautiful cherry blossoms and mild weather",
        crowdLevel: "high",
        weather: "Mild and pleasant"
      },
      {
        period: "Autumn",
        description: "Stunning fall foliage",
        crowdLevel: "moderate",
        weather: "Cool and crisp"
      }
    ],
    pricing: {
      level: "free",
      currency: "USD",
      description: "Free entry to the park"
    },
    duration: {
      suggested: "2-4 hours",
      min: 1,
      max: 8
    },
    contact: {
      website: "https://www.centralparknyc.org/",
      socialMedia: {
        facebook: "https://www.facebook.com/centralparknyc/",
        instagram: "https://www.instagram.com/centralparknyc/"
      }
    },
    amenities: [
      { category: "facilities", name: "Walking Trails", available: true },
      { category: "facilities", name: "Playgrounds", available: true },
      { category: "dining", name: "Food Courts", available: true },
      { category: "facilities", name: "Restrooms", available: true },
      { category: "sustainability", name: "Recycling Bins", available: true }
    ],
    accessibility: {
      wheelchair: true,
      visuallyImpaired: true,
      details: "Paved paths throughout most of the park"
    },
    vibeRatings: {
      serene: { total: 480, count: 5, average: 96 },
      familyFriendly: { total: 470, count: 5, average: 94 },
      romantic: { total: 450, count: 5, average: 90 },
      cultural: { total: 430, count: 5, average: 86 },
      adventurous: { total: 350, count: 5, average: 70 }
    },
    popularityScore: 920,
    trendingScore: 110,
    featured: true,
    tags: ["newyork", "park", "nature", "recreation", "family"],
    source: "official",
    verified: true,
    status: "active",
    seasonality: "year_round"
  },
  {
    name: "Louvre Museum",
    type: "museum",
    categories: ["cultural", "historical", "art"],
    coordinates: {
      latitude: 48.8606,
      longitude: 2.3376,
      plusCode: "862F+2J Paris, France",
      accuracy: "rooftop"
    },
    address: {
      formatted: "Rue de Rivoli, 75001 Paris, France",
      components: [
        { type: "route", name: "Rue de Rivoli", shortName: "Rue de Rivoli" },
        { type: "locality", name: "Paris", shortName: "Paris" },
        { type: "postal_code", name: "75001", shortName: "75001" },
        { type: "country", name: "France", shortName: "FR" }
      ]
    },
    description: "The Louvre is the world's largest art museum and a historic monument in Paris, France. A central landmark of the city, it is located on the Right Bank of the Seine.",
    shortDescription: "World's largest art museum",
    history: "The museum is housed in the Louvre Palace, originally built as a fortress in the late 12th to 13th century under Philip II.",
    significance: "Home to the Mona Lisa, Venus de Milo, and other masterpieces.",
    facts: [
      "Collection size: 380,000+ objects",
      "Exhibition space: 72,735 sq m",
      "Annual visitors: 9.6 million",
      "Founded: 1793"
    ],
    mainImage: "https://images.unsplash.com/photo-1594641667288-d92e36711913?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    images: [
      {
        url: "https://images.unsplash.com/photo-1629993324334-94f10e1b49c8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Louvre Pyramid",
        credit: "Unsplash"
      }
    ],
    openingHours: [
      { day: "monday", open: "09:00", close: "18:00", type: "standard" },
      { day: "wednesday", open: "09:00", close: "21:45", type: "standard" },
      { day: "thursday", open: "09:00", close: "18:00", type: "standard" },
      { day: "friday", open: "09:00", close: "21:45", type: "standard" },
      { day: "saturday", open: "09:00", close: "18:00", type: "standard" },
      { day: "sunday", open: "09:00", close: "18:00", type: "standard" },
      { day: "tuesday", open: "00:00", close: "00:00", type: "closed" }
    ],
    pricing: {
      level: "moderate",
      currency: "EUR",
      approximateCost: {
        adult: 17,
        child: 0,
        student: 0
      },
      description: "Free for visitors under 18 and EU residents under 26"
    },
    duration: {
      suggested: "4-6 hours",
      min: 2,
      max: 8
    },
    reservationRequired: true,
    contact: {
      website: "https://www.louvre.fr/",
      socialMedia: {
        facebook: "https://www.facebook.com/museedulouvre/",
        instagram: "https://www.instagram.com/museelouvre/"
      }
    },
    amenities: [
      { category: "facilities", name: "Audio Guides", available: true },
      { category: "dining", name: "Café", available: true },
      { category: "facilities", name: "Gift Shop", available: true },
      { category: "accessibility", name: "Wheelchair Access", available: true }
    ],
    vibeRatings: {
      cultural: { total: 490, count: 5, average: 98 },
      mindBlowing: { total: 480, count: 5, average: 96 },
      authentic: { total: 470, count: 5, average: 94 },
      instaFamous: { total: 460, count: 5, average: 92 },
      serene: { total: 400, count: 5, average: 80 }
    },
    popularityScore: 940,
    trendingScore: 115,
    featured: true,
    tags: ["paris", "museum", "art", "history", "culture"],
    source: "official",
    verified: true,
    status: "active",
    seasonality: "year_round"
  },
  {
    name: "Sagrada Familia",
    type: "church",
    categories: ["architecture", "cultural", "spiritual"],
    coordinates: {
      latitude: 41.4036,
      longitude: 2.1744,
      plusCode: "9C3V+6G Barcelona, Spain",
      accuracy: "rooftop"
    },
    address: {
      formatted: "C/ de Mallorca, 401, 08013 Barcelona, Spain",
      components: [
        { type: "street_number", name: "401", shortName: "401" },
        { type: "route", name: "Carrer de Mallorca", shortName: "C/ de Mallorca" },
        { type: "locality", name: "Barcelona", shortName: "Barcelona" },
        { type: "postal_code", name: "08013", shortName: "08013" },
        { type: "country", name: "Spain", shortName: "ES" }
      ]
    },
    description: "The Basílica de la Sagrada Família is a large unfinished minor basilica in Barcelona, Catalonia, Spain. Designed by architect Antoni Gaudí.",
    shortDescription: "Gaudí's unfinished masterpiece",
    history: "Construction started in 1882 and is expected to be completed in 2026, the centenary of Gaudí's death.",
    significance: "A UNESCO World Heritage Site and the most visited tourist attraction in Spain.",
    facts: [
      "Construction started: 1882",
      "Architect: Antoni Gaudí",
      "Expected completion: 2026",
      "Style: Modernisme"
    ],
    mainImage: "https://images.unsplash.com/photo-1583422409516-2899172c6f61?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    images: [
      {
        url: "https://images.unsplash.com/photo-1562887288-d1c76ac5bac3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Sagrada Familia interior",
        credit: "Unsplash"
      }
    ],
    openingHours: [
      { day: "monday", open: "09:00", close: "18:00", type: "standard" },
      { day: "tuesday", open: "09:00", close: "18:00", type: "standard" },
      { day: "wednesday", open: "09:00", close: "18:00", type: "standard" },
      { day: "thursday", open: "09:00", close: "18:00", type: "standard" },
      { day: "friday", open: "09:00", close: "18:00", type: "standard" },
      { day: "saturday", open: "09:00", close: "18:00", type: "standard" },
      { day: "sunday", open: "10:30", close: "18:00", type: "standard" }
    ],
    pricing: {
      level: "moderate",
      currency: "EUR",
      approximateCost: {
        adult: 26,
        child: 24,
        student: 24
      }
    },
    duration: {
      suggested: "2-3 hours",
      min: 1,
      max: 4
    },
    reservationRequired: true,
    contact: {
      website: "https://sagradafamilia.org/",
      socialMedia: {
        facebook: "https://www.facebook.com/BasilicadelaSagradaFamilia/",
        instagram: "https://www.instagram.com/basilicasagradafamilia/"
      }
    },
    vibeRatings: {
      mindBlowing: { total: 485, count: 5, average: 97 },
      cultural: { total: 475, count: 5, average: 95 },
      spiritual: { total: 465, count: 5, average: 93 },
      instaFamous: { total: 460, count: 5, average: 92 },
      authentic: { total: 455, count: 5, average: 91 }
    },
    popularityScore: 930,
    trendingScore: 105,
    featured: true,
    tags: ["barcelona", "architecture", "gaudi", "church", "unesco"],
    source: "official",
    verified: true,
    status: "active",
    seasonality: "year_round"
  }
];

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tripclips');
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Clear existing data
const clearDatabase = async () => {
  try {
    await Place.deleteMany({});
    await VibeRating.deleteMany({});
    console.log('Cleared existing places and vibe ratings');
  } catch (error) {
    console.error('Error clearing database:', error);
  }
};

// Seed the database
const seedDatabase = async () => {
  try {
    await connectDB();
    await clearDatabase();

    console.log('Starting to seed places...');
    
    const createdPlaces = await Place.insertMany(samplePlaces);
    console.log(`Successfully created ${createdPlaces.length} places`);

    // Create some sample vibe ratings
    console.log('Creating sample vibe ratings...');
    const sampleVibeRatings = [];
    
    createdPlaces.forEach((place, index) => {
      // Create 2-3 vibe ratings per place
      for (let i = 0; i < 3; i++) {
        sampleVibeRatings.push({
          user: new mongoose.Types.ObjectId(), // Mock user IDs
          place: place._id,
          ratings: {
            serene: Math.floor(Math.random() * 101),
            electrifying: Math.floor(Math.random() * 101),
            instaFamous: Math.floor(Math.random() * 101),
            authentic: Math.floor(Math.random() * 101),
            mindBlowing: Math.floor(Math.random() * 101),
            romantic: Math.floor(Math.random() * 101),
            adventurous: Math.floor(Math.random() * 101),
            cultural: Math.floor(Math.random() * 101),
            familyFriendly: Math.floor(Math.random() * 101),
            luxury: Math.floor(Math.random() * 101)
          },
          comment: `Sample comment for ${place.name} by user ${i + 1}`
        });
      }
    });

    await VibeRating.insertMany(sampleVibeRatings);
    console.log(`Successfully created ${sampleVibeRatings.length} vibe ratings`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();