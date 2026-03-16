// Land-safe bounding boxes for jitter clamping.
// Each box is [minLat, maxLat, minLng, maxLng] covering land area near the city.
interface LandBox { minLat: number; maxLat: number; minLng: number; maxLng: number }

const LAND_BOXES: Record<string, LandBox> = {
  // Peninsular Malaysia (west coast cities)
  'Kuala Lumpur':     { minLat: 2.95, maxLat: 3.35, minLng: 101.55, maxLng: 101.85 },
  'Penang':           { minLat: 5.25, maxLat: 5.55, minLng: 100.20, maxLng: 100.50 },
  'Johor Bahru':      { minLat: 1.40, maxLat: 1.65, minLng: 103.60, maxLng: 103.90 },
  'Ipoh':             { minLat: 4.45, maxLat: 4.75, minLng: 100.90, maxLng: 101.20 },
  'Kota Bharu':       { minLat: 5.95, maxLat: 6.30, minLng: 102.10, maxLng: 102.40 },
  'Kuantan':          { minLat: 3.70, maxLat: 3.95, minLng: 103.20, maxLng: 103.50 },
  'Alor Setar':       { minLat: 5.95, maxLat: 6.25, minLng: 100.25, maxLng: 100.55 },
  'Kota Melaka':      { minLat: 2.10, maxLat: 2.30, minLng: 102.15, maxLng: 102.40 },
  'Kangar':           { minLat: 6.35, maxLat: 6.55, minLng: 100.10, maxLng: 100.30 },
  'Kota Terengganu':  { minLat: 5.20, maxLat: 5.45, minLng: 103.00, maxLng: 103.25 },
  'Shah Alam':        { minLat: 2.95, maxLat: 3.20, minLng: 101.40, maxLng: 101.65 },
  'Petaling Jaya':    { minLat: 3.00, maxLat: 3.20, minLng: 101.50, maxLng: 101.70 },
  'Klang':            { minLat: 2.95, maxLat: 3.15, minLng: 101.35, maxLng: 101.55 },
  'Putrajaya':        { minLat: 2.85, maxLat: 3.00, minLng: 101.62, maxLng: 101.78 },
  'Cyberjaya':        { minLat: 2.85, maxLat: 3.00, minLng: 101.60, maxLng: 101.75 },
  'Seremban':         { minLat: 2.60, maxLat: 2.85, minLng: 101.80, maxLng: 102.10 },
  // East Malaysia
  'Kota Kinabalu':    { minLat: 5.85, maxLat: 6.15, minLng: 116.00, maxLng: 116.25 },
  'Kuching':          { minLat: 1.40, maxLat: 1.70, minLng: 110.20, maxLng: 110.50 },
  // ASEAN capitals
  'Singapore':        { minLat: 1.22, maxLat: 1.47, minLng: 103.63, maxLng: 104.00 },
  'Bangkok':          { minLat: 13.55, maxLat: 13.95, minLng: 100.35, maxLng: 100.70 },
  'Jakarta':          { minLat: -6.40, maxLat: -6.05, minLng: 106.65, maxLng: 107.00 },
  'Manila':           { minLat: 14.40, maxLat: 14.75, minLng: 120.85, maxLng: 121.10 },
  'Ho Chi Minh City': { minLat: 10.65, maxLat: 10.95, minLng: 106.50, maxLng: 106.80 },
  'Hanoi':            { minLat: 20.90, maxLat: 21.15, minLng: 105.70, maxLng: 105.95 },
  'Yangon':           { minLat: 16.75, maxLat: 17.00, minLng: 96.05, maxLng: 96.30 },
  'Bandar Seri Begawan': { minLat: 4.85, maxLat: 5.00, minLng: 114.85, maxLng: 115.05 },
  'Phnom Penh':       { minLat: 11.45, maxLat: 11.70, minLng: 104.80, maxLng: 105.05 },
  'Vientiane':        { minLat: 17.85, maxLat: 18.10, minLng: 102.50, maxLng: 102.75 },
  // Generic "Malaysia" fallback — spread across peninsula interior
  'Malaysia':         { minLat: 2.50, maxLat: 6.20, minLng: 101.00, maxLng: 103.50 },
}

// Peninsular Malaysia interior safe zones for random placement
const MALAYSIA_SAFE_ZONES: LandBox[] = [
  { minLat: 2.50, maxLat: 4.80, minLng: 101.20, maxLng: 103.20 }, // central peninsula
  { minLat: 4.80, maxLat: 6.40, minLng: 100.50, maxLng: 102.50 }, // northern peninsula
  { minLat: 1.50, maxLat: 2.50, minLng: 110.00, maxLng: 111.50 }, // Sarawak coast-interior
  { minLat: 5.30, maxLat: 6.20, minLng: 115.80, maxLng: 117.50 }, // Sabah interior
]

const PLACES: { name: string; coords: [number, number]; aliases?: string[] }[] = [
  { name: 'Kuala Lumpur', coords: [3.139, 101.6869], aliases: ['KL', 'Kuala Lumpur'] },
  { name: 'Penang', coords: [5.4164, 100.3327], aliases: ['George Town', 'Penang', 'Pulau Pinang'] },
  { name: 'Johor Bahru', coords: [1.4927, 103.7414], aliases: ['JB', 'Johor Bahru', 'Johor'] },
  { name: 'Ipoh', coords: [4.5975, 101.0901] },
  { name: 'Kota Kinabalu', coords: [5.9804, 116.0735], aliases: ['KK', 'Kota Kinabalu', 'Sabah'] },
  { name: 'Kuching', coords: [1.5535, 110.3443], aliases: ['Kuching', 'Sarawak'] },
  { name: 'Kota Bharu', coords: [6.1256, 102.2432] },
  { name: 'Kuantan', coords: [3.8167, 103.3333] },
  { name: 'Alor Setar', coords: [6.1211, 100.3601], aliases: ['Alor Setar', 'Kedah'] },
  { name: 'Kota Melaka', coords: [2.1896, 102.2501], aliases: ['Malacca', 'Melaka'] },
  { name: 'Kangar', coords: [6.4386, 100.1946], aliases: ['Perlis'] },
  { name: 'Kota Terengganu', coords: [5.3292, 103.1372], aliases: ['Terengganu'] },
  { name: 'Shah Alam', coords: [3.0733, 101.5185] },
  { name: 'Petaling Jaya', coords: [3.1067, 101.6056], aliases: ['PJ', 'Petaling Jaya'] },
  { name: 'Klang', coords: [3.0449, 101.4456] },
  { name: 'Putrajaya', coords: [2.9264, 101.6964] },
  { name: 'Cyberjaya', coords: [2.9213, 101.6559] },
  { name: 'Seremban', coords: [2.7258, 101.9424], aliases: ['Negeri Sembilan'] },
  { name: 'Singapore', coords: [1.3521, 103.8198], aliases: ['Singapore'] },
  { name: 'Bangkok', coords: [13.7563, 100.5018], aliases: ['Bangkok', 'Thailand'] },
  { name: 'Jakarta', coords: [-6.2088, 106.8456], aliases: ['Jakarta', 'Indonesia'] },
  { name: 'Manila', coords: [14.5995, 120.9842], aliases: ['Manila', 'Philippines'] },
  { name: 'Ho Chi Minh City', coords: [10.8231, 106.6297], aliases: ['Ho Chi Minh', 'Vietnam'] },
  { name: 'Hanoi', coords: [21.0285, 105.8542] },
  { name: 'Yangon', coords: [16.8661, 96.1951], aliases: ['Yangon', 'Myanmar', 'Rangoon'] },
  { name: 'Bandar Seri Begawan', coords: [4.9031, 114.9398], aliases: ['Brunei'] },
  { name: 'Phnom Penh', coords: [11.5564, 104.9282], aliases: ['Phnom Penh', 'Cambodia'] },
  { name: 'Vientiane', coords: [17.9757, 102.6331], aliases: ['Vientiane', 'Laos'] },
  { name: 'Malaysia', coords: [4.2105, 101.9758] },
]

const MAX_ITEMS = 2000

const SEA_KEYWORDS = /\b(sea|ocean|maritime|strait|naval|navy|coast guard|piracy|vessel|ship|boat|port|fishing|offshore|island|archipelago|south china sea|malacca strait|sulu sea)\b/i

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ')
}

function hashStr(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0
  }
  return h
}

const locationCounter = new Map<string, number>()

export function resetLocationCounters() {
  locationCounter.clear()
}

function clampToBox(lat: number, lng: number, box: LandBox): [number, number] {
  return [
    Math.round(Math.min(box.maxLat, Math.max(box.minLat, lat)) * 10000) / 10000,
    Math.round(Math.min(box.maxLng, Math.max(box.minLng, lng)) * 10000) / 10000,
  ]
}

function jitter(base: [number, number], key: string, title: string): [number, number] {
  const count = locationCounter.get(key) ?? 0
  locationCounter.set(key, count + 1)

  if (count === 0) return base

  const hash = hashStr(title)
  const angle = count * 2.399 + (hash % 100) * 0.01
  const radius = 0.04 + count * 0.015

  const rawLat = base[0] + Math.cos(angle) * radius
  const rawLng = base[1] + Math.sin(angle) * radius

  const box = LAND_BOXES[key]
  if (box) return clampToBox(rawLat, rawLng, box)

  return [Math.round(rawLat * 10000) / 10000, Math.round(rawLng * 10000) / 10000]
}

// Deterministic random using article title hash — picks a safe inland zone
export function getDefaultCoords(title: string = ''): [number, number] {
  const hash = Math.abs(hashStr(title))
  const zone = MALAYSIA_SAFE_ZONES[hash % MALAYSIA_SAFE_ZONES.length]
  const h2 = Math.abs(hashStr(title + 'lat'))
  const h3 = Math.abs(hashStr(title + 'lng'))
  const lat = zone.minLat + (h2 % 10000) / 10000 * (zone.maxLat - zone.minLat)
  const lng = zone.minLng + (h3 % 10000) / 10000 * (zone.maxLng - zone.minLng)
  return [Math.round(lat * 10000) / 10000, Math.round(lng * 10000) / 10000]
}

export function isSeaRelated(title: string, description: string): boolean {
  return SEA_KEYWORDS.test(title) || SEA_KEYWORDS.test(description)
}

// Maritime zones for sea-related articles without a city match
const SEA_ZONES: LandBox[] = [
  { minLat: 3.00, maxLat: 7.00, minLng: 104.00, maxLng: 110.00 }, // South China Sea (west)
  { minLat: 1.00, maxLat: 3.50, minLng: 102.00, maxLng: 104.50 }, // Strait of Malacca (south)
  { minLat: 4.50, maxLat: 8.00, minLng: 115.00, maxLng: 120.00 }, // Sulu Sea / eastern waters
]

export function getSeaCoords(title: string = ''): [number, number] {
  const hash = Math.abs(hashStr(title))
  const zone = SEA_ZONES[hash % SEA_ZONES.length]
  const h2 = Math.abs(hashStr(title + 'slat'))
  const h3 = Math.abs(hashStr(title + 'slng'))
  const lat = zone.minLat + (h2 % 10000) / 10000 * (zone.maxLat - zone.minLat)
  const lng = zone.minLng + (h3 % 10000) / 10000 * (zone.maxLng - zone.minLng)
  return [Math.round(lat * 10000) / 10000, Math.round(lng * 10000) / 10000]
}

export function extractLocationFromText(title: string, description: string): { coords: [number, number]; label: string } | null {
  const combined = normalize(`${title} ${description}`)
  for (const place of PLACES) {
    const names = [place.name, ...(place.aliases || [])]
    for (const n of names) {
      if (n && combined.includes(normalize(n))) {
        return { coords: jitter(place.coords, place.name, title), label: place.name }
      }
    }
  }
  if (/\bmalaysia\b/i.test(combined)) {
    return { coords: jitter([4.2105, 101.9758], 'Malaysia', title), label: 'Malaysia' }
  }
  return null
}

export const ARTICLE_LIMIT = MAX_ITEMS
