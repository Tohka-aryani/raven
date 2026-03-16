import { useState, useEffect, useCallback, useRef } from 'react'
import { fetchFlightStates, type FlightState } from '../utils/opensky'

const POLL_INTERVAL = 15_000

export function useFlightData(enabled: boolean) {
  const [flights, setFlights] = useState<FlightState[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const states = await fetchFlightStates()
      setFlights(states)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch flights')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!enabled) {
      setFlights([])
      return
    }

    load()
    timerRef.current = setInterval(load, POLL_INTERVAL)
    return () => clearInterval(timerRef.current)
  }, [enabled, load])

  return { flights, loading, error }
}
