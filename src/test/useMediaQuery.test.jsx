import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { act, render, renderHook, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import * as useMediaQueryModule from '../hooks/useMediaQuery'
import AppLayout from '../components/layout/AppLayout'

// Accept both a named export (like `useAuth`) and a default export.
const useMediaQuery = (...args) =>
  (useMediaQueryModule.useMediaQuery ?? useMediaQueryModule.default)(...args)

const authState = vi.hoisted(() => ({ loading: false }))

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ loading: authState.loading }),
}))

vi.mock('../components/common/Header', () => ({
  default: () => <header data-testid="app-header" />,
}))

const originalMatchMedia = window.matchMedia

/**
 * Builds a controllable MediaQueryList. `setMatches` mutates `matches` and
 * notifies every registered `change` listener, simulating a viewport change.
 */
const createControllableMql = (query, initialMatches, { legacy = false } = {}) => {
  const listeners = new Set()

  const mql = {
    matches: initialMatches,
    media: query,
    onchange: null,
    dispatchEvent: vi.fn(),
  }

  if (legacy) {
    mql.addListener = vi.fn((listener) => listeners.add(listener))
    mql.removeListener = vi.fn((listener) => listeners.delete(listener))
  } else {
    mql.addEventListener = vi.fn((type, listener) => {
      if (type === 'change') listeners.add(listener)
    })
    mql.removeEventListener = vi.fn((type, listener) => {
      if (type === 'change') listeners.delete(listener)
    })
  }

  mql.listenerCount = () => listeners.size
  mql.setMatches = (next) => {
    mql.matches = next
    listeners.forEach((listener) => listener({ matches: next, media: query }))
  }

  return mql
}

const installMatchMedia = (mql) => {
  window.matchMedia = vi.fn(() => mql)
}

const setViewportWidthPx = (width) => {
  window.innerWidth = width
}

describe('useMediaQuery', () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia
  })

  describe('initial match state', () => {
    it('returns true when window.matchMedia(query).matches is true', () => {
      installMatchMedia(createControllableMql('(min-width: 40rem)', true))

      const { result } = renderHook(() => useMediaQuery('(min-width: 40rem)'))

      expect(window.matchMedia).toHaveBeenCalledWith('(min-width: 40rem)')
      expect(result.current).toBe(true)
    })

    it('returns false when window.matchMedia(query).matches is false', () => {
      installMatchMedia(createControllableMql('(min-width: 40rem)', false))

      const { result } = renderHook(() => useMediaQuery('(min-width: 40rem)'))

      expect(result.current).toBe(false)
    })

    it('evaluates breakpoint queries in rem against the default desktop viewport (80rem)', () => {
      const { result: tablet } = renderHook(() => useMediaQuery('(min-width: 40rem)'))
      const { result: desktop } = renderHook(() => useMediaQuery('(min-width: 64rem)'))
      const { result: wide } = renderHook(() => useMediaQuery('(min-width: 80rem)'))
      const { result: ultrawide } = renderHook(() => useMediaQuery('(min-width: 120rem)'))

      expect(tablet.current).toBe(true)
      expect(desktop.current).toBe(true)
      expect(wide.current).toBe(true)
      expect(ultrawide.current).toBe(false)
    })

    it('re-subscribes with the new query when the query argument changes', () => {
      const small = createControllableMql('(max-width: 39.9375rem)', true)
      const large = createControllableMql('(min-width: 64rem)', false)
      window.matchMedia = vi.fn((query) => (query === small.media ? small : large))

      const { result, rerender } = renderHook(({ query }) => useMediaQuery(query), {
        initialProps: { query: '(max-width: 39.9375rem)' },
      })
      expect(result.current).toBe(true)

      rerender({ query: '(min-width: 64rem)' })

      expect(result.current).toBe(false)
      expect(small.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function))
      expect(large.addEventListener).toHaveBeenCalledWith('change', expect.any(Function))
    })
  })

  describe('reactive updates', () => {
    it('updates the component when the media query fires a change event', () => {
      const mql = createControllableMql('(min-width: 40rem)', false)
      installMatchMedia(mql)

      const { result } = renderHook(() => useMediaQuery('(min-width: 40rem)'))
      expect(result.current).toBe(false)

      act(() => mql.setMatches(true))
      expect(result.current).toBe(true)

      act(() => mql.setMatches(false))
      expect(result.current).toBe(false)
    })

    it('tracks a viewport crossing < 40rem, >= 40rem and >= 64rem', () => {
      const queries = {
        tablet: createControllableMql('(min-width: 40rem)', false),
        desktop: createControllableMql('(min-width: 64rem)', false),
      }
      window.matchMedia = vi.fn((query) =>
        query === '(min-width: 40rem)' ? queries.tablet : queries.desktop
      )

      const { result } = renderHook(() => ({
        isTabletUp: useMediaQuery('(min-width: 40rem)'),
        isDesktopUp: useMediaQuery('(min-width: 64rem)'),
      }))

      // < 40rem (mobile)
      expect(result.current).toEqual({ isTabletUp: false, isDesktopUp: false })

      // >= 40rem (tablet)
      act(() => queries.tablet.setMatches(true))
      expect(result.current).toEqual({ isTabletUp: true, isDesktopUp: false })

      // >= 64rem (desktop)
      act(() => queries.desktop.setMatches(true))
      expect(result.current).toEqual({ isTabletUp: true, isDesktopUp: true })

      // back to < 40rem
      act(() => {
        queries.desktop.setMatches(false)
        queries.tablet.setMatches(false)
      })
      expect(result.current).toEqual({ isTabletUp: false, isDesktopUp: false })
    })

    it('reacts to the default matchMedia implementation when the viewport width changes', () => {
      setViewportWidthPx(360) // 22.5rem
      const mql = window.matchMedia('(min-width: 40rem)')
      expect(mql.matches).toBe(false)

      const { result } = renderHook(() => useMediaQuery('(min-width: 40rem)'))
      expect(result.current).toBe(false)

      setViewportWidthPx(640) // 40rem
      expect(window.matchMedia('(min-width: 40rem)').matches).toBe(true)
      expect(window.matchMedia('(max-width: 40rem)').matches).toBe(true)
      expect(window.matchMedia('(min-width: 640px)').matches).toBe(true)
      expect(window.matchMedia('(max-width: 639px)').matches).toBe(false)

      const { result: afterResize } = renderHook(() => useMediaQuery('(min-width: 40rem)'))
      expect(afterResize.current).toBe(true)
    })
  })

  describe('listener cleanup', () => {
    it('adds a change listener on mount and removes the same listener on unmount', () => {
      const mql = createControllableMql('(min-width: 40rem)', false)
      installMatchMedia(mql)

      const { unmount } = renderHook(() => useMediaQuery('(min-width: 40rem)'))

      expect(mql.addEventListener).toHaveBeenCalledTimes(1)
      expect(mql.addEventListener).toHaveBeenCalledWith('change', expect.any(Function))
      expect(mql.listenerCount()).toBe(1)

      unmount()

      const registered = mql.addEventListener.mock.calls[0][1]
      expect(mql.removeEventListener).toHaveBeenCalledWith('change', registered)
      expect(mql.listenerCount()).toBe(0)
    })

    it('does not update state after unmount', () => {
      const mql = createControllableMql('(min-width: 40rem)', false)
      installMatchMedia(mql)
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      const { result, unmount } = renderHook(() => useMediaQuery('(min-width: 40rem)'))
      unmount()

      act(() => mql.setMatches(true))

      expect(result.current).toBe(false)
      expect(errorSpy).not.toHaveBeenCalled()
      errorSpy.mockRestore()
    })
  })

  describe('legacy MediaQueryList API', () => {
    it('uses addListener/removeListener when addEventListener is not available', () => {
      const mql = createControllableMql('(min-width: 40rem)', false, { legacy: true })
      installMatchMedia(mql)

      const { result, unmount } = renderHook(() => useMediaQuery('(min-width: 40rem)'))

      expect(mql.addListener).toHaveBeenCalledTimes(1)
      expect(mql.listenerCount()).toBe(1)
      expect(result.current).toBe(false)

      act(() => mql.setMatches(true))
      expect(result.current).toBe(true)

      unmount()

      const registered = mql.addListener.mock.calls[0][0]
      expect(mql.removeListener).toHaveBeenCalledWith(registered)
      expect(mql.listenerCount()).toBe(0)
    })
  })

  describe('safe fallbacks', () => {
    it('returns false by default when window.matchMedia is undefined', () => {
      window.matchMedia = undefined

      const { result } = renderHook(() => useMediaQuery('(min-width: 40rem)'))

      expect(result.current).toBe(false)
    })

    it('returns the custom defaultValue when window.matchMedia is undefined', () => {
      window.matchMedia = undefined

      const { result } = renderHook(() => useMediaQuery('(min-width: 40rem)', true))

      expect(result.current).toBe(true)
    })

    it('does not throw and returns defaultValue when matchMedia returns null', () => {
      window.matchMedia = vi.fn(() => null)

      const { result: fallbackFalse } = renderHook(() => useMediaQuery('(min-width: 40rem)'))
      const { result: fallbackTrue } = renderHook(() =>
        useMediaQuery('(min-width: 40rem)', true)
      )

      expect(fallbackFalse.current).toBe(false)
      expect(fallbackTrue.current).toBe(true)
    })

    it('does not throw and returns defaultValue when matchMedia returns an incomplete object', () => {
      window.matchMedia = vi.fn(() => ({}))

      const { result: fallbackFalse, unmount } = renderHook(() =>
        useMediaQuery('(min-width: 40rem)')
      )
      const { result: fallbackTrue } = renderHook(() =>
        useMediaQuery('(min-width: 40rem)', true)
      )

      expect(fallbackFalse.current).toBe(false)
      expect(fallbackTrue.current).toBe(true)
      expect(() => unmount()).not.toThrow()
    })

    it('does not throw when matchMedia itself throws', () => {
      window.matchMedia = vi.fn(() => {
        throw new Error('matchMedia not supported')
      })

      const { result } = renderHook(() => useMediaQuery('(min-width: 40rem)', true))

      expect(result.current).toBe(true)
    })
  })
})

describe('AppLayout main content container', () => {
  const renderLayoutAt = (path) =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/login" element={<div>Tela login</div>} />
            <Route path="/register" element={<div>Tela cadastro</div>} />
            <Route path="/forgot-password" element={<div>Tela recuperar senha</div>} />
            <Route path="/dashboard" element={<div>Tela dashboard</div>} />
            <Route path="/transactions" element={<div>Tela transações</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    )

  beforeEach(() => {
    authState.loading = false
  })

  it.each([
    ['/dashboard', 'Tela dashboard'],
    ['/transactions', 'Tela transações'],
  ])('renders a <main> container with the routed content on authenticated route %s', (path, text) => {
    renderLayoutAt(path)

    const main = screen.getByRole('main')
    expect(main).toBeInTheDocument()
    expect(main).toContainElement(screen.getByText(text))
    expect(screen.getByTestId('app-header')).toBeInTheDocument()
  })

  it.each([
    ['/login', 'Tela login'],
    ['/register', 'Tela cadastro'],
    ['/forgot-password', 'Tela recuperar senha'],
  ])('renders a plain <main> container on auth route %s', (path, text) => {
    renderLayoutAt(path)

    const main = screen.getByRole('main')
    expect(main).toContainElement(screen.getByText(text))
    expect(main).toHaveClass('main-content')
  })

  it('uses a different main container class for authenticated routes than for auth routes', () => {
    const { unmount } = renderLayoutAt('/login')
    const authMainClass = screen.getByRole('main').className
    unmount()

    renderLayoutAt('/dashboard')
    const appMainClass = screen.getByRole('main').className

    expect(appMainClass).not.toBe('')
    expect(appMainClass).not.toBe(authMainClass)
  })

  it('does not render the main container while auth is loading', () => {
    authState.loading = true

    renderLayoutAt('/dashboard')

    expect(screen.queryByRole('main')).not.toBeInTheDocument()
  })
})
