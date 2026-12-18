import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Header from '../components/common/Header'
import AuthContext from '../context/AuthContext'

const mockLogout = vi.fn()

// Geometry (in px) reported by the mocked getBoundingClientRect.
const defaultGeometry = () => ({
  nav: { left: 100, width: 400 },
  'Categorias': { left: 110, width: 180 },
  'Transações': { left: 300, width: 190 },
})

let geometry

const makeRect = ({ left, width }) => ({
  left,
  width,
  right: left + width,
  x: left,
  y: 0,
  top: 0,
  bottom: 40,
  height: 40,
  toJSON() {},
})

const installGeometryMock = () =>
  vi
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockImplementation(function () {
      if (this.classList.contains('nav-buttons')) return makeRect(geometry.nav)
      if (this.classList.contains('nav-link')) {
        return makeRect(geometry[this.textContent.trim()])
      }
      return makeRect({ left: 0, width: 0 })
    })

// Controllable ResizeObserver double that records instances and spies on prototype methods.
let observerInstances

const installResizeObserverMock = () => {
  observerInstances = []

  class MockResizeObserver {
    constructor(callback) {
      this.callback = callback
      this.observed = []
      observerInstances.push(this)
    }
    trigger() {
      this.callback([], this)
    }
  }

  MockResizeObserver.prototype.observe = vi.fn(function (target) {
    this.observed.push(target)
  })
  MockResizeObserver.prototype.unobserve = vi.fn()
  MockResizeObserver.prototype.disconnect = vi.fn()

  vi.stubGlobal('ResizeObserver', MockResizeObserver)
  return MockResizeObserver
}

const renderHeader = (initialPath = '/categories') =>
  render(
    <AuthContext.Provider value={{ logout: mockLogout }}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Header />
      </MemoryRouter>
    </AuthContext.Provider>
  )

const getIndicator = (container) => container.querySelector('.active-indicator')

describe('Header', () => {
  let ResizeObserverMock

  beforeEach(() => {
    mockLogout.mockClear()
    geometry = defaultGeometry()
    installGeometryMock()
    ResizeObserverMock = installResizeObserverMock()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  describe('rendering', () => {
    it('renders brand title, navigation links and profile dropdown trigger', () => {
      renderHeader()

      expect(screen.getByRole('heading', { name: 'Meu Saldo' })).toBeInTheDocument()

      const categories = screen.getByRole('link', { name: 'Categorias' })
      const transactions = screen.getByRole('link', { name: 'Transações' })
      expect(categories).toHaveAttribute('href', '/categories')
      expect(transactions).toHaveAttribute('href', '/transactions')

      expect(screen.getByAltText('user-icon')).toBeInTheDocument()
      expect(screen.queryByText('Sair')).not.toBeInTheDocument()
    })
  })

  describe('active link and indicator', () => {
    it('marks the current route link as active and positions the indicator on it', () => {
      const { container } = renderHeader('/categories')

      expect(screen.getByRole('link', { name: 'Categorias' })).toHaveClass('active')
      expect(screen.getByRole('link', { name: 'Transações' })).not.toHaveClass('active')

      const indicator = getIndicator(container)
      expect(indicator.style.left).toBe('10px') // 110 - 100
      expect(indicator.style.width).toBe('180px')
      expect(indicator.style.opacity).toBe('1')
    })

    it('updates active class and indicator when navigating between Categorias and Transações', async () => {
      const user = userEvent.setup()
      const { container } = renderHeader('/categories')
      const indicator = getIndicator(container)

      await user.click(screen.getByRole('link', { name: 'Transações' }))

      expect(screen.getByRole('link', { name: 'Transações' })).toHaveClass('active')
      expect(screen.getByRole('link', { name: 'Categorias' })).not.toHaveClass('active')
      expect(indicator.style.left).toBe('200px') // 300 - 100
      expect(indicator.style.width).toBe('190px')
      expect(indicator.style.opacity).toBe('1')

      await user.click(screen.getByRole('link', { name: 'Categorias' }))

      expect(screen.getByRole('link', { name: 'Categorias' })).toHaveClass('active')
      expect(screen.getByRole('link', { name: 'Transações' })).not.toHaveClass('active')
      expect(indicator.style.left).toBe('10px')
      expect(indicator.style.width).toBe('180px')
      expect(indicator.style.opacity).toBe('1')
    })
  })

  describe('ResizeObserver synchronization', () => {
    it('instantiates a ResizeObserver and observes the nav container on mount', () => {
      const { container } = renderHeader()

      expect(observerInstances).toHaveLength(1)
      const nav = container.querySelector('nav.nav-buttons')
      expect(nav).not.toBeNull()
      expect(ResizeObserverMock.prototype.observe).toHaveBeenCalledTimes(1)
      expect(observerInstances[0].observed).toEqual([nav])
    })

    it('recalculates indicator left and width when the observer callback fires after a layout change', () => {
      const { container } = renderHeader('/categories')
      const indicator = getIndicator(container)

      expect(indicator.style.left).toBe('10px')
      expect(indicator.style.width).toBe('180px')

      // Simulate a rotation / resize: nav shifts and links get narrower.
      geometry = {
        nav: { left: 20, width: 320 },
        'Categorias': { left: 28, width: 150 },
        'Transações': { left: 178, width: 150 },
      }

      expect(observerInstances).toHaveLength(1)
      act(() => {
        observerInstances[0].trigger()
      })

      expect(indicator.style.left).toBe('8px') // 28 - 20
      expect(indicator.style.width).toBe('150px')
      expect(indicator.style.opacity).toBe('1')
    })

    it('keeps tracking the newly active link after navigation and a later resize', async () => {
      const user = userEvent.setup()
      const { container } = renderHeader('/categories')
      const indicator = getIndicator(container)

      await user.click(screen.getByRole('link', { name: 'Transações' }))
      expect(indicator.style.left).toBe('200px')

      geometry = {
        nav: { left: 0, width: 360 },
        'Categorias': { left: 0, width: 180 },
        'Transações': { left: 180, width: 180 },
      }

      act(() => {
        observerInstances[observerInstances.length - 1].trigger()
      })

      expect(indicator.style.left).toBe('180px')
      expect(indicator.style.width).toBe('180px')
      expect(indicator.style.opacity).toBe('1')
    })

    it('disconnects the ResizeObserver on unmount', () => {
      const { unmount } = renderHeader()

      expect(ResizeObserverMock.prototype.disconnect).not.toHaveBeenCalled()

      unmount()

      expect(ResizeObserverMock.prototype.disconnect).toHaveBeenCalled()
    })
  })

  describe('profile DropDown', () => {
    it('opens the menu with the "Sair" button when the profile trigger is clicked', async () => {
      const user = userEvent.setup()
      renderHeader()

      expect(screen.queryByRole('button', { name: /Sair/ })).not.toBeInTheDocument()

      await user.click(screen.getByAltText('user-icon'))

      expect(screen.getByRole('button', { name: /Sair/ })).toBeInTheDocument()
    })

    it('calls logout and closes the menu when "Sair" is clicked', async () => {
      const user = userEvent.setup()
      renderHeader()

      await user.click(screen.getByAltText('user-icon'))
      await user.click(screen.getByRole('button', { name: /Sair/ }))

      expect(mockLogout).toHaveBeenCalledTimes(1)
      expect(screen.queryByRole('button', { name: /Sair/ })).not.toBeInTheDocument()
    })

    it('closes the open menu when clicking outside the dropdown', async () => {
      const user = userEvent.setup()
      renderHeader()

      await user.click(screen.getByAltText('user-icon'))
      expect(screen.getByRole('button', { name: /Sair/ })).toBeInTheDocument()

      await user.click(document.body)

      expect(screen.queryByRole('button', { name: /Sair/ })).not.toBeInTheDocument()
      expect(mockLogout).not.toHaveBeenCalled()
    })

    it('keeps the menu open when clicking inside the dropdown container', async () => {
      const user = userEvent.setup()
      const { container } = renderHeader()

      await user.click(screen.getByAltText('user-icon'))
      await user.click(container.querySelector('.dropdown-menu'))

      expect(screen.getByRole('button', { name: /Sair/ })).toBeInTheDocument()
    })
  })
})
