import { useSyncExternalStore } from 'react'

function useMediaQuery(query) {
  const media = query
  return useSyncExternalStore((callback) => {
    media.addEventListener('change', callback)
    return () => media.removeEventListener('change', callback)
  }, () => media.matches)
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const tallViewport = window.matchMedia('(min-height: 540px)')

export function useReducedMotion() {
  return useMediaQuery(reducedMotion)
}

export function useTallViewport() {
  return useMediaQuery(tallViewport)
}
