// OpenSky Network API — live flight state vectors
// Docs: https://openskynetwork.github.io/opensky-api/rest.html
//
// CORS: OpenSky doesn't allow browser-origin requests, so:
//   - In dev: Vite proxy at /api/opensky → opensky-network.org/api
//   - In prod: fallback CORS proxy

const DEV_PROXY = '/api/opensky'
const PROD_PROXY = 'https://api.allorigins.win/raw?url='
const OPENSKY_BASE = 'https://opensky-network.org/api'

// ASEAN bounding box
const ASEAN_BOUNDS = {
  lamin: -10,
  lamax: 22,
  lomin: 92,
  lomax: 141,
}

export interface FlightState {
  icao24: string
  callsign: string
  originCountry: string
  longitude: number
  latitude: number
  baroAltitude: number | null
  onGround: boolean
  velocity: number | null
  trueTrack: number | null
}

function buildQueryString(): string {
  return new URLSearchParams({
    lamin: ASEAN_BOUNDS.lamin.toString(),
    lamax: ASEAN_BOUNDS.lamax.toString(),
    lomin: ASEAN_BOUNDS.lomin.toString(),
    lomax: ASEAN_BOUNDS.lomax.toString(),
  }).toString()
}

function getAuthHeaders(): Record<string, string> {
  const id = import.meta.env.VITE_OPENSKY_CLIENT_ID
  const secret = import.meta.env.VITE_OPENSKY_CLIENT_SECRET
  if (!id || !secret) return {}
  return { Authorization: 'Basic ' + btoa(`${id}:${secret}`) }
}

async function fetchViaDevProxy(qs: string, withAuth: boolean): Promise<Response> {
  const headers: Record<string, string> = withAuth ? getAuthHeaders() : {}
  return fetch(`${DEV_PROXY}/states/all?${qs}`, {
    headers,
    signal: AbortSignal.timeout(20000),
  })
}

async function fetchViaCorsProxy(qs: string): Promise<Response> {
  const target = encodeURIComponent(`${OPENSKY_BASE}/states/all?${qs}`)
  return fetch(`${PROD_PROXY}${target}`, {
    signal: AbortSignal.timeout(20000),
  })
}

export async function fetchFlightStates(): Promise<FlightState[]> {
  const qs = buildQueryString()
  let res: Response

  if (import.meta.env.DEV) {
    // Try with auth first; if 401/403, retry anonymous
    res = await fetchViaDevProxy(qs, true)
    if (res.status === 401 || res.status === 403) {
      res = await fetchViaDevProxy(qs, false)
    }
  } else {
    res = await fetchViaCorsProxy(qs)
  }

  if (!res.ok) {
    throw new Error(`OpenSky API error: ${res.status}`)
  }

  const data = await res.json()
  if (!data.states) return []

  return (data.states as unknown[][]).map(parseState).filter((s): s is FlightState => s !== null)
}

function parseState(row: unknown[]): FlightState | null {
  const lat = row[6] as number | null
  const lng = row[5] as number | null
  if (lat == null || lng == null) return null

  return {
    icao24: (row[0] as string) ?? '',
    callsign: ((row[1] as string) ?? '').trim(),
    originCountry: (row[2] as string) ?? '',
    longitude: lng,
    latitude: lat,
    baroAltitude: row[7] as number | null,
    onGround: (row[8] as boolean) ?? false,
    velocity: row[9] as number | null,
    trueTrack: row[10] as number | null,
  }
}
