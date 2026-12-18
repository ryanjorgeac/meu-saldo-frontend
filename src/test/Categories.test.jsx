import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Categories from '../pages/categories/Categories'
import { TransactionsProvider } from '../context/TransactionsContext'

const { mockCategoryService, mockTransactionService } = vi.hoisted(() => ({
  mockCategoryService: {
    getCategories: vi.fn(),
    getSummary: vi.fn(),
    deleteCategory: vi.fn(),
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    bulkCreateCategories: vi.fn(),
  },
  mockTransactionService: {
    createTransaction: vi.fn(),
  },
}))

vi.mock('../services', () => ({
  categoryService: mockCategoryService,
  transactionService: mockTransactionService,
}))

const SUMMARY = {
  totalBudget: '3.500,00',
  totalSpent: '1.250,00',
  remainingBudget: '2.250,00',
}

const REGULAR_CATEGORY = {
  id: 'cat-1',
  name: 'Alimentação',
  description: 'Mercado e restaurantes',
  color: '#FF6B6B',
  icon: 'food',
  budgetAmount: '1.000,00',
  spentAmount: '250,00',
  remainingAmount: '750,00',
  transactionCount: 12,
  isActive: true,
  isDefault: false,
}

const DEFAULT_CATEGORY = {
  id: 'cat-default',
  name: 'Outros',
  description: 'Categoria padrão do sistema',
  color: '#999999',
  icon: 'creation',
  budgetAmount: '500,00',
  spentAmount: '100,00',
  remainingAmount: '400,00',
  transactionCount: 3,
  isActive: true,
  isDefault: true,
}

const renderCategories = () =>
  render(
    <TransactionsProvider>
      <Categories />
    </TransactionsProvider>
  )

const renderLoaded = async () => {
  const utils = renderCategories()
  await screen.findByText(REGULAR_CATEGORY.name)
  return utils
}

const getCard = (name) => {
  const nameElement = screen.getByText(name, { selector: '.category-card__title' })
  return nameElement.closest('.category-card')
}

const getBudgetCard = (title) =>
  screen.getByRole('heading', { name: title }).closest('.budget-card')

describe('Categories page', () => {
  beforeEach(() => {
    mockCategoryService.getCategories.mockResolvedValue([REGULAR_CATEGORY, DEFAULT_CATEGORY])
    mockCategoryService.getSummary.mockResolvedValue(SUMMARY)
    mockCategoryService.deleteCategory.mockResolvedValue(undefined)
    mockTransactionService.createTransaction.mockResolvedValue({ id: 'tx-1' })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('budget summary cards', () => {
    it('renders Total Orçado, Total Gasto and Restante with values from getSummary()', async () => {
      await renderLoaded()

      await waitFor(() => {
        expect(within(getBudgetCard('Total Orçado')).getByText(SUMMARY.totalBudget)).toBeInTheDocument()
      })
      expect(within(getBudgetCard('Total Gasto')).getByText(SUMMARY.totalSpent)).toBeInTheDocument()
      expect(within(getBudgetCard('Restante')).getByText(SUMMARY.remainingBudget)).toBeInTheDocument()
    })

    it('applies the semantic variant class to each summary card', async () => {
      await renderLoaded()

      expect(getBudgetCard('Total Orçado')).toHaveClass('budget-card--default')
      expect(getBudgetCard('Total Gasto')).toHaveClass('budget-card--spent')
      expect(getBudgetCard('Restante')).toHaveClass('budget-card--remaining')
    })
  })

  describe('budget simulator button', () => {
    it.each([
      ['mobile (< 40rem)', 360],
      ['tablet portrait', 768],
      ['desktop', 1280],
    ])('shows the accessible "Simulador" button with visible label on %s', async (_label, width) => {
      window.innerWidth = width
      await renderLoaded()

      const button = screen.getByRole('button', { name: /simulador/i })
      expect(button).toBeInTheDocument()
      expect(within(button).getByText('Simulador')).toBeVisible()
    })

    it('opens the Simulador de Orçamento when clicked on a mobile viewport', async () => {
      const user = userEvent.setup()
      window.innerWidth = 360
      await renderLoaded()

      expect(screen.queryByRole('heading', { name: 'Simulador de Orçamento' })).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: /simulador/i }))

      expect(screen.getByRole('heading', { name: 'Simulador de Orçamento' })).toBeInTheDocument()
    })
  })

  describe('category cards', () => {
    it('renders name, remaining, budget, spent amount and transaction count', async () => {
      await renderLoaded()

      const card = within(getCard(REGULAR_CATEGORY.name))

      expect(card.getByText(REGULAR_CATEGORY.name)).toBeInTheDocument()
      expect(card.getByText(REGULAR_CATEGORY.remainingAmount)).toBeInTheDocument()
      expect(card.getByText(`R$${REGULAR_CATEGORY.budgetAmount}`)).toBeInTheDocument()
      expect(card.getByText(`R$${REGULAR_CATEGORY.spentAmount} gasto`)).toBeInTheDocument()
      expect(card.getByText('12 transações')).toBeInTheDocument()
    })

    it('renders a progressbar reflecting the spent percentage of the budget', async () => {
      await renderLoaded()

      // 250,00 spent of 1.000,00 budget => 25%
      const regularProgress = within(getCard(REGULAR_CATEGORY.name)).getByRole('progressbar')
      expect(regularProgress).toHaveAttribute('aria-valuenow', '25')
      expect(regularProgress).toHaveAttribute('aria-valuemin', '0')
      expect(regularProgress).toHaveAttribute('aria-valuemax', '100')

      // 100,00 spent of 500,00 budget => 20%
      const defaultProgress = within(getCard(DEFAULT_CATEGORY.name)).getByRole('progressbar')
      expect(defaultProgress).toHaveAttribute('aria-valuenow', '20')
    })
  })

  describe('actions on non-default categories', () => {
    it('refills the category via createTransaction and shows a success toast', async () => {
      const user = userEvent.setup()
      await renderLoaded()

      const card = within(getCard(REGULAR_CATEGORY.name))
      await user.click(card.getByRole('button', { name: /reabastecer categoria/i }))

      await waitFor(() => {
        expect(mockTransactionService.createTransaction).toHaveBeenCalledTimes(1)
      })
      expect(mockTransactionService.createTransaction).toHaveBeenCalledWith({
        categoryId: REGULAR_CATEGORY.id,
        amountCents: 100000,
        type: 'INCOME',
        description: `Reabastecimento: ${REGULAR_CATEGORY.name}`,
        date: expect.any(String),
      })

      const toast = await screen.findByRole('alert')
      expect(toast).toHaveClass('toast--success')
      expect(toast).toHaveTextContent(`Categoria "${REGULAR_CATEGORY.name}" reabastecida com sucesso!`)
    })

    it('opens the edit modal pre-filled with the category name and description', async () => {
      const user = userEvent.setup()
      await renderLoaded()

      const card = within(getCard(REGULAR_CATEGORY.name))
      await user.click(card.getByRole('button', { name: /editar categoria/i }))

      expect(screen.getByRole('heading', { name: 'Editar Categoria' })).toBeInTheDocument()
      expect(screen.getByLabelText('Nome da Categoria')).toHaveValue(REGULAR_CATEGORY.name)
      expect(screen.getByLabelText('Descrição')).toHaveValue(REGULAR_CATEGORY.description)
    })

    it('opens the confirmation modal and deletes the category after confirming', async () => {
      const user = userEvent.setup()
      await renderLoaded()

      const card = within(getCard(REGULAR_CATEGORY.name))
      await user.click(card.getByRole('button', { name: /excluir categoria/i }))

      expect(screen.getByRole('heading', { name: 'Deletar Categoria' })).toBeInTheDocument()
      expect(mockCategoryService.deleteCategory).not.toHaveBeenCalled()

      await user.click(screen.getByRole('button', { name: /^deletar$/i }))

      await waitFor(() => {
        expect(mockCategoryService.deleteCategory).toHaveBeenCalledWith(REGULAR_CATEGORY.id)
      })
    })
  })

  describe('default category protection', () => {
    it('shows the "Padrão" badge only on the default category card', async () => {
      await renderLoaded()

      expect(within(getCard(DEFAULT_CATEGORY.name)).getByText('Padrão')).toBeInTheDocument()
      expect(within(getCard(REGULAR_CATEGORY.name)).queryByText('Padrão')).not.toBeInTheDocument()
    })

    it('disables edit and does not render refill or delete for the default category', async () => {
      await renderLoaded()

      const card = within(getCard(DEFAULT_CATEGORY.name))

      expect(card.queryByRole('button', { name: /reabastecer categoria/i })).not.toBeInTheDocument()
      expect(card.queryByRole('button', { name: /excluir categoria/i })).not.toBeInTheDocument()

      // The only action left on the card is the (disabled) edit button.
      const buttons = card.getAllByRole('button')
      expect(buttons).toHaveLength(1)
      expect(buttons[0]).toBeDisabled()
    })
  })
})
