import { useState, useMemo } from 'react'
import { OSMMap } from './components/OSMMap'
import { CollapsibleLegend } from './components/CollapsibleLegend'
import { NewsTicker } from './components/NewsTicker'
import { useRssArticles } from './hooks/useRssArticles'
import { useFlightData } from './hooks/useFlightData'
import type { Severity } from './utils/classify'
import './App.css'

function App() {
  const [legendCollapsed, setLegendCollapsed] = useState(false)
  const [activeSeverity, setActiveSeverity] = useState<Set<Severity>>(new Set())
  const [activeOverlay, setActiveOverlay] = useState('people')
  const { pins, loading, error, reload } = useRssArticles()

  const showFlights = activeOverlay === 'aircraft'
  const { flights, loading: flightsLoading, error: flightsError } = useFlightData(showFlights)

  const filteredPins = useMemo(() => {
    if (activeSeverity.size === 0) return pins
    return pins.filter((p) => activeSeverity.has(p.severity))
  }, [pins, activeSeverity])

  const toggleSeverity = (id: Severity) => {
    setActiveSeverity((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const statusMessage = (() => {
    if (error) return null
    if (loading && pins.length === 0) return 'Loading RSS feeds…'
    if (loading && pins.length > 0) return `${pins.length} articles loaded…`
    if (showFlights && flightsLoading && flights.length === 0) return 'Loading flight data…'
    return null
  })()

  return (
    <div className="app">
      <div className="map-view">
        {error && (
          <div className="map-status map-status--error">
            {error} <button type="button" onClick={reload}>Retry</button>
          </div>
        )}
        {flightsError && (
          <div className="map-status map-status--error">
            Flights: {flightsError}
          </div>
        )}
        {statusMessage && (
          <div className="map-status map-status--loading">{statusMessage}</div>
        )}
        <OSMMap
          pins={filteredPins}
          flights={showFlights ? flights : []}
        />
      </div>
      <div className={`legend-wrap ${legendCollapsed ? 'legend-wrap--collapsed' : ''}`}>
        <button
          type="button"
          className="legend-toggle"
          onClick={() => setLegendCollapsed((c) => !c)}
          aria-label={legendCollapsed ? 'Expand legend' : 'Collapse legend'}
          title={legendCollapsed ? 'Expand legend' : 'Collapse legend'}
        >
          {legendCollapsed ? '◀' : '▶'}
        </button>
        {!legendCollapsed && (
          <CollapsibleLegend
            pins={filteredPins}
            activeSeverity={activeSeverity}
            onToggleSeverity={toggleSeverity}
            activeOverlay={activeOverlay}
            onOverlayChange={setActiveOverlay}
            flightCount={showFlights ? flights.length : 0}
          />
        )}
      </div>
      <NewsTicker pins={filteredPins} />
    </div>
  )
}

export default App
