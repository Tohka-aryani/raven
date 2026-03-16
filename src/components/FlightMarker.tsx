import { useMemo } from 'react'
import { Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import type { FlightState } from '../utils/opensky'
import './FlightMarker.css'

function makeIcon(heading: number): L.DivIcon {
  return L.divIcon({
    className: 'flight-marker-pin',
    html: `<span class="flight-marker-plane" style="transform:rotate(${heading}deg)">✈</span>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  })
}

const iconCache = new Map<number, L.DivIcon>()

function getIcon(heading: number | null): L.DivIcon {
  const rounded = Math.round((heading ?? 0) / 5) * 5
  if (iconCache.has(rounded)) return iconCache.get(rounded)!
  const icon = makeIcon(rounded)
  iconCache.set(rounded, icon)
  return icon
}

interface FlightMarkerProps {
  flight: FlightState
}

export function FlightMarker({ flight }: FlightMarkerProps) {
  const icon = useMemo(() => getIcon(flight.trueTrack), [flight.trueTrack])
  const alt = flight.baroAltitude != null ? `${Math.round(flight.baroAltitude)}m` : 'N/A'
  const speed = flight.velocity != null ? `${Math.round(flight.velocity * 3.6)} km/h` : 'N/A'

  return (
    <Marker position={[flight.latitude, flight.longitude]} icon={icon}>
      <Popup className="flight-popup-leaflet" minWidth={220} maxWidth={260}>
        <div className="flight-popup">
          <div className="flight-popup-header">
            <span className="flight-popup-callsign">{flight.callsign || flight.icao24}</span>
            <span className="flight-popup-icao">{flight.icao24}</span>
          </div>
          <div className="flight-popup-row">
            <span>Origin</span>
            <span>{flight.originCountry}</span>
          </div>
          <div className="flight-popup-row">
            <span>Altitude</span>
            <span>{alt}</span>
          </div>
          <div className="flight-popup-row">
            <span>Speed</span>
            <span>{speed}</span>
          </div>
          <div className="flight-popup-row">
            <span>Heading</span>
            <span>{flight.trueTrack != null ? `${Math.round(flight.trueTrack)}°` : 'N/A'}</span>
          </div>
          <div className="flight-popup-row">
            <span>Status</span>
            <span>{flight.onGround ? 'On ground' : 'Airborne'}</span>
          </div>
        </div>
      </Popup>
    </Marker>
  )
}
