import type { City } from '../data/cities'

/**
 * Get timezone from latitude and longitude coordinates
 * Uses a free timezone API
 */
export async function getTimezoneFromCoordinates(
  lat: number,
  lng: number
): Promise<string> {
  try {
    // Try timezone.io API (free, no API key needed)
    const response = await fetch(
      `https://timeapi.io/api/TimeZone/coordinate?latitude=${lat}&longitude=${lng}`
    )
    
    if (response.ok) {
      const data = await response.json()
      return data.timeZone || 'UTC'
    }
    
    // Fallback: Try another free API
    const fallbackResponse = await fetch(
      `https://api.timezonedb.com/v2.1/get-time-zone?key=YOUR_KEY&format=json&by=position&lat=${lat}&lng=${lng}`
    )
    
    if (fallbackResponse.ok) {
      const data = await fallbackResponse.json()
      return data.zoneName || 'UTC'
    }
    
  } catch (error) {
    console.warn('Failed to fetch timezone, using calculation:', error)
  }
  
  // Fallback: Calculate approximate timezone from longitude
  // IANA timezone approximation based on longitude
  const offsetHours = Math.round(lng / 15)
  
  // Map to common IANA timezones
  const timezoneMap: Record<number, string> = {
    [-12]: 'Etc/GMT+12',
    [-11]: 'Pacific/Midway',
    [-10]: 'Pacific/Honolulu',
    [-9]: 'America/Anchorage',
    [-8]: 'America/Los_Angeles',
    [-7]: 'America/Denver',
    [-6]: 'America/Chicago',
    [-5]: 'America/New_York',
    [-4]: 'America/Caracas',
    [-3]: 'America/Sao_Paulo',
    [-2]: 'Atlantic/South_Georgia',
    [-1]: 'Atlantic/Azores',
    [0]: 'Europe/London',
    [1]: 'Europe/Paris',
    [2]: 'Europe/Cairo',
    [3]: 'Asia/Dubai',
    [4]: 'Asia/Dubai',
    [5]: 'Asia/Karachi',
    [6]: 'Asia/Dhaka',
    [7]: 'Asia/Bangkok',
    [8]: 'Asia/Shanghai',
    [9]: 'Asia/Tokyo',
    [10]: 'Australia/Sydney',
    [11]: 'Pacific/Guadalcanal',
    [12]: 'Pacific/Auckland',
  }
  
  return timezoneMap[offsetHours] || `Etc/GMT${offsetHours > 0 ? '-' : '+'}${Math.abs(offsetHours)}`
}

/**
 * Get location name from coordinates using reverse geocoding
 */
export async function getLocationName(
  lat: number,
  lng: number
): Promise<{ name: string; country: string }> {
  try {
    // Use a free geocoding API (Nominatim - OpenStreetMap)
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10&addressdetails=1`
    )
    
    if (response.ok) {
      const data = await response.json()
      const address = data.address || {}
      
      // Try to get city name (various possible field names)
      const name =
        address.city ||
        address.town ||
        address.village ||
        address.county ||
        address.state ||
        address.locality ||
        'Unknown Location'
      
      const country =
        address.country ||
        address.country_code?.toUpperCase() ||
        'Unknown'
      
      return { name, country }
    }
  } catch (error) {
    console.warn('Failed to fetch location name:', error)
  }
  
  // Fallback: Return coordinates-based name
  return {
    name: `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`,
    country: 'Unknown',
  }
}

/**
 * Create a dynamic City object from coordinates
 */
export async function createCityFromCoordinates(
  lat: number,
  lng: number
): Promise<City> {
  const [timezone, location] = await Promise.all([
    getTimezoneFromCoordinates(lat, lng),
    getLocationName(lat, lng),
  ])

  // Generate a unique ID from coordinates
  const id = `location-${lat.toFixed(4)}-${lng.toFixed(4)}`

  // Determine theme based on region/coordinates
  const theme = getThemeForLocation(lat, lng)

  return {
    id,
    name: location.name,
    country: location.country,
    latitude: lat,
    longitude: lng,
    timezone,
    theme,
    funFact: `Located at ${lat >= 0 ? lat.toFixed(4) + '°N' : Math.abs(lat).toFixed(4) + '°S'}, ${lng >= 0 ? lng.toFixed(4) + '°E' : Math.abs(lng).toFixed(4) + '°W'}`,
  }
}

/**
 * Determine theme based on location coordinates
 */
function getThemeForLocation(lat: number, lng: number): City['theme'] {
  // Determine hemisphere and approximate region
  const isNorthern = lat > 0
  const isEastern = lng > 0

  // Default theme
  let theme: City['theme'] = {
    name: 'Natural',
    primaryColor: '#4a90e2',
    secondaryColor: '#1a1a2e',
    accentColor: '#00ff88',
    fontStyle: 'modern',
    description: 'Earth-inspired colors with natural tones',
    icon: '🌍',
  }

  // Adjust theme based on approximate region
  if (lat > 40 && lat < 70 && lng > -20 && lng < 40) {
    // Europe
    theme = {
      name: 'Elegant',
      primaryColor: '#d4af37',
      secondaryColor: '#2c2c2c',
      accentColor: '#ffffff',
      fontStyle: 'elegant',
      description: 'Classic European elegance',
      icon: '🏛️',
    }
  } else if (lat > 20 && lat < 50 && lng > 100 && lng < 150) {
    // East Asia
    theme = {
      name: 'Minimal + Techy',
      primaryColor: '#00ff88',
      secondaryColor: '#1a1a2e',
      accentColor: '#ff00ff',
      fontStyle: 'minimal',
      description: 'Modern minimalist design',
      icon: '🗼',
    }
  } else if (lat > -40 && lat < 10 && lng > 100 && lng < 160) {
    // Southeast Asia / Oceania
    theme = {
      name: 'Coastal',
      primaryColor: '#00b4d8',
      secondaryColor: '#023047',
      accentColor: '#ffb703',
      fontStyle: 'modern',
      description: 'Ocean-inspired tones',
      icon: '🌊',
    }
  } else if (lat > -35 && lat < 5 && lng > -20 && lng < 55) {
    // Africa
    theme = {
      name: 'Ancient',
      primaryColor: '#d4a574',
      secondaryColor: '#3d2817',
      accentColor: '#f4e4bc',
      fontStyle: 'ancient',
      description: 'Earth and desert tones',
      icon: '🏜️',
    }
  } else if (lat > -60 && lat < 15 && lng > -80 && lng < -30) {
    // South America
    theme = {
      name: 'Vibrant',
      primaryColor: '#ff6b6b',
      secondaryColor: '#4a148c',
      accentColor: '#ffeb3b',
      fontStyle: 'vibrant',
      description: 'Vibrant and energetic colors',
      icon: '🌴',
    }
  } else if (lat > 25 && lat < 50 && lng > -130 && lng < -60) {
    // North America
    theme = {
      name: 'Modern',
      primaryColor: '#000000',
      secondaryColor: '#ffffff',
      accentColor: '#ff0000',
      fontStyle: 'modern',
      description: 'Clean modern design',
      icon: '🏙️',
    }
  }

  return theme
}

