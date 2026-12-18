import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TransactionsProvider } from '../context/TransactionsContext'
import Transactions from '../pages/transactions/Transactions'

const serviceMocks = vi.hoisted(() => ({
  mockGetCategories: vi.fn(),
  mockGetTransactions: vi.fn(),
  mockGetCommitments: vi.fn(),
  mockCreateTransaction: vi.fn(),
  mockUpdateTransaction: vi.fn(),
  mockDeleteTransaction: vi.fn(),
}))

vi.mock('../services', () => ({
  categoryService: {
    getCategories: serviceMocks.mockGetCategories,
  },
  transactionService: {
    getTransactions: serviceMocks.mockGetTransactions,
    createTransaction: serviceMocks.mockCreateTransaction,
    updateTransaction: serviceMocks.mockUpdateTransaction,
    deleteTransaction: serviceMocks.mockDeleteTransaction,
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
  { id: 'cat-3', name: 'Salário', color: null },
]

// Default order (date desc): Aluguel, Mercado, Café, Salário
// Amount asc:                Café (10), Mercado (150,50), Aluguel (500), Salário (3.000)
const DESCRIPTIONS = {
  cafe: 'Café da manhã',
  mercado: 'Mercado do bairro',
  aluguel: 'Aluguel do apartamento',
  salario: 'Salário mensal',
}

const smallResponse = {
  data: [
    {
      id: 'tx-1',
      description: DESCRIPTIONS.cafe,
      amount: '10,00',
      type: 'EXPENSE',
      categoryId: 'cat-2',
      date: '2026-06-10T12:00:00.000Z',
    },
    {
      id: 'tx-2',
      description: DESCRIPTIONS.mercado,
      amount: '150,50',
      type: 'EXPENSE',
      categoryId: 'cat-1',
      date: '2026-06-18T12:00:00.000Z',
    },
    {
      id: 'tx-3',
      description: DESCRIPTIONS.aluguel,
      amount: '500,00',
      type: 'EXPENSE',
      categoryId: 'cat-1',
      date: '2026-06-20T12:00:00.000Z',
    },
    {
      id: 'tx-4',
      description: DESCRIPTIONS.salario,
      amount: '3.000,00',
      type: 'INCOME',
      categoryId: 'cat-3',
      date: '2026-06-05T12:00:00.000Z',
    },
  ],
  total: 4,
  page: 1,
  limit: 100,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
}

// 12 transactions, one per day (01..12 of June 2026) -> 2 pages of 10 items.
const pad = (n) => String(n).padStart(2, '0')
const manyResponse = {
  data: Array.from({ length: 12 }, (_, index) => {
    const n = index + 1
    return {
      id: `many-${n}`,
      description: `Transação número ${pad(n)}`,
      amount: `${n},00`,
      type: 'EXPENSE',
      categoryId: 'cat-1',
      date: `2026-06-${pad(n)}T12:00:00.000Z`,
    }
  }),
  total: 12,
  page: 1,
  limit: 100,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
}

const setViewport = (width) => {
  window.innerWidth = width
}

const renderTransactions = async (firstText = DESCRIPTIONS.mercado) => {
  render(
    <TransactionsProvider>
      <Transactions />
    </TransactionsProvider>
  )

  await screen.findByText(firstText)
}

const getCards = () => Array.from(document.querySelectorAll('.transaction-card'))

const getCardFor = (description) => {
  const card = getCards().find((element) => element.textContent.includes(description))
  expect(card, `card for "${description}"`).toBeTruthy()
  return card
}

const getCardOrder = () =>
  getCards().map((card) =>
    Object.values(DESCRIPTIONS).find((description) => card.textContent.includes(description))
  )

const getTableBodyOrder = () => {
  const table = screen.getByRole('table')
  return within(table)
    .getAllByRole('row')
    .slice(1) // header row
    .map((row) =>
      Object.values(DESCRIPTIONS).find((description) => row.textContent.includes(description))
    )
}

const getSortSelect = () => screen.getByRole('combobox', { name: /ordenar por/i })
const getDirectionButton = () =>
  screen.getByRole('button', { name: /ordem (crescente|decrescente)/i })

describe('Transaction list (responsive cards, sorting, pagination, form)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    serviceMocks.mockGetCategories.mockResolvedValue(categories)
    serviceMocks.mockGetTransactions.mockResolvedValue(smallResponse)
    serviceMocks.mockGetCommitments.mockResolvedValue([])
    serviceMocks.mockUpdateTransaction.mockResolvedValue({})
    serviceMocks.mockDeleteTransaction.mockResolvedValue({})
  })

  describe('mobile viewport (< 40rem)', () => {
    beforeEach(() => setViewport(MOBILE_WIDTH_PX))

    it('renders stacked transaction cards instead of the table', async () => {
      await renderTransactions()

      expect(screen.queryByRole('table')).toBeNull()
      expect(document.querySelector('table.transactions-table')).toBeNull()
      expect(getCards()).toHaveLength(4)
    })

    it('shows description, type, signed amount, category chip, date and actions on each card', async () => {
      await renderTransactions()

      const expenseCard = getCardFor(DESCRIPTIONS.cafe)
      expect(within(expenseCard).getByText(DESCRIPTIONS.cafe)).toBeInTheDocument()
      expect(within(expenseCard).getByText('Despesa')).toBeInTheDocument()
      expect(expenseCard).toHaveTextContent('-R$10,00')
      expect(within(expenseCard).getByText('Lazer')).toBeInTheDocument()
      expect(expenseCard.querySelector('.category-chip')).not.toBeNull()
      expect(within(expenseCard).getByText('10 de junho de 2026')).toBeInTheDocument()
      expect(
        within(expenseCard).getByRole('button', { name: 'Editar transação' })
      ).toBeInTheDocument()
      expect(
        within(expenseCard).getByRole('button', { name: 'Excluir transação' })
      ).toBeInTheDocument()

      const incomeCard = getCardFor(DESCRIPTIONS.salario)
      expect(within(incomeCard).getByText('Receita')).toBeInTheDocument()
      expect(incomeCard).toHaveTextContent('+R$3.000,00')
      expect(within(incomeCard).getByText('Salário')).toBeInTheDocument()
      expect(within(incomeCard).getByText('5 de junho de 2026')).toBeInTheDocument()
    })

    it('renders the mobile sort bar (field selector + direction toggle) above the cards', async () => {
      await renderTransactions()

      const select = getSortSelect()
      const directionButton = getDirectionButton()

      expect(select).toBeVisible()
      expect(directionButton).toBeVisible()
      expect(select).toHaveValue('date')

      const firstCard = getCards()[0]
      expect(firstCard).toBeTruthy()
      expect(
        select.compareDocumentPosition(firstCard) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
      expect(
        directionButton.compareDocumentPosition(firstCard) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    })

    it('reorders cards when the sort field changes and toggles direction', async () => {
      const user = userEvent.setup()
      await renderTransactions()

      // Default: date, newest first
      expect(getCardOrder()).toEqual([
        DESCRIPTIONS.aluguel,
        DESCRIPTIONS.mercado,
        DESCRIPTIONS.cafe,
        DESCRIPTIONS.salario,
      ])

      await user.selectOptions(getSortSelect(), 'amount')

      expect(getSortSelect()).toHaveValue('amount')
      expect(getCardOrder()).toEqual([
        DESCRIPTIONS.cafe,
        DESCRIPTIONS.mercado,
        DESCRIPTIONS.aluguel,
        DESCRIPTIONS.salario,
      ])

      await user.click(getDirectionButton())

      expect(getCardOrder()).toEqual([
        DESCRIPTIONS.salario,
        DESCRIPTIONS.aluguel,
        DESCRIPTIONS.mercado,
        DESCRIPTIONS.cafe,
      ])

      await user.click(getDirectionButton())

      expect(getCardOrder()).toEqual([
        DESCRIPTIONS.cafe,
        DESCRIPTIONS.mercado,
        DESCRIPTIONS.aluguel,
        DESCRIPTIONS.salario,
      ])
    })

    it('opens the form dialog from "Editar transação" and preserves the update contract', async () => {
      const user = userEvent.setup()
      await renderTransactions()

      await user.click(
        within(getCardFor(DESCRIPTIONS.cafe)).getByRole('button', { name: 'Editar transação' })
      )

      const dialog = await screen.findByRole('dialog')
      expect(within(dialog).getByText('Editar Transação')).toBeInTheDocument()

      const descriptionInput = within(dialog).getByLabelText('Descrição')
      expect(descriptionInput).toHaveValue(DESCRIPTIONS.cafe)

      await user.clear(descriptionInput)
      await user.type(descriptionInput, '  Café da tarde  ')
      await user.click(within(dialog).getByRole('button', { name: 'Salvar' }))

      await waitFor(() => expect(serviceMocks.mockUpdateTransaction).toHaveBeenCalledTimes(1))
      expect(serviceMocks.mockUpdateTransaction).toHaveBeenCalledWith('tx-1', {
        description: 'Café da tarde',
        type: 'EXPENSE',
        categoryId: 'cat-2',
        date: '2026-06-10T12:00:00.000Z',
      })
      expect(serviceMocks.mockCreateTransaction).not.toHaveBeenCalled()
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    })

    it('opens the confirmation dialog from "Excluir transação" and deletes on confirm', async () => {
      const user = userEvent.setup()
      await renderTransactions()

      await user.click(
        within(getCardFor(DESCRIPTIONS.mercado)).getByRole('button', { name: 'Excluir transação' })
      )

      const dialog = await screen.findByRole('dialog', { name: 'Excluir Transação' })
      expect(within(dialog).getByText(/Mercado do bairro/)).toBeInTheDocument()
      expect(serviceMocks.mockDeleteTransaction).not.toHaveBeenCalled()

      await user.click(within(dialog).getByRole('button', { name: 'Excluir' }))

      await waitFor(() => expect(serviceMocks.mockDeleteTransaction).toHaveBeenCalledWith('tx-2'))
      expect(serviceMocks.mockDeleteTransaction).toHaveBeenCalledTimes(1)
    })
  })

  describe('tablet/desktop viewport (>= 40rem)', () => {
    beforeEach(() => setViewport(DESKTOP_WIDTH_PX))

    it('renders the sortable table and hides the mobile sort bar and cards', async () => {
      await renderTransactions()

      const table = screen.getByRole('table')
      expect(table).toHaveClass('transactions-table')

      expect(within(table).getByRole('columnheader', { name: /Descrição/ })).toBeInTheDocument()
      expect(within(table).getByRole('columnheader', { name: /Valor/ })).toBeInTheDocument()
      expect(within(table).getByRole('columnheader', { name: /Categoria/ })).toBeInTheDocument()
      expect(within(table).getByRole('columnheader', { name: /Data/ })).toBeInTheDocument()

      expect(screen.queryByRole('combobox', { name: /ordenar por/i })).toBeNull()
      expect(screen.queryByRole('button', { name: /ordem (crescente|decrescente)/i })).toBeNull()
      expect(getCards()).toHaveLength(0)
    })

    it('sorts rows and updates aria-sort when clicking column headers', async () => {
      const user = userEvent.setup()
      await renderTransactions()

      const header = (name) => screen.getByRole('columnheader', { name })

      // Default: date descending
      expect(header(/Data/)).toHaveAttribute('aria-sort', 'descending')
      expect(getTableBodyOrder()).toEqual([
        DESCRIPTIONS.aluguel,
        DESCRIPTIONS.mercado,
        DESCRIPTIONS.cafe,
        DESCRIPTIONS.salario,
      ])

      await user.click(header(/Valor/))

      expect(header(/Valor/)).toHaveAttribute('aria-sort', 'ascending')
      expect(header(/Data/)).toHaveAttribute('aria-sort', 'none')
      expect(getTableBodyOrder()).toEqual([
        DESCRIPTIONS.cafe,
        DESCRIPTIONS.mercado,
        DESCRIPTIONS.aluguel,
        DESCRIPTIONS.salario,
      ])

      await user.click(header(/Valor/))

      expect(header(/Valor/)).toHaveAttribute('aria-sort', 'descending')
      expect(getTableBodyOrder()).toEqual([
        DESCRIPTIONS.salario,
        DESCRIPTIONS.aluguel,
        DESCRIPTIONS.mercado,
        DESCRIPTIONS.cafe,
      ])

      await user.click(header(/Descrição/))

      expect(header(/Descrição/)).toHaveAttribute('aria-sort', 'ascending')
      expect(header(/Valor/)).toHaveAttribute('aria-sort', 'none')
      expect(getTableBodyOrder()).toEqual([
        DESCRIPTIONS.aluguel,
        DESCRIPTIONS.cafe,
        DESCRIPTIONS.mercado,
        DESCRIPTIONS.salario,
      ])
    })
  })

  describe('pagination', () => {
    beforeEach(() => {
      serviceMocks.mockGetTransactions.mockResolvedValue(manyResponse)
    })

    it.each([
      ['mobile', MOBILE_WIDTH_PX],
      ['desktop', DESKTOP_WIDTH_PX],
    ])('navigates between pages on %s when there are more than 10 transactions', async (_label, width) => {
      setViewport(width)
      const user = userEvent.setup()
      await renderTransactions('Transação número 12')

      expect(screen.getByText('Página 1 de 2')).toBeInTheDocument()
      expect(screen.getByText('Transação número 03')).toBeInTheDocument()
      expect(screen.queryByText('Transação número 02')).toBeNull()
      expect(screen.queryByText('Transação número 01')).toBeNull()
      expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()

      await user.click(screen.getByRole('button', { name: 'Próxima' }))

      expect(screen.getByText('Página 2 de 2')).toBeInTheDocument()
      expect(screen.getByText('Transação número 02')).toBeInTheDocument()
      expect(screen.getByText('Transação número 01')).toBeInTheDocument()
      expect(screen.queryByText('Transação número 12')).toBeNull()
      expect(screen.getByRole('button', { name: 'Próxima' })).toBeDisabled()

      await user.click(screen.getByRole('button', { name: 'Anterior' }))

      expect(screen.getByText('Página 1 de 2')).toBeInTheDocument()
      expect(screen.getByText('Transação número 12')).toBeInTheDocument()
      expect(screen.queryByText('Transação número 01')).toBeNull()
    })
  })
})
