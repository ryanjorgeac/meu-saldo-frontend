import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import FormModal from '../components/modals/FormModal'
import ConfirmationModal from '../components/modals/ConfirmationModal'
import ErrorModal from '../components/modals/ErrorModal'
import Toast from '../components/common/Toast'

const getDialog = () => {
  const dialog = screen.getByRole('dialog')
  expect(dialog).toHaveAttribute('aria-modal', 'true')
  return dialog
}

afterEach(() => {
  cleanup()
  document.body.style.overflow = ''
})

describe('FormModal', () => {
  const renderFormModal = (props = {}) => {
    const onClose = vi.fn()
    const utils = render(
      <FormModal onClose={onClose} {...props}>
        <form aria-label="Formulário de teste">
          <label htmlFor="nome">Nome</label>
          <input id="nome" />
          <p>Conteúdo do formulário</p>
        </form>
      </FormModal>
    )
    return { onClose, ...utils }
  }

  it('renders its children inside an accessible modal dialog', () => {
    renderFormModal()

    const dialog = getDialog()
    expect(within(dialog).getByText('Conteúdo do formulário')).toBeInTheDocument()
    expect(within(dialog).getByRole('form', { name: 'Formulário de teste' })).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Nome')).toBeInTheDocument()
  })

  it('locks body scroll while mounted and restores it on unmount', () => {
    document.body.style.overflow = 'scroll'
    const { unmount } = renderFormModal()

    expect(document.body.style.overflow).toBe('hidden')

    unmount()

    expect(document.body.style.overflow).toBe('scroll')
  })

  it('calls onClose when the close button is clicked', () => {
    const { onClose } = renderFormModal()

    fireEvent.click(screen.getByRole('button', { name: /fechar/i }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when the overlay backdrop is clicked', () => {
    const { onClose, container } = renderFormModal()

    fireEvent.click(container.querySelector('.modal-overlay'))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose when clicking inside the modal content', () => {
    const { onClose } = renderFormModal()

    fireEvent.click(screen.getByText('Conteúdo do formulário'))
    fireEvent.click(getDialog())

    expect(onClose).not.toHaveBeenCalled()
  })
})

describe('ConfirmationModal', () => {
  const renderConfirmation = (props = {}) => {
    const onClose = vi.fn()
    const onConfirm = vi.fn()
    const utils = render(
      <ConfirmationModal
        title="Excluir categoria"
        message="Tem certeza que deseja excluir esta categoria?"
        onClose={onClose}
        onConfirm={onConfirm}
        {...props}
      />
    )
    return { onClose, onConfirm, ...utils }
  }

  it('renders title and message inside an accessible modal dialog', () => {
    renderConfirmation()

    const dialog = getDialog()
    expect(within(dialog).getByText('Excluir categoria')).toBeInTheDocument()
    expect(
      within(dialog).getByText('Tem certeza que deseja excluir esta categoria?')
    ).toBeInTheDocument()
  })

  it('renders the optional description inside the dialog', () => {
    renderConfirmation({ description: 'Esta ação não pode ser desfeita.' })

    expect(
      within(getDialog()).getByText('Esta ação não pode ser desfeita.')
    ).toBeInTheDocument()
  })

  it('does not render a description when none is provided', () => {
    const { container } = renderConfirmation()

    expect(container.querySelector('.confirmation-modal-description')).not.toBeInTheDocument()
  })

  it('calls onConfirm when the confirm button is clicked', () => {
    const { onConfirm, onClose } = renderConfirmation({ confirmText: 'Sim, excluir' })

    fireEvent.click(screen.getByRole('button', { name: 'Sim, excluir' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('calls onClose when the cancel button is clicked', () => {
    const { onConfirm, onClose } = renderConfirmation({ cancelText: 'Voltar' })

    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('uses the default confirm and cancel labels', () => {
    renderConfirmation()

    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
  })

  it('calls onClose when the CloseX button is clicked', () => {
    const { onClose, onConfirm } = renderConfirmation()

    fireEvent.click(screen.getByRole('button', { name: /fechar/i }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('calls onClose when the overlay backdrop is clicked', () => {
    const { onClose, onConfirm, container } = renderConfirmation()

    fireEvent.click(container.querySelector('.confirmation-modal-overlay'))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('does not call onClose when clicking inside the dialog content', () => {
    const { onClose } = renderConfirmation()

    fireEvent.click(screen.getByText('Tem certeza que deseja excluir esta categoria?'))
    fireEvent.click(getDialog())

    expect(onClose).not.toHaveBeenCalled()
  })

  it('applies danger styling to the confirm button when isDangerous is true', () => {
    renderConfirmation({ isDangerous: true, confirmText: 'Excluir' })

    expect(screen.getByRole('button', { name: 'Excluir' })).toHaveClass(
      'confirmation-modal-danger'
    )
  })

  it('does not apply danger styling by default', () => {
    renderConfirmation({ confirmText: 'Excluir' })

    expect(screen.getByRole('button', { name: 'Excluir' })).not.toHaveClass(
      'confirmation-modal-danger'
    )
  })
})

describe('ErrorModal', () => {
  const renderError = (props = {}) => {
    const onClose = vi.fn()
    const utils = render(
      <ErrorModal
        title="Erro ao salvar"
        message="Não foi possível salvar a transação."
        onClose={onClose}
        {...props}
      />
    )
    return { onClose, ...utils }
  }

  it('renders title and message inside an accessible modal dialog', () => {
    renderError()

    const dialog = getDialog()
    expect(within(dialog).getByText('Erro ao salvar')).toBeInTheDocument()
    expect(within(dialog).getByText('Não foi possível salvar a transação.')).toBeInTheDocument()
  })

  it('calls onClose when the "Fechar" action button is clicked', () => {
    const { onClose, container } = renderError()
    const footer = container.querySelector('.error-modal-footer')

    fireEvent.click(within(footer).getByRole('button', { name: 'Fechar' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when the header CloseX button is clicked', () => {
    const { onClose, container } = renderError()
    const header = container.querySelector('.error-modal-header')

    fireEvent.click(within(header).getByRole('button', { name: /fechar/i }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when the overlay backdrop is clicked', () => {
    const { onClose, container } = renderError()

    fireEvent.click(container.querySelector('.error-modal-overlay'))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose when clicking inside the dialog content', () => {
    const { onClose } = renderError()

    fireEvent.click(screen.getByText('Não foi possível salvar a transação.'))
    fireEvent.click(getDialog())

    expect(onClose).not.toHaveBeenCalled()
  })
})

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it.each([
    ['success', 'toast--success'],
    ['error', 'toast--error'],
  ])('renders the message inside role="alert" for type %s', (type, className) => {
    render(<Toast message="Operação concluída" type={type} onClose={vi.fn()} />)

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Operação concluída')
    expect(alert).toHaveClass('toast', className)
  })

  it('defaults to the success variant', () => {
    render(<Toast message="Salvo" onClose={vi.fn()} />)

    expect(screen.getByRole('alert')).toHaveClass('toast--success')
  })

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn()
    render(<Toast message="Salvo" onClose={onClose} />)

    fireEvent.click(screen.getByRole('button', { name: /fechar notificação/i }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose automatically after 3000ms', () => {
    const onClose = vi.fn()
    render(<Toast message="Salvo" onClose={onClose} />)

    act(() => {
      vi.advanceTimersByTime(2999)
    })
    expect(onClose).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose after unmount', () => {
    const onClose = vi.fn()
    const { unmount } = render(<Toast message="Salvo" onClose={onClose} />)

    unmount()
    act(() => {
      vi.advanceTimersByTime(3000)
    })

    expect(onClose).not.toHaveBeenCalled()
  })
})
