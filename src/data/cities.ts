export interface City {
  id: string
  name: string
  country: string
  latitude: number
  longitude: number
  timezone: string
  theme: {
    name: string
    primaryColor: string
    secondaryColor: string
    accentColor: string
    fontStyle: 'minimal' | 'elegant' | 'ancient' | 'vibrant' | 'modern'
    description: string
    icon: string
  }
  funFact: string
}

export const cities: City[] = [
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    latitude: 35.6762,
    longitude: 139.6503,
    timezone: 'Asia/Tokyo',
    theme: {
      name: 'Minimal + Techy',
      primaryColor: '#00ff88',
      secondaryColor: '#1a1a2e',
      accentColor: '#ff00ff',
      fontStyle: 'minimal',
      description: 'Neon circle with digital fonts',
      icon: '🗼',
    },
    funFact: 'Tokyo is the most populous metropolitan area in the world, with over 37 million people.',
  },
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    latitude: 48.8566,
    longitude: 2.3522,
    timezone: 'Europe/Paris',
    theme: {
      name: 'Elegant',
      primaryColor: '#d4af37',
      secondaryColor: '#2c2c2c',
      accentColor: '#ffffff',
      fontStyle: 'elegant',
      description: 'Gold accents and serif typography',
      icon: '🗼',
    },
    funFact: 'Paris is nicknamed "The City of Light" not because of electricity, but because it was a center of education and ideas during the Age of Enlightenment.',
  },
  {
    id: 'cairo',
    name: 'Cairo',
    country: 'Egypt',
    latitude: 30.0444,
    longitude: 31.2357,
    timezone: 'Africa/Cairo',
    theme: {
      name: 'Ancient',
      primaryColor: '#d4a574',
      secondaryColor: '#3d2817',
      accentColor: '#f4e4bc',
      fontStyle: 'ancient',
      description: 'Hieroglyphic-inspired hands and sandstone texture',
      icon: '🕌',
    },
    funFact: 'Cairo is the largest city in Africa and the Middle East, with a history spanning over 1,000 years.',
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    country: 'India',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
    theme: {
      name: 'Vibrant',
      primaryColor: '#ff6b6b',
      secondaryColor: '#4a148c',
      accentColor: '#ffeb3b',
      fontStyle: 'vibrant',
      description: 'Motion blur + colorful bindi-like second markers',
      icon: '🏛️',
    },
    funFact: 'Mumbai is the financial capital of India and home to Bollywood, the largest film industry in the world.',
  },
  {
    id: 'new-york',
    name: 'New York',
    country: 'USA',
    latitude: 40.7128,
    longitude: -74.006,
    timezone: 'America/New_York',
    theme: {
      name: 'Modern',
      primaryColor: '#000000',
      secondaryColor: '#ffffff',
      accentColor: '#ff0000',
      fontStyle: 'modern',
      description: 'Flat black & white with skyline shadow',
      icon: '🏙️',
    },
    funFact: 'New York City is composed of five boroughs, each its own county: Manhattan, Brooklyn, Queens, The Bronx, and Staten Island.',
  },
  {
    id: 'sydney',
    name: 'Sydney',
    country: 'Australia',
    latitude: -33.8688,
    longitude: 151.2093,
    timezone: 'Australia/Sydney',
    theme: {
      name: 'Coastal',
      primaryColor: '#00b4d8',
      secondaryColor: '#023047',
      accentColor: '#ffb703',
      fontStyle: 'modern',
      description: 'Ocean-inspired blues with golden accents',
      icon: '🌊',
    },
    funFact: 'Sydney Harbour is one of the most beautiful natural harbours in the world, spanning 240 kilometres of shoreline.',
  },
  {
    id: 'london',
    name: 'London',
    country: 'UK',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
    theme: {
      name: 'Classic',
      primaryColor: '#c9a961',
      secondaryColor: '#1a1a1a',
      accentColor: '#dc143c',
      fontStyle: 'elegant',
      description: 'Royal tones with classic British design',
      icon: '🕰️',
    },
    funFact: 'London has been a major settlement for over 2,000 years, and was called Londinium by the Romans.',
  },
  {
    id: 'dubai',
    name: 'Dubai',
    country: 'UAE',
    latitude: 25.2048,
    longitude: 55.2708,
    timezone: 'Asia/Dubai',
    theme: {
      name: 'Luxurious',
      primaryColor: '#ffd700',
      secondaryColor: '#1c1c1c',
      accentColor: '#00ffff',
      fontStyle: 'modern',
      description: 'Gold and cyan with futuristic elements',
      icon: '🏜️',
    },
    funFact: 'Dubai has the tallest building in the world, the Burj Khalifa, standing at 828 meters (2,717 feet).',
  },
]

export const getCityById = (id: string): City | undefined => {
  return cities.find((city) => city.id === id)
}

