import { useState } from 'react'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import CategoryModal from '../components/categories/CategoryModal'
import BudgetSimulatorModal from '../components/categories/BudgetSimulatorModal'
import { CATEGORY_COLORS } from '../utils/colors'

const MOBILE_WIDTH_PX = 360 // 22.5rem, below the 40rem breakpoint
const MOBILE_HEIGHT_PX = 640

const originalInnerWidth = window.innerWidth
const originalInnerHeight = window.innerHeight

const setViewport = (width, height) => {
  window.innerWidth = width
  window.innerHeight = height
}

const getDialog = () => {
  const dialog = screen.getByRole('dialog')
  expect(dialog).toHaveAttribute('aria-modal', 'true')
  return dialog
}

// jsdom normalises colors (hex -> rgb) when assigned to a style declaration.
const normalizeColor = (color) => {
  const el = document.createElement('div')
  el.style.background = color
  return el.style.background
}

beforeEach(() => {
  setViewport(MOBILE_WIDTH_PX, MOBILE_HEIGHT_PX)
})

afterEach(() => {
  cleanup()
  document.body.style.overflow = ''
  vi.restoreAllMocks()
  setViewport(originalInnerWidth, originalInnerHeight)
})

// ---------------------------------------------------------------------------
// CategoryModal
// ---------------------------------------------------------------------------

const INITIAL_CATEGORY = {
  name: '',
  description: '',
  budgetAmountInput: '',
  budgetAmountDisplay: '',
  icon: 'tag',
  color: '#6200EE',
  isActive: true,
  isDefault: false,
}

// Mirrors how Categories.jsx wires the controlled CategoryModal.
const CategoryModalHarness = ({ onSaveSpy, onClose, isEditing, initial = INITIAL_CATEGORY }) => {
  const [category, setCategory] = useState(initial)

  const handleChange = (e) => {
    const { name, value } = e.target
    setCategory((prev) => ({ ...prev, [name]: value }))
  }

  return (
    <CategoryModal
      category={category}
      onChange={handleChange}
      setCategory={setCategory}
      onSave={() => onSaveSpy(category)}
      onClose={onClose}
      isEditing={isEditing}
    />
  )
}

describe('CategoryModal on mobile (< 40rem)', () => {
  const renderCategoryModal = (props = {}) => {
    const onSaveSpy = vi.fn()
    const onClose = vi.fn()
    const utils = render(
      <CategoryModalHarness onSaveSpy={onSaveSpy} onClose={onClose} {...props} />
    )
    return { onSaveSpy, onClose, ...utils }
  }

  const getIconButtons = (dialog) => Array.from(dialog.querySelectorAll('.icon-selector button'))
  const getColorButtons = (dialog) => Array.from(dialog.querySelectorAll('.color-selector button'))

  it('renders inside FormModal as an accessible dialog', () => {
    renderCategoryModal()

    const dialog = getDialog()
    expect(within(dialog).getByRole('heading', { name: 'Nova Categoria' })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Criar' })).toBeInTheDocument()
  })

  it('exposes the selected state of icon and color options through aria-pressed', () => {
    renderCategoryModal()
    const dialog = getDialog()

    const iconButtons = getIconButtons(dialog)
    const colorButtons = getColorButtons(dialog)
    expect(iconButtons.length).toBeGreaterThan(0)
    expect(colorButtons.length).toBe(CATEGORY_COLORS.length)

    iconButtons.forEach((button) => expect(button).toHaveAttribute('aria-pressed'))
    colorButtons.forEach((button) => expect(button).toHaveAttribute('aria-pressed'))

    // Initial selection: icon "tag" and the first color.
    expect(iconButtons.filter((b) => b.getAttribute('aria-pressed') === 'true')).toHaveLength(1)
    expect(colorButtons.filter((b) => b.getAttribute('aria-pressed') === 'true')).toHaveLength(1)
    expect(colorButtons[0]).toHaveAttribute('aria-pressed', 'true')

    // Selecting another icon moves the pressed state.
    const otherIcon = iconButtons.find((b) => b.getAttribute('aria-pressed') === 'false')
    fireEvent.click(otherIcon)
    expect(otherIcon).toHaveAttribute('aria-pressed', 'true')
    expect(iconButtons.filter((b) => b.getAttribute('aria-pressed') === 'true')).toHaveLength(1)

    // Selecting another color moves the pressed state.
    fireEvent.click(colorButtons[3])
    expect(colorButtons[3]).toHaveAttribute('aria-pressed', 'true')
    expect(colorButtons[0]).toHaveAttribute('aria-pressed', 'false')
    expect(colorButtons.filter((b) => b.getAttribute('aria-pressed') === 'true')).toHaveLength(1)
  })

  it('submits the expected payload when creating a category', () => {
    const { onSaveSpy } = renderCategoryModal()
    const dialog = getDialog()

    fireEvent.change(within(dialog).getByLabelText('Nome da Categoria'), { target: { value: 'Mercado' } })
    fireEvent.change(within(dialog).getByLabelText('Descrição'), { target: { value: 'Compras do mês' } })
    fireEvent.change(within(dialog).getByLabelText('Orçamento (R$)'), { target: { value: '123456' } })

    const iconButtons = getIconButtons(dialog)
    const colorButtons = getColorButtons(dialog)

    const iconToSelect = iconButtons.find((b) => b.getAttribute('aria-pressed') !== 'true') ?? iconButtons[0]
    fireEvent.click(iconToSelect)
    fireEvent.click(colorButtons[4])

    expect(iconToSelect).toHaveAttribute('aria-pressed', 'true')
    expect(colorButtons[4]).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(within(dialog).getByRole('button', { name: 'Criar' }))

    expect(onSaveSpy).toHaveBeenCalledTimes(1)
    const payload = onSaveSpy.mock.calls[0][0]
    expect(payload).toMatchObject({
      name: 'Mercado',
      description: 'Compras do mês',
      budgetAmountInput: '1.234,56',
      color: CATEGORY_COLORS[4],
    })
    expect(payload.icon).not.toBe('tag')
  })

  it('submits the expected payload when editing a category', () => {
    const { onSaveSpy } = renderCategoryModal({
      isEditing: true,
      initial: {
        ...INITIAL_CATEGORY,
        name: 'Lazer',
        description: 'Cinema e jogos',
        budgetAmountDisplay: 50000,
        icon: 'gift',
        color: CATEGORY_COLORS[1],
      },
    })
    const dialog = getDialog()

    expect(within(dialog).getByRole('heading', { name: 'Editar Categoria' })).toBeInTheDocument()

    const colorButtons = getColorButtons(dialog)
    expect(colorButtons[1]).toHaveAttribute('aria-pressed', 'true')

    fireEvent.change(within(dialog).getByLabelText('Nome da Categoria'), { target: { value: 'Lazer Extra' } })
    fireEvent.change(within(dialog).getByLabelText('Orçamento (R$)'), { target: { value: '75000' } })
    fireEvent.click(colorButtons[2])

    expect(colorButtons[2]).toHaveAttribute('aria-pressed', 'true')
    expect(colorButtons[1]).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }))

    expect(onSaveSpy).toHaveBeenCalledTimes(1)
    expect(onSaveSpy.mock.calls[0][0]).toMatchObject({
      name: 'Lazer Extra',
      description: 'Cinema e jogos',
      budgetAmountInput: '750,00',
      icon: 'gift',
      color: CATEGORY_COLORS[2],
    })
  })
})

// ---------------------------------------------------------------------------
// BudgetSimulatorModal
// ---------------------------------------------------------------------------

describe('BudgetSimulatorModal on mobile dialog and batch workflow', () => {
  const renderSimulator = () => {
    const onClose = vi.fn()
    const onSave = vi.fn()
    const utils = render(<BudgetSimulatorModal onClose={onClose} onSave={onSave} />)
    return { onClose, onSave, ...utils }
  }

  const fillIncome = (raw) => {
    const income = screen.getByLabelText(/renda total/i)
    fireEvent.change(income, { target: { value: raw } })
    return income
  }

  const addRows = (count) => {
    for (let i = 0; i < count; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: /adicionar/i }))
    }
  }

  const getNameInputs = () => screen.getAllByPlaceholderText('Nome da Categoria')
  const getValueInputs = (container) => Array.from(container.querySelectorAll('.bsm__value-input'))

  it('renders as an accessible dialog', () => {
    renderSimulator()

    const dialog = getDialog()
    expect(within(dialog).getByRole('heading', { name: 'Simulador de Orçamento' })).toBeInTheDocument()
  })

  it('locks body scroll on mount and restores the previous overflow on unmount', () => {
    document.body.style.overflow = 'scroll'
    const { unmount } = renderSimulator()

    expect(document.body.style.overflow).toBe('hidden')

    unmount()

    expect(document.body.style.overflow).toBe('scroll')
  })

  it('closes when the close button is clicked', () => {
    const { onClose } = renderSimulator()

    fireEvent.click(screen.getByRole('button', { name: /fechar/i }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes when "Cancelar" is clicked', () => {
    const { onClose } = renderSimulator()

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('creates two categories in batch mixing percent and fixed modes', () => {
    const { onSave, container } = renderSimulator()

    const income = fillIncome('500000')
    expect(income).toHaveValue('5.000,00')

    addRows(2)
    const [nameOne, nameTwo] = getNameInputs()
    fireEvent.change(nameOne, { target: { value: 'Moradia' } })
    fireEvent.change(nameTwo, { target: { value: 'Lazer' } })

    // Row 1 stays in percent mode: 50% of R$ 5.000,00.
    fireEvent.change(getValueInputs(container)[0], { target: { value: '50' } })
    expect(screen.getByText('R$ 2.500,00')).toBeInTheDocument()

    // Row 2 switches to fixed mode: R$ 1.000,00.
    fireEvent.click(screen.getAllByRole('button', { name: '$' })[1])
    fireEvent.change(getValueInputs(container)[1], { target: { value: '100000' } })
    expect(getValueInputs(container)[1]).toHaveValue('1.000,00')
    expect(screen.getByText('R$ 1.000,00')).toBeInTheDocument()

    expect(screen.getByText('Alocado: R$ 3.500,00')).toBeInTheDocument()
    expect(screen.getByText('Restante: R$ 1.500,00')).toBeInTheDocument()

    const saveButton = screen.getByRole('button', { name: /Criar 2 Categorias/ })
    expect(saveButton).toBeEnabled()
    fireEvent.click(saveButton)

    expect(onSave).toHaveBeenCalledTimes(1)
    const categories = onSave.mock.calls[0][0]
    expect(categories).toHaveLength(2)
    expect(categories[0]).toMatchObject({ name: 'Moradia', budgetAmount: 250000, isActive: true })
    expect(categories[1]).toMatchObject({ name: 'Lazer', budgetAmount: 100000, isActive: true })
    categories.forEach((category) => {
      expect(typeof category.color).toBe('string')
      expect(typeof category.icon).toBe('string')
    })
  })

  it('warns and disables saving when rows exceed 100% of the income', () => {
    const { onSave, container } = renderSimulator()

    fillIncome('500000')
    addRows(2)
    const [nameOne, nameTwo] = getNameInputs()
    fireEvent.change(nameOne, { target: { value: 'Moradia' } })
    fireEvent.change(nameTwo, { target: { value: 'Lazer' } })

    const [valueOne, valueTwo] = getValueInputs(container)
    fireEvent.change(valueOne, { target: { value: '60' } })
    fireEvent.change(valueTwo, { target: { value: '50' } })

    expect(screen.getByText('Você planejou mais do que sua renda disponível!')).toBeInTheDocument()

    const saveButton = screen.getByRole('button', { name: /Criar 2 Categorias/ })
    expect(saveButton).toBeDisabled()
    fireEvent.click(saveButton)
    expect(onSave).not.toHaveBeenCalled()
  })
})

// ---------------------------------------------------------------------------
// BudgetSimulatorModal floating pickers: viewport clamping
// ---------------------------------------------------------------------------

describe('BudgetSimulatorModal portaled pickers clamp inside a 360x640 viewport', () => {
  // A trigger hugging the bottom-right corner of the mobile screen.
  const EDGE_RECT = {
    left: 330,
    right: 358,
    top: 600,
    bottom: 630,
    width: 28,
    height: 30,
    x: 330,
    y: 600,
    toJSON: () => ({}),
  }

  const COLOR_DROPDOWN_WIDTH_PX = 140
  const ICON_DROPDOWN_WIDTH_PX = 180

  const renderWithOneRow = () => {
    // Deterministic initial color/icon (index 0) so selecting another option is observable.
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const utils = render(<BudgetSimulatorModal onClose={vi.fn()} onSave={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: /adicionar/i }))
    return utils
  }

  const mockEdgeRect = (element) => {
    element.getBoundingClientRect = () => EDGE_RECT
    return element
  }

  const getColorDropdown = () => document.body.querySelector('.bsm__dropdown--color')
  const getIconDropdown = () =>
    document.body.querySelector('.bsm__dropdown:not(.bsm__dropdown--color)')

  it('clamps the color picker inside the viewport and applies the selected color', () => {
    renderWithOneRow()
    const colorTrigger = mockEdgeRect(screen.getByTitle('Selecionar cor'))
    expect(colorTrigger.style.background).toBe(normalizeColor(CATEGORY_COLORS[0]))

    fireEvent.click(colorTrigger)

    const dropdown = getColorDropdown()
    expect(dropdown).not.toBeNull()
    expect(dropdown.parentElement).toBe(document.body)

    const left = parseFloat(dropdown.style.left)
    const top = parseFloat(dropdown.style.top)
    expect(left + COLOR_DROPDOWN_WIDTH_PX).toBeLessThanOrEqual(MOBILE_WIDTH_PX)
    expect(left).toBeGreaterThanOrEqual(0)
    expect(top).toBeGreaterThan(0)
    expect(top).toBeLessThan(500)

    const options = dropdown.querySelectorAll('button')
    expect(options).toHaveLength(CATEGORY_COLORS.length)
    fireEvent.click(options[3])

    expect(colorTrigger.style.background).toBe(normalizeColor(CATEGORY_COLORS[3]))
    expect(getColorDropdown()).toBeNull()
  })

  it('clamps the icon picker inside the viewport and applies the selected icon', () => {
    renderWithOneRow()
    const iconTrigger = mockEdgeRect(screen.getByTitle('Selecionar ícone'))

    fireEvent.click(iconTrigger)

    const dropdown = getIconDropdown()
    expect(dropdown).not.toBeNull()
    expect(dropdown.parentElement).toBe(document.body)

    const left = parseFloat(dropdown.style.left)
    const top = parseFloat(dropdown.style.top)
    expect(left + ICON_DROPDOWN_WIDTH_PX).toBeLessThanOrEqual(MOBILE_WIDTH_PX)
    expect(left).toBeGreaterThanOrEqual(0)
    expect(top).toBeGreaterThan(0)
    expect(top).toBeLessThan(MOBILE_HEIGHT_PX)

    const giftOption = within(dropdown).getByTitle('gift')
    expect(giftOption).not.toHaveClass('bsm__dropdown-item--selected')
    fireEvent.click(giftOption)

    expect(getIconDropdown()).toBeNull()

    // Reopening shows the newly chosen icon as the selected one.
    fireEvent.click(iconTrigger)
    const reopened = getIconDropdown()
    expect(reopened).not.toBeNull()
    expect(within(reopened).getByTitle('gift')).toHaveClass('bsm__dropdown-item--selected')
  })
})
