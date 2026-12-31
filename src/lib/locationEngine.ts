import { SmartZone } from "@/types/tracker";

export function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function detectActiveZone(
  lat: number | undefined,
  lon: number | undefined,
  zones: SmartZone[]
): SmartZone | undefined {
  if (lat === undefined || lon === undefined) return undefined;
  return zones.find(
    (z) => haversineMeters(lat, lon, z.lat, z.lon) <= z.radiusMeters
  );
}

export async function reverseGeocode(
  lat: number,
  lon: number
): Promise<{ city: string; area?: string }> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=14`,
      { headers: { Accept: "application/json" } }
    );
    if (!res.ok) throw new Error("Geocode failed");
    const json = await res.json();
    const addr = json?.address ?? {};
    const city =
      addr.city || addr.town || addr.state_district || addr.state || "Patna";
    const area = addr.suburb || addr.neighbourhood || addr.road || undefined;
    return { city, area };
  } catch {
    return { city: "Patna" };
  }
}
