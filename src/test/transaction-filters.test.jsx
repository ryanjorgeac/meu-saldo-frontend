import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TransactionsProvider } from '../context/TransactionsContext'
import Transactions from '../pages/transactions/Transactions'

const serviceMocks = vi.hoisted(() => ({
  mockGetCategories: vi.fn(),
  mockGetTransactions: vi.fn(),
  mockGetCommitments: vi.fn(),
}))

vi.mock('../services', () => ({
  categoryService: {
    getCategories: serviceMocks.mockGetCategories,
  },
  transactionService: {
    getTransactions: serviceMocks.mockGetTransactions,
    createTransaction: vi.fn(),
    updateTransaction: vi.fn(),
    deleteTransaction: vi.fn(),
  },
  commitmentService: {
    getCommitments: serviceMocks.mockGetCommitments,
    createCommitment: vi.fn(),
    updateCommitment: vi.fn(),
    deleteCommitment: vi.fn(),
    logCommitment: vi.fn(),
  },
}))

const MOBILE_WIDTH_PX = 360 // < 40rem
const DESKTOP_WIDTH_PX = 1024 // >= 40rem

const categories = [
  { id: 'cat-1', name: 'Moradia', color: null },
  { id: 'cat-2', name: 'Lazer', color: null },
]

const transactionsResponse = {
  data: [
    {
      id: 'tx-1',
      description: 'Café da manhã',
      amount: '10,00',
      type: 'EXPENSE',
      categoryId: 'cat-2',
      date: '2026-06-10T12:00:00.000Z',
    },
    {
      id: 'tx-2',
      description: 'Mercado do bairro',
      amount: '150,50',
      type: 'EXPENSE',
      categoryId: 'cat-1',
      date: '2026-06-18T12:00:00.000Z',
    },
    {
      id: 'tx-3',
      description: 'Aluguel do apartamento',
      amount: '500,00',
      type: 'EXPENSE',
      categoryId: 'cat-1',
      date: '2026-06-20T12:00:00.000Z',
    },
  ],
  total: 3,
  page: 1,
  limit: 100,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
}

const setViewport = (width) => {
  window.innerWidth = width
}

const renderTransactions = async () => {
  render(
    <TransactionsProvider>
      <Transactions />
    </TransactionsProvider>
  )

  await screen.findByText('Mercado do bairro')
}

const getFiltersToggle = () => screen.getByRole('button', { name: /^filtros/i })

const getCategoryContainer = () => document.querySelector('.category-select-container')

// A control counts as "hidden" when it is either not rendered or not visible.
const expectHidden = (element) => {
  if (element) {
    expect(element).not.toBeVisible()
  } else {
    expect(element).toBeNull()
  }
}

const expectAdvancedFiltersHidden = () => {
  expectHidden(screen.queryByPlaceholderText('Data início'))
  expectHidden(screen.queryByPlaceholderText('Data fim'))
  expectHidden(screen.queryByPlaceholderText('Mín. R$'))
  expectHidden(screen.queryByPlaceholderText('Máx. R$'))
  expectHidden(getCategoryContainer())
}

const expectAdvancedFiltersVisible = () => {
  expect(screen.getByPlaceholderText('Data início')).toBeVisible()
  expect(screen.getByPlaceholderText('Data fim')).toBeVisible()
  expect(screen.getByPlaceholderText('Mín. R$')).toBeVisible()
  expect(screen.getByPlaceholderText('Máx. R$')).toBeVisible()
  expect(getCategoryContainer()).not.toBeNull()
  expect(getCategoryContainer()).toBeVisible()
  expect(within(getCategoryContainer()).getByText('Categoria')).toBeVisible()
}

describe('Transaction filters bar (responsive)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    serviceMocks.mockGetCategories.mockResolvedValue(categories)
    serviceMocks.mockGetTransactions.mockResolvedValue(transactionsResponse)
    serviceMocks.mockGetCommitments.mockResolvedValue([])
  })

  describe('mobile viewport (< 40rem)', () => {
    beforeEach(() => setViewport(MOBILE_WIDTH_PX))

    it('keeps the search field visible and collapses advanced filters behind the toggle', async () => {
      await renderTransactions()

      expect(screen.getByPlaceholderText('Buscar transação')).toBeVisible()

      const toggle = getFiltersToggle()
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
      expectAdvancedFiltersHidden()
    })

    it('expands and collapses the advanced filters panel with the toggle button', async () => {
      const user = userEvent.setup()
      await renderTransactions()

      await user.click(getFiltersToggle())

      expect(getFiltersToggle()).toHaveAttribute('aria-expanded', 'true')
      expectAdvancedFiltersVisible()
      expect(screen.getByPlaceholderText('Buscar transação')).toBeVisible()

      await user.click(getFiltersToggle())

      expect(getFiltersToggle()).toHaveAttribute('aria-expanded', 'false')
      expectAdvancedFiltersHidden()
      expect(screen.getByPlaceholderText('Buscar transação')).toBeVisible()
    })

    it('shows the active filters counter and filters the list by min/max amount', async () => {
      const user = userEvent.setup()
      await renderTransactions()

      expect(screen.queryByTestId('active-filters-badge')).toBeNull()

      await user.click(getFiltersToggle())

      await user.type(screen.getByPlaceholderText('Mín. R$'), '5000')
      await user.type(screen.getByPlaceholderText('Máx. R$'), '20000')

      expect(screen.getByPlaceholderText('Mín. R$')).toHaveValue('50,00')
      expect(screen.getByPlaceholderText('Máx. R$')).toHaveValue('200,00')

      expect(screen.getByText('Mercado do bairro')).toBeInTheDocument()
      expect(screen.queryByText('Café da manhã')).not.toBeInTheDocument()
      expect(screen.queryByText('Aluguel do apartamento')).not.toBeInTheDocument()

      const badge = screen.getByTestId('active-filters-badge')
      expect(badge).toHaveTextContent('2')
      expect(getFiltersToggle()).toContainElement(badge)
    })

    it('clears every advanced filter with the "Limpar filtros" action', async () => {
      const user = userEvent.setup()
      await renderTransactions()

      await user.click(getFiltersToggle())

      // Category
      await user.click(document.querySelector('.category-select__control'))
      const option = Array.from(document.querySelectorAll('.category-select__option')).find(
        (element) => element.textContent === 'Moradia'
      )
      expect(option).toBeTruthy()
      await user.click(option)

      // Dates
      await user.type(screen.getByPlaceholderText('Data início'), '01/01/2020')
      await user.type(screen.getByPlaceholderText('Data fim'), '31/12/2026')

      // Amounts
      await user.type(screen.getByPlaceholderText('Mín. R$'), '5000')
      await user.type(screen.getByPlaceholderText('Máx. R$'), '20000')

      expect(screen.getByTestId('active-filters-badge')).toHaveTextContent('5')
      expect(screen.getByText('Mercado do bairro')).toBeInTheDocument()
      expect(screen.queryByText('Aluguel do apartamento')).not.toBeInTheDocument()
      expect(screen.queryByText('Café da manhã')).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: /limpar filtros/i }))

      await waitFor(() => expect(screen.queryByTestId('active-filters-badge')).toBeNull())

      expect(screen.getByPlaceholderText('Data início')).toHaveValue('')
      expect(screen.getByPlaceholderText('Data fim')).toHaveValue('')
      expect(screen.getByPlaceholderText('Mín. R$')).toHaveValue('')
      expect(screen.getByPlaceholderText('Máx. R$')).toHaveValue('')
      expect(within(getCategoryContainer()).getByText('Categoria')).toBeInTheDocument()
      expect(getCategoryContainer().querySelector('.category-select__multi-value')).toBeNull()

      expect(screen.getByText('Café da manhã')).toBeInTheDocument()
      expect(screen.getByText('Mercado do bairro')).toBeInTheDocument()
      expect(screen.getByText('Aluguel do apartamento')).toBeInTheDocument()
    })

    it('opens the date picker in a centered portal', async () => {
      const user = userEvent.setup()
      await renderTransactions()

      await user.click(getFiltersToggle())
      await user.click(screen.getByPlaceholderText('Data início'))

      const portal = await waitFor(() => {
        const element = document.body.querySelector('.react-datepicker__portal')
        expect(element).not.toBeNull()
        return element
      })

      expect(document.body).toContainElement(portal)
      expect(portal.querySelector('.react-datepicker')).not.toBeNull()
    })
  })

  describe('tablet/desktop viewport (>= 40rem)', () => {
    beforeEach(() => setViewport(DESKTOP_WIDTH_PX))

    it('shows every filter directly without expanding a panel', async () => {
      await renderTransactions()

      expect(screen.getByPlaceholderText('Buscar transação')).toBeVisible()
      expectAdvancedFiltersVisible()

      // No collapsed toggle state is exposed on larger viewports.
      expect(screen.queryByRole('button', { name: /filtros/i, expanded: false })).toBeNull()
    })

    it('opens the date picker inline, without a portal', async () => {
      const user = userEvent.setup()
      await renderTransactions()

      await user.click(screen.getByPlaceholderText('Data início'))

      await waitFor(() =>
        expect(document.body.querySelector('.react-datepicker')).not.toBeNull()
      )
      expect(document.body.querySelector('.react-datepicker__portal')).toBeNull()
    })

    it('renders the Categoria menu in a portal attached to document.body', async () => {
      const user = userEvent.setup()
      await renderTransactions()

      await user.click(document.querySelector('.category-select__control'))

      const menuPortal = await waitFor(() => {
        const element = document.body.querySelector('.category-select__menu-portal')
        expect(element).not.toBeNull()
        return element
      })

      expect(menuPortal.parentElement).toBe(document.body)
      expect(getCategoryContainer()).not.toContainElement(menuPortal)
      expect(within(menuPortal).getByText('Moradia')).toBeInTheDocument()
      expect(within(menuPortal).getByText('Lazer')).toBeInTheDocument()
    })
  })

  describe('Categoria portal on mobile (< 40rem)', () => {
    it('also renders the Categoria menu in a document.body portal', async () => {
      setViewport(MOBILE_WIDTH_PX)
      const user = userEvent.setup()
      await renderTransactions()

      await user.click(getFiltersToggle())
      await user.click(document.querySelector('.category-select__control'))

      const menuPortal = await waitFor(() => {
        const element = document.body.querySelector('.category-select__menu-portal')
        expect(element).not.toBeNull()
        return element
      })

      expect(menuPortal.parentElement).toBe(document.body)
    })
  })
})
