const mongoose = require('mongoose');
const Place = require('./src/models/Place'); // Adjust path as needed
require('dotenv').config();

// Enhanced sample places data - keeping your original 3 and adding more
const enhancedSamplePlaces = [
  // Your original places (keeping them as-is)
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
      }
    ],
    pricing: {
      level: "moderate",
      currency: "EUR",
      approximateCost: {
        adult: 25.50,
        child: 12.80,
        student: 12.80
      }
    },
    duration: {
      suggested: "2-3 hours",
      min: 1,
      max: 4
    },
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
    reservationRequired: true,
    amenities: [
      { category: "facilities", name: "Elevators", available: true },
      { category: "dining", name: "Restaurant", available: true }
    ],
    accessibility: {
      wheelchair: true,
      visuallyImpaired: true,
      hearingImpaired: true
    },
    vibeRatings: {
      romantic: { total: 485, count: 5, average: 97 },
      cultural: { total: 460, count: 5, average: 92 },
      instaFamous: { total: 490, count: 5, average: 98 }
    },
    popularityScore: 950,
    featured: true,
    tags: ["paris", "landmark", "architecture"],
    source: "official",
    verified: true,
    status: "active"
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
    description: "Central Park is an urban park in New York City located between the Upper West and Upper East Sides of Manhattan.",
    shortDescription: "Iconic urban park in Manhattan",
    mainImage: "https://images.unsplash.com/photo-1568515387631-8b650bbcdb90?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    images: [
      {
        url: "https://images.unsplash.com/photo-1506003094589-53954a26283f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Central Park Lake",
        credit: "Unsplash"
      }
    ],
    openingHours: [
      { day: "monday", open: "06:00", close: "01:00", type: "standard" }
    ],
    pricing: {
      level: "free",
      currency: "USD"
    },
    duration: {
      suggested: "2-4 hours"
    },
    contact: {
      website: "https://www.centralparknyc.org/"
    },
    amenities: [
      { category: "facilities", name: "Walking Trails", available: true }
    ],
    vibeRatings: {
      serene: { total: 480, count: 5, average: 96 },
      familyFriendly: { total: 470, count: 5, average: 94 }
    },
    popularityScore: 920,
    featured: true,
    tags: ["newyork", "park", "nature"],
    source: "official",
    verified: true,
    status: "active"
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
    description: "The Louvre is the world's largest art museum and a historic monument in Paris, France.",
    shortDescription: "World's largest art museum",
    mainImage: "https://images.unsplash.com/photo-1594641667288-d92e36711913?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    openingHours: [
      { day: "monday", open: "09:00", close: "18:00", type: "standard" },
      { day: "tuesday", open: "00:00", close: "00:00", type: "closed" }
    ],
    pricing: {
      level: "moderate",
      currency: "EUR",
      approximateCost: {
        adult: 17
      }
    },
    reservationRequired: true,
    vibeRatings: {
      cultural: { total: 490, count: 5, average: 98 },
      mindBlowing: { total: 480, count: 5, average: 96 }
    },
    popularityScore: 940,
    featured: true,
    tags: ["paris", "museum", "art"],
    source: "official",
    verified: true,
    status: "active"
  },

  // NEW ADDITIONS - Real places from around the world
  {
    name: "Taj Mahal",
    type: "landmark",
    categories: ["historical", "cultural", "architecture", "spiritual"],
    coordinates: {
      latitude: 27.1751,
      longitude: 78.0421,
      plusCode: "7JJV+2C Agra, Uttar Pradesh, India",
      accuracy: "rooftop"
    },
    address: {
      formatted: "Dharmapuri, Forest Colony, Tajganj, Agra, Uttar Pradesh 282001, India",
      components: [
        { type: "neighborhood", name: "Tajganj", shortName: "Tajganj" },
        { type: "locality", name: "Agra", shortName: "Agra" },
        { type: "administrative_area_level_1", name: "Uttar Pradesh", shortName: "UP" },
        { type: "postal_code", name: "282001", shortName: "282001" },
        { type: "country", name: "India", shortName: "IN" }
      ]
    },
    description: "The Taj Mahal is an ivory-white marble mausoleum on the right bank of the river Yamuna in Agra, India. It was commissioned in 1632 by the Mughal emperor Shah Jahan to house the tomb of his favourite wife, Mumtaz Mahal.",
    shortDescription: "Iconic white marble mausoleum and symbol of love",
    history: "Construction of the mausoleum was completed in 1643, but work continued on other phases of the project for another 10 years. The Taj Mahal complex is believed to have been completed in its entirety in 1653 at a cost estimated at the time to be around ₹32 million, which in 2020 would be approximately ₹70 billion.",
    significance: "A UNESCO World Heritage Site since 1983 and considered one of the New7Wonders of the World. It attracts 7-8 million visitors annually.",
    facts: [
      "Construction period: 1632-1653 (21 years)",
      "Architectural style: Mughal architecture",
      "Height: 73 meters (240 ft)",
      "Material: White marble",
      "UNESCO World Heritage Site: 1983"
    ],
    mainImage: "https://images.unsplash.com/photo-1564507592333-c60657eea523?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    images: [
      {
        url: "https://images.unsplash.com/photo-1548013146-72479768bada?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Taj Mahal at sunrise",
        credit: "Unsplash"
      },
      {
        url: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Detailed marble work",
        credit: "Unsplash"
      }
    ],
    openingHours: [
      { day: "monday", open: "06:00", close: "19:00", type: "standard" },
      { day: "tuesday", open: "06:00", close: "19:00", type: "standard" },
      { day: "wednesday", open: "06:00", close: "19:00", type: "standard" },
      { day: "thursday", open: "06:00", close: "19:00", type: "standard" },
      { day: "friday", open: "06:00", close: "19:00", type: "standard" },
      { day: "saturday", open: "06:00", close: "19:00", type: "standard" },
      { day: "sunday", open: "06:00", close: "19:00", type: "standard" }
    ],
    bestTimesToVisit: [
      {
        period: "October-March",
        description: "Pleasant weather with cooler temperatures",
        crowdLevel: "high",
        weather: "Cool and dry"
      },
      {
        period: "Sunrise",
        description: "Beautiful lighting and fewer crowds",
        crowdLevel: "low",
        weather: "Cool morning"
      }
    ],
    pricing: {
      level: "moderate",
      currency: "INR",
      approximateCost: {
        adult: 1100,
        child: 540,
        foreigner: 1100
      },
      description: "Different pricing for Indian citizens and foreign tourists"
    },
    duration: {
      suggested: "3-4 hours",
      min: 2,
      max: 6
    },
    contact: {
      website: "https://www.tajmahal.gov.in/",
      socialMedia: {
        facebook: "https://www.facebook.com/TajMahalAgra/",
        instagram: "https://www.instagram.com/tajmahalagra/"
      }
    },
    bookingOptions: [
      {
        provider: "official_site",
        name: "Official Taj Mahal Tickets",
        url: "https://www.tajmahal.gov.in/ticketing.html",
        price: {
          amount: 1100,
          currency: "INR"
        },
        instantConfirmation: true
      }
    ],
    reservationRequired: false,
    amenities: [
      { category: "facilities", name: "Guided Tours", available: true },
      { category: "facilities", name: "Audio Guides", available: true },
      { category: "dining", name: "Food Court", available: true },
      { category: "facilities", name: "Drinking Water", available: true },
      { category: "parking", name: "Parking Lot", available: true }
    ],
    accessibility: {
      wheelchair: true,
      visuallyImpaired: true,
      details: "Wheelchair accessible pathways available"
    },
    vibeRatings: {
      romantic: { total: 495, count: 5, average: 99 },
      cultural: { total: 490, count: 5, average: 98 },
      mindBlowing: { total: 485, count: 5, average: 97 },
      serene: { total: 470, count: 5, average: 94 },
      instaFamous: { total: 480, count: 5, average: 96 }
    },
    popularityScore: 980,
    trendingScore: 130,
    featured: true,
    tags: ["india", "agra", "unesco", "architecture", "love", "marble"],
    source: "official",
    verified: true,
    status: "active",
    seasonality: "year_round"
  },
  {
    name: "Great Wall of China",
    type: "landmark",
    categories: ["historical", "cultural", "architecture", "adventure"],
    coordinates: {
      latitude: 40.4319,
      longitude: 116.5704,
      plusCode: "8Q5V+6W Beijing, China",
      accuracy: "geometric_center"
    },
    address: {
      formatted: "Huairou District, Beijing, China",
      components: [
        { type: "administrative_area_level_2", name: "Huairou District", shortName: "Huairou" },
        { type: "locality", name: "Beijing", shortName: "Beijing" },
        { type: "country", name: "China", shortName: "CN" }
      ]
    },
    description: "The Great Wall of China is a series of fortifications made of stone, brick, tamped earth, wood, and other materials, generally built along an east-to-west line across the historical northern borders of China to protect against invasions.",
    shortDescription: "Ancient fortification stretching thousands of miles",
    history: "The Great Wall was built by various states over centuries, with the most famous sections built by the Ming dynasty (1368–1644). The construction started as early as the 7th century BC.",
    significance: "The longest wall in the world and one of the most impressive ancient structures. A UNESCO World Heritage Site since 1987.",
    facts: [
      "Total length: 21,196 km (13,171 mi)",
      "Construction period: 7th century BC - 1878 AD",
      "Materials: Stone, brick, wood, earth",
      "UNESCO designation: 1987"
    ],
    mainImage: "https://images.unsplash.com/photo-1512529904534-d7051149c75e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    images: [
      {
        url: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Great Wall winding through mountains",
        credit: "Unsplash"
      },
      {
        url: "https://images.unsplash.com/photo-1483721310020-0330c8b4d1a1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Watchtower on the Great Wall",
        credit: "Unsplash"
      }
    ],
    openingHours: [
      { day: "monday", open: "07:30", close: "17:30", type: "standard" },
      { day: "tuesday", open: "07:30", close: "17:30", type: "standard" },
      { day: "wednesday", open: "07:30", close: "17:30", type: "standard" },
      { day: "thursday", open: "07:30", close: "17:30", type: "standard" },
      { day: "friday", open: "07:30", close: "17:30", type: "standard" },
      { day: "saturday", open: "07:30", close: "17:30", type: "standard" },
      { day: "sunday", open: "07:30", close: "17:30", type: "standard" }
    ],
    bestTimesToVisit: [
      {
        period: "April-May & September-October",
        description: "Mild weather with beautiful scenery",
        crowdLevel: "moderate",
        weather: "Pleasant temperatures"
      },
      {
        period: "June-August",
        description: "Lush green landscapes but crowded",
        crowdLevel: "very_high",
        weather: "Hot and humid"
      }
    ],
    pricing: {
      level: "moderate",
      currency: "CNY",
      approximateCost: {
        adult: 45,
        child: 25
      },
      description: "Prices vary by section of the wall"
    },
    duration: {
      suggested: "3-5 hours",
      min: 2,
      max: 8
    },
    contact: {
      website: "http://www.thegreatwall.com.cn/",
      socialMedia: {
        facebook: "https://www.facebook.com/GreatWallOfChina/",
        instagram: "https://www.instagram.com/greatwallchina/"
      }
    },
    amenities: [
      { category: "facilities", name: "Cable Car", available: true },
      { category: "facilities", name: "Hiking Trails", available: true },
      { category: "dining", name: "Restaurants", available: true },
      { category: "facilities", name: "Museum", available: true }
    ],
    accessibility: {
      wheelchair: false,
      details: "Some sections are wheelchair accessible, but most are steep and uneven"
    },
    vibeRatings: {
      adventurous: { total: 490, count: 5, average: 98 },
      cultural: { total: 485, count: 5, average: 97 },
      mindBlowing: { total: 495, count: 5, average: 99 },
      authentic: { total: 480, count: 5, average: 96 },
      instaFamous: { total: 475, count: 5, average: 95 }
    },
    popularityScore: 970,
    trendingScore: 125,
    featured: true,
    tags: ["china", "beijing", "unesco", "history", "hiking", "architecture"],
    source: "official",
    verified: true,
    status: "active",
    seasonality: "year_round"
  },
  {
    name: "Machu Picchu",
    type: "historical",
    categories: ["historical", "cultural", "adventure", "archaeological"],
    coordinates: {
      latitude: -13.1631,
      longitude: -72.5450,
      plusCode: "58V5+8W Machu Picchu, Peru",
      accuracy: "rooftop"
    },
    address: {
      formatted: "08680, Peru",
      components: [
        { type: "locality", name: "Machu Picchu", shortName: "Machu Picchu" },
        { type: "administrative_area_level_1", name: "Cusco", shortName: "Cusco" },
        { type: "country", name: "Peru", shortName: "PE" }
      ]
    },
    description: "Machu Picchu is a 15th-century Inca citadel located in the Eastern Cordillera of southern Peru on a 2,430-meter (7,970 ft) mountain ridge. It is the most familiar icon of Inca civilization.",
    shortDescription: "Ancient Inca citadel in the Andes mountains",
    history: "Built in the 15th century and abandoned a century later, it was unknown to the outside world until American historian Hiram Bingham brought it to international attention in 1911.",
    significance: "UNESCO World Heritage Site since 1983 and one of the New Seven Wonders of the World. It's considered a masterpiece of architecture and engineering.",
    facts: [
      "Elevation: 2,430 meters (7,970 ft)",
      "Built: 15th century",
      "Discovered (modern): 1911 by Hiram Bingham",
      "UNESCO designation: 1983"
    ],
    mainImage: "https://images.unsplash.com/photo-1587595431973-160d0d94add1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    images: [
      {
        url: "https://images.unsplash.com/photo-1526392060635-9d6019884377?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Machu Picchu at sunrise",
        credit: "Unsplash"
      },
      {
        url: "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Inca terraces and structures",
        credit: "Unsplash"
      }
    ],
    openingHours: [
      { day: "monday", open: "06:00", close: "17:30", type: "standard" },
      { day: "tuesday", open: "06:00", close: "17:30", type: "standard" },
      { day: "wednesday", open: "06:00", close: "17:30", type: "standard" },
      { day: "thursday", open: "06:00", close: "17:30", type: "standard" },
      { day: "friday", open: "06:00", close: "17:30", type: "standard" },
      { day: "saturday", open: "06:00", close: "17:30", type: "standard" },
      { day: "sunday", open: "06:00", close: "17:30", type: "standard" }
    ],
    bestTimesToVisit: [
      {
        period: "April-October",
        description: "Dry season with clear skies",
        crowdLevel: "high",
        weather: "Dry and sunny"
      },
      {
        period: "November-March",
        description: "Rainy season but fewer crowds",
        crowdLevel: "moderate",
        weather: "Wet and cloudy"
      }
    ],
    pricing: {
      level: "expensive",
      currency: "PEN",
      approximateCost: {
        adult: 152,
        student: 77
      },
      description: "Different circuits available at different prices"
    },
    duration: {
      suggested: "4-6 hours",
      min: 3,
      max: 8
    },
    contact: {
      website: "https://www.machupicchu.gob.pe/",
      socialMedia: {
        facebook: "https://www.facebook.com/MachuPicchuOficial/",
        instagram: "https://www.instagram.com/machupicchuoficial/"
      }
    },
    bookingOptions: [
      {
        provider: "official_site",
        name: "Official Machu Picchu Tickets",
        url: "https://www.machupicchu.gob.pe/",
        price: {
          amount: 152,
          currency: "PEN"
        },
        instantConfirmation: true
      }
    ],
    reservationRequired: true,
    amenities: [
      { category: "facilities", name: "Guided Tours", available: true },
      { category: "transportation", name: "Bus Service", available: true },
      { category: "facilities", name: "Information Center", available: true }
    ],
    accessibility: {
      wheelchair: false,
      details: "Very steep terrain with many stairs, not wheelchair accessible"
    },
    vibeRatings: {
      adventurous: { total: 490, count: 5, average: 98 },
      cultural: { total: 495, count: 5, average: 99 },
      mindBlowing: { total: 500, count: 5, average: 100 },
      authentic: { total: 485, count: 5, average: 97 },
      serene: { total: 470, count: 5, average: 94 }
    },
    popularityScore: 975,
    trendingScore: 140,
    featured: true,
    tags: ["peru", "inca", "unesco", "archaeology", "mountains", "ancient"],
    source: "official",
    verified: true,
    status: "active",
    seasonality: "year_round"
  },
  {
    name: "Sydney Opera House",
    type: "landmark",
    categories: ["cultural", "architecture", "entertainment"],
    coordinates: {
      latitude: -33.8568,
      longitude: 151.2153,
      plusCode: "4RRH+C6 Sydney, New South Wales, Australia",
      accuracy: "rooftop"
    },
    address: {
      formatted: "Bennelong Point, Sydney NSW 2000, Australia",
      components: [
        { type: "neighborhood", name: "Bennelong Point", shortName: "Bennelong Point" },
        { type: "locality", name: "Sydney", shortName: "Sydney" },
        { type: "administrative_area_level_1", name: "New South Wales", shortName: "NSW" },
        { type: "postal_code", name: "2000", shortName: "2000" },
        { type: "country", name: "Australia", shortName: "AU" }
      ]
    },
    description: "The Sydney Opera House is a multi-venue performing arts centre at Sydney Harbour. It is one of the 20th century's most famous and distinctive buildings.",
    shortDescription: "Iconic performing arts venue with sail-like design",
    history: "Designed by Danish architect Jørn Utzon, the Opera House was formally opened on 20 October 1973 after a gestation beginning with Utzon's 1957 selection as winner of an international design competition.",
    significance: "A UNESCO World Heritage Site since 2007 and an iconic symbol of both Sydney and Australia.",
    facts: [
      "Architect: Jørn Utzon",
      "Construction: 1959-1973",
      "Cost: AUD 102 million",
      "UNESCO designation: 2007",
      "Roof: 1,056,000 white tiles"
    ],
    mainImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    images: [
      {
        url: "https://images.unsplash.com/photo-1540448051910-09cfadd5df61?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Sydney Opera House at sunset",
        credit: "Unsplash"
      },
      {
        url: "https://images.unsplash.com/photo-1574787525149-f4d4c0b78d79?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Interior concert hall",
        credit: "Unsplash"
      }
    ],
    openingHours: [
      { day: "monday", open: "09:00", close: "17:00", type: "standard" },
      { day: "tuesday", open: "09:00", close: "17:00", type: "standard" },
      { day: "wednesday", open: "09:00", close: "17:00", type: "standard" },
      { day: "thursday", open: "09:00", close: "17:00", type: "standard" },
      { day: "friday", open: "09:00", close: "17:00", type: "standard" },
      { day: "saturday", open: "09:00", close: "17:00", type: "standard" },
      { day: "sunday", open: "09:00", close: "17:00", type: "standard" }
    ],
    bestTimesToVisit: [
      {
        period: "September-November",
        description: "Spring with mild weather and festivals",
        crowdLevel: "moderate",
        weather: "Mild and pleasant"
      },
      {
        period: "Evening performances",
        description: "See the building illuminated at night",
        crowdLevel: "high",
        weather: "Varies"
      }
    ],
    pricing: {
      level: "moderate",
      currency: "AUD",
      approximateCost: {
        adult: 42,
        child: 22,
        family: 105
      },
      description: "Guided tour prices; performance tickets vary"
    },
    duration: {
      suggested: "2-3 hours",
      min: 1,
      max: 4
    },
    contact: {
      phone: {
        international: "+61 2 9250 7111",
        local: "02 9250 7111"
      },
      website: "https://www.sydneyoperahouse.com/",
      socialMedia: {
        facebook: "https://www.facebook.com/sydneyoperahouse/",
        instagram: "https://www.instagram.com/sydneyoperahouse/"
      }
    },
    bookingOptions: [
      {
        provider: "official_site",
        name: "Sydney Opera House Tours",
        url: "https://www.sydneyoperahouse.com/visit/tours.html",
        price: {
          amount: 42,
          currency: "AUD"
        },
        instantConfirmation: true
      }
    ],
    amenities: [
      { category: "facilities", name: "Guided Tours", available: true },
      { category: "dining", name: "Restaurants", available: true },
      { category: "facilities", name: "Gift Shops", available: true },
      { category: "accessibility", name: "Wheelchair Access", available: true }
    ],
    accessibility: {
      wheelchair: true,
      visuallyImpaired: true,
      hearingImpaired: true,
      details: "Full accessibility with ramps, lifts, and hearing loops"
    },
    vibeRatings: {
      cultural: { total: 485, count: 5, average: 97 },
      instaFamous: { total: 480, count: 5, average: 96 },
      mindBlowing: { total: 475, count: 5, average: 95 },
      luxurious: { total: 460, count: 5, average: 92 },
      romantic: { total: 450, count: 5, average: 90 }
    },
    popularityScore: 940,
    trendingScore: 110,
    featured: true,
    tags: ["sydney", "australia", "architecture", "performance", "harbour"],
    source: "official",
    verified: true,
    status: "active",
    seasonality: "year_round"
  },
  {
    name: "Grand Canyon National Park",
    type: "natural",
    categories: ["natural", "adventure", "hiking_trail", "viewpoint"],
    coordinates: {
      latitude: 36.1069,
      longitude: -112.1129,
      plusCode: "858V+6W Grand Canyon Village, AZ, USA",
      accuracy: "geometric_center"
    },
    address: {
      formatted: "Grand Canyon Village, AZ 86023, USA",
      components: [
        { type: "locality", name: "Grand Canyon Village", shortName: "Grand Canyon Village" },
        { type: "administrative_area_level_1", name: "Arizona", shortName: "AZ" },
        { type: "postal_code", name: "86023", shortName: "86023" },
        { type: "country", name: "United States", shortName: "US" }
      ]
    },
    description: "The Grand Canyon is a steep-sided canyon carved by the Colorado River in Arizona. It is contained within and managed by Grand Canyon National Park.",
    shortDescription: "Massive canyon showcasing geological history",
    history: "The Grand Canyon was formed by the Colorado River over millions of years. It has been inhabited by Native Americans for thousands of years and was first seen by Europeans in 1540.",
    significance: "A UNESCO World Heritage Site and one of the most spectacular examples of erosion anywhere in the world.",
    facts: [
      "Length: 446 km (277 mi)",
      "Width: 6.4 to 29 km (4 to 18 mi)",
      "Depth: 1.6 km (1 mi)",
      "Age: 5-6 million years",
      "UNESCO designation: 1979"
    ],
    mainImage: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    images: [
      {
        url: "https://images.unsplash.com/photo-1536984582682-70e50ca55a3c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Grand Canyon at sunrise",
        credit: "Unsplash"
      },
      {
        url: "https://images.unsplash.com/photo-1548574505-84bba209b3e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Colorado River in the canyon",
        credit: "Unsplash"
      }
    ],
    openingHours: [
      { day: "monday", open: "00:00", close: "23:59", type: "standard" },
      { day: "tuesday", open: "00:00", close: "23:59", type: "standard" },
      { day: "wednesday", open: "00:00", close: "23:59", type: "standard" },
      { day: "thursday", open: "00:00", close: "23:59", type: "standard" },
      { day: "friday", open: "00:00", close: "23:59", type: "standard" },
      { day: "saturday", open: "00:00", close: "23:59", type: "standard" },
      { day: "sunday", open: "00:00", close: "23:59", type: "standard" }
    ],
    bestTimesToVisit: [
      {
        period: "March-May & September-November",
        description: "Mild temperatures and fewer crowds",
        crowdLevel: "moderate",
        weather: "Pleasant for hiking"
      },
      {
        period: "June-August",
        description: "Hot but all facilities open",
        crowdLevel: "very_high",
        weather: "Extremely hot"
      }
    ],
    pricing: {
      level: "moderate",
      currency: "USD",
      approximateCost: {
        vehicle: 35,
        individual: 20,
        motorcycle: 30
      },
      description: "7-day pass per vehicle or per person"
    },
    duration: {
      suggested: "Full day",
      min: 4,
      max: 48
    },
    contact: {
      phone: {
        international: "+1 928-638-7888",
        local: "928-638-7888"
      },
      website: "https://www.nps.gov/grca/",
      socialMedia: {
        facebook: "https://www.facebook.com/GrandCanyonNationalPark/",
        instagram: "https://www.instagram.com/grandcanyonnps/"
      }
    },
    amenities: [
      { category: "facilities", name: "Visitor Centers", available: true },
      { category: "dining", name: "Restaurants", available: true },
      { category: "facilities", name: "Campgrounds", available: true },
      { category: "transportation", name: "Shuttle Buses", available: true },
      { category: "facilities", name: "Hiking Trails", available: true }
    ],
    accessibility: {
      wheelchair: true,
      details: "Many viewpoints and visitor centers are wheelchair accessible"
    },
    vibeRatings: {
      mindBlowing: { total: 500, count: 5, average: 100 },
      adventurous: { total: 490, count: 5, average: 98 },
      serene: { total: 480, count: 5, average: 96 },
      authentic: { total: 475, count: 5, average: 95 },
      instaFamous: { total: 485, count: 5, average: 97 }
    },
    popularityScore: 960,
    trendingScore: 120,
    featured: true,
    tags: ["arizona", "canyon", "hiking", "nature", "geology", "river"],
    source: "official",
    verified: true,
    status: "active",
    seasonality: "year_round"
  },
  {
    name: "Colosseum",
    type: "historical",
    categories: ["historical", "cultural", "architecture", "archaeological"],
    coordinates: {
      latitude: 41.8902,
      longitude: 12.4922,
      plusCode: "9C3V+6G Rome, Italy",
      accuracy: "rooftop"
    },
    address: {
      formatted: "Piazza del Colosseo, 1, 00184 Roma RM, Italy",
      components: [
        { type: "street_number", name: "1", shortName: "1" },
        { type: "route", name: "Piazza del Colosseo", shortName: "Piazza del Colosseo" },
        { type: "locality", name: "Rome", shortName: "Rome" },
        { type: "postal_code", name: "00184", shortName: "00184" },
        { type: "country", name: "Italy", shortName: "IT" }
      ]
    },
    description: "The Colosseum is an oval amphitheatre in the centre of Rome, Italy. It is the largest ancient amphitheatre ever built, and is still the largest standing amphitheatre in the world today.",
    shortDescription: "Ancient Roman amphitheater and iconic landmark",
    history: "Built of travertine limestone, tuff, and brick-faced concrete, it was used for gladiatorial contests and public spectacles. Construction began under emperor Vespasian in AD 72 and was completed in AD 80 under his successor Titus.",
    significance: "One of the New7Wonders of the World and a UNESCO World Heritage Site since 1980.",
    facts: [
      "Capacity: 50,000-80,000 spectators",
      "Construction: AD 72-80",
      "Diameter: 189 x 156 meters (620 x 513 ft)",
      "Materials: Travertine, tuff, concrete"
    ],
    mainImage: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    images: [
      {
        url: "https://images.unsplash.com/photo-1604588864683-d6d6ef2e8c3d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Colosseum interior",
        credit: "Unsplash"
      },
      {
        url: "https://images.unsplash.com/photo-1552508744-1696d4464960?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
        caption: "Colosseum at night",
        credit: "Unsplash"
      }
    ],
    openingHours: [
      { day: "monday", open: "08:30", close: "16:30", type: "standard" },
      { day: "tuesday", open: "08:30", close: "16:30", type: "standard" },
      { day: "wednesday", open: "08:30", close: "16:30", type: "standard" },
      { day: "thursday", open: "08:30", close: "16:30", type: "standard" },
      { day: "friday", open: "08:30", close: "16:30", type: "standard" },
      { day: "saturday", open: "08:30", close: "16:30", type: "standard" },
      { day: "sunday", open: "08:30", close: "16:30", type: "standard" }
    ],
    bestTimesToVisit: [
      {
        period: "October-April",
        description: "Fewer crowds and milder weather",
        crowdLevel: "moderate",
        weather: "Mild and comfortable"
      },
      {
        period: "Early morning",
        description: "Beat the crowds and heat",
        crowdLevel: "low",
        weather: "Cool morning"
      }
    ],
    pricing: {
      level: "moderate",
      currency: "EUR",
      approximateCost: {
        adult: 16,
        child: 2,
        EU_citizen_under_18: 0
      },
      description: "Combined ticket with Roman Forum and Palatine Hill available"
    },
    duration: {
      suggested: "2-3 hours",
      min: 1,
      max: 4
    },
    contact: {
      website: "https://parcocolosseo.it/",
      socialMedia: {
        facebook: "https://www.facebook.com/parcocolosseo/",
        instagram: "https://www.instagram.com/parcocolosseo/"
      }
    },
    bookingOptions: [
      {
        provider: "official_site",
        name: "Official Colosseum Tickets",
        url: "https://parcocolosseo.it/",
        price: {
          amount: 16,
          currency: "EUR"
        },
        instantConfirmation: true
      }
    ],
    reservationRequired: true,
    amenities: [
      { category: "facilities", name: "Guided Tours", available: true },
      { category: "facilities", name: "Audio Guides", available: true },
      { category: "facilities", name: "Bookshop", available: true }
    ],
    accessibility: {
      wheelchair: true,
      details: "Partial wheelchair accessibility with some restrictions"
    },
    vibeRatings: {
      cultural: { total: 495, count: 5, average: 99 },
      historical: { total: 500, count: 5, average: 100 },
      mindBlowing: { total: 485, count: 5, average: 97 },
      instaFamous: { total: 480, count: 5, average: 96 },
      authentic: { total: 490, count: 5, average: 98 }
    },
    popularityScore: 955,
    trendingScore: 115,
    featured: true,
    tags: ["rome", "italy", "ancient", "gladiator", "amphitheater", "unesco"],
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

// Check if places already exist to avoid duplicates
const checkExistingPlaces = async () => {
  try {
    const existingPlaces = await Place.find({
      name: { $in: enhancedSamplePlaces.map(place => place.name) }
    });
    
    if (existingPlaces.length > 0) {
      console.log(`Found ${existingPlaces.length} existing places. Will skip these.`);
      const existingNames = existingPlaces.map(place => place.name);
      return enhancedSamplePlaces.filter(place => !existingNames.includes(place.name));
    }
    
    return enhancedSamplePlaces;
  } catch (error) {
    console.error('Error checking existing places:', error);
    return enhancedSamplePlaces;
  }
};

// Seed the database
const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Checking for existing places...');
    const placesToAdd = await checkExistingPlaces();
    
    if (placesToAdd.length === 0) {
      console.log('All places already exist in the database. No new places to add.');
      process.exit(0);
    }

    console.log(`Starting to seed ${placesToAdd.length} new places...`);
    
    const createdPlaces = await Place.insertMany(placesToAdd);
    console.log(`Successfully created ${createdPlaces.length} new places`);

    console.log('Database seeding completed successfully!');
    console.log(`Total places in database: ${await Place.countDocuments()}`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();