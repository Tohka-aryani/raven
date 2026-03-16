import { useState } from 'react'
import type { ArticlePin } from '../types/article'
import type { Category, Severity } from '../utils/classify'
import { CATEGORY_COLORS, SEVERITY_COLORS } from '../utils/classify'
import './CollapsibleLegend.css'

const OVERLAY_ICONS = [
  { id: 'people', label: 'People', icon: PeopleIcon },
  { id: 'aircraft', label: 'Aircraft', icon: AircraftIcon },
  { id: 'vessel', label: 'Vessel', icon: VesselIcon },
  { id: 'economic', label: 'Economic', icon: EconomicIcon },
  { id: 'signals', label: 'Signals', icon: SignalsIcon },
  { id: 'media', label: 'Media', icon: MediaIcon },
]

const CATEGORY_ORDER: Category[] = ['conflict', 'political', 'humanitarian', 'economic', 'disaster']
const CATEGORY_LABELS: Record<Category, string> = {
  conflict: 'Conflict',
  political: 'Political',
  humanitarian: 'Humanitarian',
  economic: 'Economic',
  disaster: 'Disaster',
}

const SEVERITY_LEVELS: { id: Severity; label: string }[] = [
  { id: 's1', label: 'S1' },
  { id: 's2', label: 'S2' },
  { id: 's3', label: 'S3' },
  { id: 's4', label: 'S4' },
  { id: 's5', label: 'S5' },
]

interface CollapsibleLegendProps {
  pins?: ArticlePin[]
  activeSeverity: Set<Severity>
  onToggleSeverity: (id: Severity) => void
  activeOverlay: string
  onOverlayChange: (id: string) => void
  flightCount?: number
}

export function CollapsibleLegend({ pins = [], activeSeverity, onToggleSeverity, activeOverlay, onOverlayChange, flightCount = 0 }: CollapsibleLegendProps) {
  const [overlaysOpen, setOverlaysOpen] = useState(true)
  const [categoriesOpen, setCategoriesOpen] = useState(true)
  const [severityOpen, setSeverityOpen] = useState(true)
  const [mapOptionsOpen, setMapOptionsOpen] = useState(false)

  const categoryCounts: Record<Category, number> = { conflict: 0, political: 0, humanitarian: 0, economic: 0, disaster: 0 }
  for (const pin of pins) categoryCounts[pin.category]++

  return (
    <div className="collapsible-legend">
      <div className="legend-section">
        <button
          type="button"
          className="legend-section-header"
          onClick={() => setOverlaysOpen((o) => !o)}
          aria-expanded={overlaysOpen}
        >
          <span>OVERLAYS</span>
          <span className="legend-chevron">{overlaysOpen ? '▼' : '▶'}</span>
        </button>
        {overlaysOpen && (
          <div className="legend-section-content overlays-grid">
            {OVERLAY_ICONS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`overlay-btn ${activeOverlay === id ? 'overlay-btn--active' : ''}`}
                onClick={() => onOverlayChange(id)}
                title={label}
              >
                <Icon />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="legend-section">
        <button
          type="button"
          className="legend-section-header"
          onClick={() => setCategoriesOpen((o) => !o)}
          aria-expanded={categoriesOpen}
        >
          <span>CATEGORIES</span>
          <span className="legend-chevron">{categoriesOpen ? '▼' : '▶'}</span>
        </button>
        {categoriesOpen && (
          <ul className="legend-section-content categories-list">
            {CATEGORY_ORDER.map((cat) => (
              <li key={cat} className="category-item">
                <span className="category-dot" style={{ background: CATEGORY_COLORS[cat] }} />
                <span className="category-label">{CATEGORY_LABELS[cat]}</span>
                <span className="category-count">{categoryCounts[cat]}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="legend-section">
        <button
          type="button"
          className="legend-section-header"
          onClick={() => setSeverityOpen((o) => !o)}
          aria-expanded={severityOpen}
        >
          <span>SEVERITY</span>
          <span className="legend-chevron">{severityOpen ? '▼' : '▶'}</span>
        </button>
        {severityOpen && (
          <div className="legend-section-content severity-section">
            <p className="severity-hint">
              {activeSeverity.size === 0 ? 'Showing all' : `Filtering ${activeSeverity.size} level${activeSeverity.size > 1 ? 's' : ''}`}
            </p>
            <div className="severity-row">
              {SEVERITY_LEVELS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  className={`severity-btn ${activeSeverity.has(id) ? 'severity-btn--selected' : ''}`}
                  style={{ background: SEVERITY_COLORS[id] }}
                  onClick={() => onToggleSeverity(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="legend-section">
        <button
          type="button"
          className="legend-section-header"
          onClick={() => setMapOptionsOpen((o) => !o)}
          aria-expanded={mapOptionsOpen}
        >
          <span>MAP OPTIONS</span>
          <span className="legend-chevron">{mapOptionsOpen ? '▼' : '▶'}</span>
        </button>
        {mapOptionsOpen && (
          <div className="legend-section-content map-options-content">
            <p className="map-options-placeholder">Map settings (coming soon)</p>
          </div>
        )}
      </div>

      <footer className="legend-footer">
        <span className="legend-total">{pins.length} articles on map</span>
        {activeOverlay === 'aircraft' && flightCount > 0 && (
          <span className="legend-total"> · {flightCount} flights live</span>
        )}
      </footer>
    </div>
  )
}

function PeopleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="7" r="2.5" />
      <circle cx="15" cy="7" r="2.5" />
      <path d="M5 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" />
    </svg>
  )
}

function AircraftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 12l4 2 6-6 6 6 4-2L12 2z" />
    </svg>
  )
}

function VesselIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 18c2 0 4-1 6-2s4-2 6-2 4 1 6 2 4 2 6 2" />
      <path d="M2 14c2 0 4-1 6-2s4-2 6-2 4 1 6 2 4 2 6 2" />
      <path d="M2 10h20v6H2z" />
      <path d="M4 10V6l8-4 8 4v4" />
    </svg>
  )
}

function EconomicIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  )
}

function SignalsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h2M12 5v2M19 12h2M12 19v2" />
      <path d="M9 9l2 2M15 15l2 2M15 9l-2 2M9 15l2-2" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}

function MediaIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M10 9l5 3-5 3V9z" />
    </svg>
  )
}
