import { MapContainer, TileLayer, ZoomControl } from 'react-leaflet'
import type { ArticlePin } from '../types/article'
import type { FlightState } from '../utils/opensky'
import { ArticleMarker } from './ArticleMarker'
import { FlightMarker } from './FlightMarker'
import 'leaflet/dist/leaflet.css'
import './OSMMap.css'

const MALAYSIA_CENTER: [number, number] = [5.9765, 106.0267]
const DEFAULT_ZOOM = 5

interface OSMMapProps {
  pins?: ArticlePin[]
  flights?: FlightState[]
}

export function OSMMap({ pins = [], flights = [] }: OSMMapProps) {
  return (
    <div className="raven-map-wrapper">
      <MapContainer
        center={MALAYSIA_CENTER}
        zoom={DEFAULT_ZOOM}
        className="raven-map"
        zoomControl={false}
        scrollWheelZoom={true}
      >
        <ZoomControl position="bottomright" />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png"
        />
        {pins.map((article) => (
          <ArticleMarker key={article.id} article={article} />
        ))}
        {flights.map((f) => (
          <FlightMarker key={f.icao24} flight={f} />
        ))}
      </MapContainer>
    </div>
  )
}
