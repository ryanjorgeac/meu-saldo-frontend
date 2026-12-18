import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import NotFound from '../pages/notfound/NotFound'
import ForgotPassword from '../pages/auth/ForgotPassword'
import FormContainer from '../components/auth/FormContainer'
import PasswordInput from '../components/auth/PasswordInput'

const MOBILE_WIDTH = 360
let originalInnerWidth

const setViewportWidth = (width) => {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    writable: true,
    value: width,
  })
  window.dispatchEvent(new Event('resize'))
}

beforeEach(() => {
  originalInnerWidth = window.innerWidth
})

afterEach(() => {
  setViewportWidth(originalInnerWidth)
})

describe('NotFound page', () => {
  const renderNotFound = () =>
    render(
      <MemoryRouter initialEntries={['/rota-inexistente']}>
        <Routes>
          <Route path="/categories" element={<div>Página de categorias</div>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </MemoryRouter>
    )

  it('renders the 404 heading, message and return link to /categories', () => {
    renderNotFound()

    expect(screen.getByRole('heading', { level: 1, name: '404' })).toBeInTheDocument()
    expect(screen.getByText('Página não encontrada')).toBeInTheDocument()

    const link = screen.getByRole('link', { name: 'Voltar para a página principal' })
    expect(link).toHaveAttribute('href', '/categories')
  })

  it('navigates to /categories when the return link is clicked', async () => {
    const user = userEvent.setup()
    renderNotFound()

    await user.click(screen.getByRole('link', { name: 'Voltar para a página principal' }))

    expect(screen.getByText('Página de categorias')).toBeInTheDocument()
    expect(screen.queryByText('Página não encontrada')).not.toBeInTheDocument()
  })
})

describe('Authentication screens on mobile (360px)', () => {
  beforeEach(() => {
    setViewportWidth(MOBILE_WIDTH)
  })

  describe('ForgotPassword', () => {
    const renderForgotPassword = () =>
      render(
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      )

    it('uses a mobile viewport for this suite', () => {
      expect(window.innerWidth).toBe(360)
    })

    it('shows "E-mail é obrigatório" on blur with an empty email', async () => {
      const user = userEvent.setup()
      renderForgotPassword()

      await user.click(screen.getByLabelText('E-mail'))
      await user.tab()

      expect(screen.getByText('E-mail é obrigatório')).toBeInTheDocument()
    })

    it('shows "E-mail inválido" on blur with an invalid email', async () => {
      const user = userEvent.setup()
      renderForgotPassword()

      await user.type(screen.getByLabelText('E-mail'), 'email-invalido')
      await user.tab()

      expect(screen.getByText('E-mail inválido')).toBeInTheDocument()
    })

    it('shows "E-mail é obrigatório" on submit with an empty email', () => {
      const { container } = renderForgotPassword()

      fireEvent.submit(container.querySelector('form'))

      expect(screen.getByText('E-mail é obrigatório')).toBeInTheDocument()
      expect(
        screen.queryByText('Link de redefinição enviado para seu email')
      ).not.toBeInTheDocument()
    })

    it('shows "E-mail inválido" on submit with an invalid email', () => {
      const { container } = renderForgotPassword()

      fireEvent.change(screen.getByLabelText('E-mail'), {
        target: { value: 'email-invalido' },
      })
      fireEvent.submit(container.querySelector('form'))

      expect(screen.getByText('E-mail inválido')).toBeInTheDocument()
      expect(
        screen.queryByText('Link de redefinição enviado para seu email')
      ).not.toBeInTheDocument()
    })

    it('announces the success message inside a status/alert region on valid submit', async () => {
      const user = userEvent.setup()
      renderForgotPassword()

      await user.type(screen.getByLabelText('E-mail'), 'teste@teste.com')
      await user.click(screen.getByRole('button', { name: 'Enviar' }))

      const message = await screen.findByText('Link de redefinição enviado para seu email')
      expect(message.closest('[role="status"], [role="alert"]')).not.toBeNull()
    })
  })

  describe('FormContainer', () => {
    it('renders the form-level error inside a role="alert" element', () => {
      render(
        <FormContainer title="Entrar" description="Acesse sua conta" error="Credenciais inválidas">
          <div>conteúdo</div>
        </FormContainer>
      )

      const alert = screen.getByRole('alert')
      expect(within(alert).getByText('Credenciais inválidas')).toBeInTheDocument()
    })

    it('does not render an alert when there is no error', () => {
      render(
        <FormContainer title="Entrar" description="Acesse sua conta">
          <div>conteúdo</div>
        </FormContainer>
      )

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('PasswordInput', () => {
    it('toggles the input type between password and text', async () => {
      const user = userEvent.setup()
      render(<PasswordInput value="segredo123" onChange={() => {}} />)

      const input = screen.getByLabelText('Senha')
      expect(input).toHaveAttribute('type', 'password')

      await user.click(screen.getByRole('button', { name: 'Mostrar senha' }))
      expect(input).toHaveAttribute('type', 'text')

      await user.click(screen.getByRole('button', { name: 'Esconder senha' }))
      expect(input).toHaveAttribute('type', 'password')
    })
  })
})
