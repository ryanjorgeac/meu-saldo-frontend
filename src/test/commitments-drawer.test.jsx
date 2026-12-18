import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TransactionsProvider } from '../context/TransactionsContext'
import Transactions from '../pages/transactions/Transactions'

const serviceMocks = vi.hoisted(() => ({
  mockGetCategories: vi.fn(),
  mockGetTransactions: vi.fn(),
  mockGetCommitments: vi.fn(),
  mockCreateCommitment: vi.fn(),
  mockUpdateCommitment: vi.fn(),
  mockDeleteCommitment: vi.fn(),
  mockLogCommitment: vi.fn(),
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
    createCommitment: serviceMocks.mockCreateCommitment,
    updateCommitment: serviceMocks.mockUpdateCommitment,
    deleteCommitment: serviceMocks.mockDeleteCommitment,
    logCommitment: serviceMocks.mockLogCommitment,
  },
}))

const MOBILE_WIDTH_PX = 360 // < 64rem
const TABLET_PORTRAIT_WIDTH_PX = 768 // < 64rem
const DESKTOP_WIDTH_PX = 1280 // >= 64rem

const categories = [
  { id: 'cat-1', name: 'Moradia', color: null },
  { id: 'cat-2', name: 'Lazer', color: null },
]

// 12 transactions => 2 pages of 10 (page 2 holds "Compra 02" and "Compra 01").
const transactionsResponse = {
  data: Array.from({ length: 12 }, (_, index) => {
    const n = index + 1
    return {
      id: `tx-${n}`,
      description: `Compra ${String(n).padStart(2, '0')}`,
      amount: '10,00',
      type: 'EXPENSE',
      categoryId: 'cat-2',
      date: `2026-06-${String(n).padStart(2, '0')}T12:00:00.000Z`,
    }
  }),
  total: 12,
  page: 1,
  limit: 100,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
}

const commitments = [
  {
    id: 'com-1',
    description: 'Internet fibra',
    type: 'EXPENSE',
    amount: '120,00',
    frequency: 'MONTHLY',
    date: '2026-06-05T12:00:00.000Z',
    categoryId: 'cat-1',
  },
  {
    id: 'com-2',
    description: 'Salário mensal',
    type: 'INCOME',
    amount: '3.000,00',
    frequency: 'WEEKLY',
    date: '2026-06-01T12:00:00.000Z',
    categoryId: 'cat-2',
  },
]

const setViewport = (width) => {
  window.innerWidth = width
}

const renderTransactions = async () => {
  render(
    <TransactionsProvider>
      <Transactions />
    </TransactionsProvider>
  )

  await screen.findByText('Compra 12')
  await waitFor(() => expect(serviceMocks.mockGetCommitments).toHaveBeenCalled())
}

const getTrigger = () => screen.getByRole('button', { name: /compromissos fixos/i })
const queryDrawer = () => screen.queryByRole('dialog', { name: /compromissos fixos/i })

// A commitment item counts as "hidden" when it is either not rendered or not visible.
const expectHidden = (element) => {
  if (element) {
    expect(element).not.toBeVisible()
  } else {
    expect(element).toBeNull()
  }
}

const expectCommitmentsHidden = () => {
  expectHidden(screen.queryByText('Internet fibra'))
  expectHidden(screen.queryByText('Salário mensal'))
}

const openDrawer = async (user) => {
  await user.click(await screen.findByRole('button', { name: /compromissos fixos/i }))
  const drawer = screen.getByRole('dialog', { name: /compromissos fixos/i })
  expect(drawer).toHaveAttribute('aria-modal', 'true')
  return drawer
}

const goToSecondPage = async (user) => {
  await user.click(screen.getByRole('button', { name: /próxima/i }))
  await screen.findByText('Compra 01')
  expect(screen.getByText('Página 2 de 2')).toBeInTheDocument()
}

const expectDrawerClosed = async () => {
  await waitFor(() => expect(queryDrawer()).toBeNull())
}

const closeActions = {
  'the close button': async (user, drawer) => {
    await user.click(within(drawer).getByRole('button', { name: /fechar/i }))
  },
  'the Escape key': async (user) => {
    await user.keyboard('{Escape}')
  },
  'the overlay backdrop': async (user) => {
    const overlay = document.querySelector('.commitments-drawer-overlay')
    expect(overlay).not.toBeNull()
    await user.click(overlay)
  },
}

describe('Compromisso Fixo drawer/sidebar (responsive)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    document.body.style.overflow = ''
    serviceMocks.mockGetCategories.mockResolvedValue(categories)
    serviceMocks.mockGetTransactions.mockResolvedValue(transactionsResponse)
    serviceMocks.mockGetCommitments.mockResolvedValue(commitments)
    serviceMocks.mockCreateCommitment.mockResolvedValue({})
    serviceMocks.mockUpdateCommitment.mockResolvedValue({})
    serviceMocks.mockDeleteCommitment.mockResolvedValue({})
    serviceMocks.mockLogCommitment.mockResolvedValue({})
  })

  afterEach(() => {
    document.body.style.overflow = ''
  })

  describe.each([
    ['mobile (360px)', MOBILE_WIDTH_PX],
    ['tablet portrait (768px)', TABLET_PORTRAIT_WIDTH_PX],
  ])('%s viewport (< 64rem)', (_label, width) => {
    beforeEach(() => setViewport(width))

    it('shows a dedicated header trigger with the commitments count badge', async () => {
      await renderTransactions()

      const trigger = await screen.findByRole('button', { name: /compromissos fixos/i })
      const header = document.querySelector('.transactions-header')
      expect(header).not.toBeNull()
      expect(header).toContainElement(trigger)

      const badge = await screen.findByTestId('commitments-count-badge')
      expect(badge).toHaveTextContent('2')
      expect(trigger).toContainElement(badge)
    })

    it('keeps the drawer closed and the commitments hidden before the trigger is clicked', async () => {
      await renderTransactions()
      await screen.findByRole('button', { name: /compromissos fixos/i })

      expect(queryDrawer()).toBeNull()
      expectCommitmentsHidden()
    })

    it('opens the drawer with the full list, locks body scroll and shows every commitment detail', async () => {
      const user = userEvent.setup()
      await renderTransactions()

      const drawer = await openDrawer(user)

      expect(document.body.style.overflow).toBe('hidden')

      expect(within(drawer).getByText('Internet fibra')).toBeVisible()
      expect(within(drawer).getByText('Salário mensal')).toBeVisible()

      // signed amounts
      expect(within(drawer).getByText('-R$120,00')).toBeInTheDocument()
      expect(within(drawer).getByText('+R$3.000,00')).toBeInTheDocument()

      // frequency labels
      expect(within(drawer).getByText('Mensal')).toBeInTheDocument()
      expect(within(drawer).getByText('Semanal')).toBeInTheDocument()

      // category names
      expect(within(drawer).getByText('Moradia')).toBeInTheDocument()
      expect(within(drawer).getByText('Lazer')).toBeInTheDocument()

      // actions
      expect(within(drawer).getByRole('button', { name: /novo/i })).toBeInTheDocument()
      expect(within(drawer).getAllByRole('button', { name: /lançar/i })).toHaveLength(2)
      expect(within(drawer).getAllByRole('button', { name: /editar compromisso/i })).toHaveLength(2)
      expect(within(drawer).getAllByRole('button', { name: /excluir compromisso/i })).toHaveLength(2)
    })

    describe.each(Object.keys(closeActions))('closing with %s', (closeKey) => {
      it('closes the drawer, restores body scroll and keeps the same transactions page', async () => {
        const user = userEvent.setup()
        document.body.style.overflow = 'auto'
        await renderTransactions()
        await goToSecondPage(user)

        const drawer = await openDrawer(user)
        expect(document.body.style.overflow).toBe('hidden')

        await closeActions[closeKey](user, drawer)

        await expectDrawerClosed()
        expect(document.body.style.overflow).toBe('auto')
        expectCommitmentsHidden()

        expect(screen.getByText('Página 2 de 2')).toBeInTheDocument()
        expect(screen.getByText('Compra 01')).toBeInTheDocument()
      })
    })

    it('logs a commitment ("Lançar") from the drawer and refreshes the transactions', async () => {
      const user = userEvent.setup()
      await renderTransactions()
      const drawer = await openDrawer(user)
      const callsBefore = serviceMocks.mockGetTransactions.mock.calls.length

      await user.click(within(drawer).getAllByRole('button', { name: /lançar/i })[0])

      await waitFor(() => expect(serviceMocks.mockLogCommitment).toHaveBeenCalledWith('com-1'))
      await waitFor(() =>
        expect(serviceMocks.mockGetTransactions.mock.calls.length).toBeGreaterThan(callsBefore)
      )
    })

    it('creates a commitment through "Novo" in the drawer', async () => {
      const user = userEvent.setup()
      await renderTransactions()
      const drawer = await openDrawer(user)

      await user.click(within(drawer).getByRole('button', { name: /novo/i }))

      await user.type(await screen.findByLabelText('Descrição'), 'Academia')
      await user.type(document.querySelector('input[name="amountInput"]'), '4590')
      await user.click(screen.getByRole('button', { name: /^criar$/i }))

      await waitFor(() => expect(serviceMocks.mockCreateCommitment).toHaveBeenCalledTimes(1))
      expect(serviceMocks.mockCreateCommitment).toHaveBeenCalledWith(
        expect.objectContaining({
          description: 'Academia',
          amountCents: 4590,
          type: 'EXPENSE',
          frequency: 'MONTHLY',
        })
      )
    })

    it('edits a commitment through "Editar compromisso" in the drawer', async () => {
      const user = userEvent.setup()
      await renderTransactions()
      const drawer = await openDrawer(user)

      await user.click(within(drawer).getAllByRole('button', { name: /editar compromisso/i })[0])

      const description = await screen.findByLabelText('Descrição')
      expect(description).toHaveValue('Internet fibra')

      await user.clear(description)
      await user.type(description, 'Internet 1 giga')
      await user.type(document.querySelector('input[name="amountInput"]'), '15000')
      await user.click(screen.getByRole('button', { name: /^salvar$/i }))

      await waitFor(() => expect(serviceMocks.mockUpdateCommitment).toHaveBeenCalledTimes(1))
      expect(serviceMocks.mockUpdateCommitment).toHaveBeenCalledWith(
        'com-1',
        expect.objectContaining({
          description: 'Internet 1 giga',
          amountCents: 15000,
        })
      )
    })

    it('deletes a commitment through "Excluir compromisso" after confirming', async () => {
      const user = userEvent.setup()
      await renderTransactions()
      const drawer = await openDrawer(user)

      await user.click(within(drawer).getAllByRole('button', { name: /excluir compromisso/i })[0])

      const confirmation = await screen.findByRole('dialog', { name: /excluir compromisso/i })
      expect(within(confirmation).getByText(/internet fibra/i)).toBeInTheDocument()
      expect(serviceMocks.mockDeleteCommitment).not.toHaveBeenCalled()

      await user.click(within(confirmation).getByRole('button', { name: /^excluir$/i }))

      await waitFor(() => expect(serviceMocks.mockDeleteCommitment).toHaveBeenCalledWith('com-1'))
    })
  })

  describe('laptop/desktop viewport (>= 64rem)', () => {
    beforeEach(() => setViewport(DESKTOP_WIDTH_PX))

    it('does not render the drawer trigger button', async () => {
      await renderTransactions()
      await screen.findByText('Internet fibra')

      expect(screen.queryByRole('button', { name: /compromissos fixos/i })).toBeNull()
      expect(screen.queryByTestId('commitments-count-badge')).toBeNull()
      expect(queryDrawer()).toBeNull()
    })

    it('renders the sidebar as an <aside> next to the history with commitments and actions visible', async () => {
      await renderTransactions()

      const sidebar = await screen.findByRole('complementary')
      expect(sidebar.tagName).toBe('ASIDE')
      expect(within(sidebar).getByText('Compromissos Fixos')).toBeVisible()

      expect(within(sidebar).getByText('Internet fibra')).toBeVisible()
      expect(within(sidebar).getByText('Salário mensal')).toBeVisible()
      expect(within(sidebar).getByText('-R$120,00')).toBeInTheDocument()
      expect(within(sidebar).getByText('+R$3.000,00')).toBeInTheDocument()
      expect(within(sidebar).getByText('Mensal')).toBeInTheDocument()
      expect(within(sidebar).getByText('Semanal')).toBeInTheDocument()
      expect(within(sidebar).getByText('Moradia')).toBeInTheDocument()
      expect(within(sidebar).getByText('Lazer')).toBeInTheDocument()

      expect(within(sidebar).getByRole('button', { name: /novo/i })).toBeVisible()
      expect(within(sidebar).getAllByRole('button', { name: /lançar/i })).toHaveLength(2)
      expect(within(sidebar).getAllByRole('button', { name: /editar compromisso/i })).toHaveLength(2)
      expect(within(sidebar).getAllByRole('button', { name: /excluir compromisso/i })).toHaveLength(2)

      // alongside the transaction history, without a modal drawer or scroll lock
      expect(screen.getByText('Compra 12')).toBeInTheDocument()
      expect(sidebar).not.toContainElement(screen.getByText('Compra 12'))
      expect(document.body.style.overflow).not.toBe('hidden')
    })
  })
})
