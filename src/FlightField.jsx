import { useEffect, useRef, useState } from 'react'

export default function FlightField({ reduced, onAvailability, journey }) {
  const host = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (reduced || !window.ResizeObserver) return
    const target = host.current
    let cancelled = false
    let renderer
    import('./flightField.js').then(({ mountFlightField }) => {
      if (cancelled) return
      renderer = mountFlightField(target, { onReady: setReady, journey })
      setReady(Boolean(renderer))
    }).catch(() => {
      if (!cancelled) setReady(false)
    })
    return () => {
      cancelled = true
      renderer?.dispose()
      setReady(false)
    }
  }, [journey, reduced])

  useEffect(() => {
    onAvailability(ready)
  }, [onAvailability, ready])

  return <div className="flight-field" aria-hidden="true"><div className="field-canvas" ref={host} /></div>
}
