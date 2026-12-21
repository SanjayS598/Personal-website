import { useEffect, useRef } from 'react'

export default function FlightField({ reduced, onStatus, onOpeningChange, journey }) {
  const host = useRef(null)

  useEffect(() => {
    if (reduced || !window.ResizeObserver) {
      onStatus('fallback')
      return
    }

    onStatus('loading')
    onOpeningChange(false)
    const target = host.current
    let cancelled = false
    let renderer

    function stop() {
      cancelled = true
      window.clearTimeout(deadline)
      renderer?.dispose()
      renderer = null
    }

    function fallback() {
      stop()
      onStatus('fallback')
    }

    const deadline = window.setTimeout(fallback, 6000)
    import('./flightField.js').then(({ mountFlightField }) => {
      if (cancelled) return
      renderer = mountFlightField(target, {
        journey,
        onReady(ready) {
          window.clearTimeout(deadline)
          if (!cancelled) onStatus(ready ? 'ready' : 'fallback')
        },
        onOpeningComplete() {
          if (!cancelled) onOpeningChange(true)
        },
      })
      if (!renderer) fallback()
    }).catch(() => {
      if (!cancelled) fallback()
    })

    return stop
  }, [journey, onOpeningChange, onStatus, reduced])

  return <div className="flight-field" aria-hidden="true"><div className="field-canvas" ref={host} /></div>
}
