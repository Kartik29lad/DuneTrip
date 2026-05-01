/**
 * Geolocation utilities for calculating distances between destinations.
 */

interface Coords {
  lat: number
  lng: number
}

/**
 * Calculates the great-circle distance between two points (Haversine formula).
 * @returns Distance in kilometers
 */
export function calculateDistance(point1: Coords, point2: Coords): number {
  const R = 6371 // Earth's radius in km
  const dLat = toRad(point2.lat - point1.lat)
  const dLng = toRad(point2.lng - point1.lng)
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(point1.lat)) * Math.cos(toRad(point2.lat)) * 
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
    
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(value: number): number {
  return (value * Math.PI) / 180
}

/**
 * Formats distance for display (e.g., "1.2 km" or "800 m")
 */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`
  }
  return `${km.toFixed(1)}km`
}
