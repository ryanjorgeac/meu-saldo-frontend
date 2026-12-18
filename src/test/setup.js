import '@testing-library/jest-dom'
import { beforeEach } from 'vitest'

// Desktop (80rem) is the default viewport for existing tests.
const DEFAULT_VIEWPORT_WIDTH_PX = 1280
const ROOT_FONT_SIZE_PX = 16

const toPx = (value, unit) => (unit === 'rem' ? value * ROOT_FONT_SIZE_PX : value)

const evaluateCondition = (condition) => {
  const match = condition
    .trim()
    .match(/^\(\s*(min|max)-width\s*:\s*(-?\d*\.?\d+)\s*(rem|px)\s*\)$/i)

  if (!match) return false

  const [, bound, rawValue, unit] = match
  const limit = toPx(parseFloat(rawValue), unit.toLowerCase())

  return bound.toLowerCase() === 'min'
    ? window.innerWidth >= limit
    : window.innerWidth <= limit
}

const evaluateQuery = (query) =>
  String(query)
    .split(/\s+and\s+/i)
    .every(evaluateCondition)

const createMatchMedia = () => (query) => {
  const listeners = new Set()

  const mql = {
    media: String(query),
    onchange: null,
    addEventListener: (type, listener) => {
      if (type === 'change' && typeof listener === 'function') listeners.add(listener)
    },
    removeEventListener: (type, listener) => {
      if (type === 'change') listeners.delete(listener)
    },
    addListener: (listener) => {
      if (typeof listener === 'function') listeners.add(listener)
    },
    removeListener: (listener) => {
      listeners.delete(listener)
    },
    dispatchEvent: (event) => {
      listeners.forEach((listener) => listener(event))
      if (typeof mql.onchange === 'function') mql.onchange(event)
      return true
    },
  }

  Object.defineProperty(mql, 'matches', {
    get: () => evaluateQuery(query),
    enumerable: true,
  })

  return mql
}

// Reinstalled before every test so a test that overrides it never leaks.
beforeEach(() => {
  window.innerWidth = DEFAULT_VIEWPORT_WIDTH_PX
  window.matchMedia = createMatchMedia()
})

if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  window.matchMedia = createMatchMedia()
}

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}
