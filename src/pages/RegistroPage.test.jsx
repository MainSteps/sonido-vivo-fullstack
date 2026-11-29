import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { registrar } from '../services/authService.js'
import RegistroPage from './RegistroPage.jsx'

// No llamamos al back de verdad: reemplazamos authService por uno falso
vi.mock('../services/authService.js')

describe('RegistroPage', () => {
  test('muestra el formulario de registro', () => {
    render(
      <MemoryRouter>
        <RegistroPage />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', {
        name: 'Registro de usuario',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Registrarse',
      }),
    ).toBeInTheDocument()
  })

  test('carga las comunas y limpia la comuna al cambiar de región', () => {
    render(
      <MemoryRouter>
        <RegistroPage />
      </MemoryRouter>,
    )

    const selectorRegion = screen.getByLabelText('Región')
    const selectorComuna = screen.getByLabelText('Comuna')

    expect(selectorComuna).toHaveDisplayValue(
      'Seleccione primero una región',
    )

    fireEvent.change(selectorRegion, {
      target: { value: '0' },
    })

    expect(selectorComuna.options.length).toBeGreaterThan(1)

    const primeraComuna = selectorComuna.options[1].value

    fireEvent.change(selectorComuna, {
      target: { value: primeraComuna },
    })

    expect(selectorComuna.value).toBe(primeraComuna)

    fireEvent.change(selectorRegion, {
      target: { value: '1' },
    })

    expect(selectorComuna.value).toBe('')
  })

  test('muestra el error del RUN al enviar el formulario vacío', () => {
    render(
      <MemoryRouter>
        <RegistroPage />
      </MemoryRouter>,
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Registrarse',
      }),
    )

    expect(
      screen.getByText('Debe ingresar su RUN.'),
    ).toBeInTheDocument()
  })
})
describe('RegistroPage con el back', () => {
  function llenarFormularioValido() {
    const escribir = (etiqueta, valor) =>
      fireEvent.change(screen.getByLabelText(etiqueta), {
        target: { value: valor },
      })

    escribir('RUN (sin puntos ni guion)', '123456785')
    escribir('Nombre', 'Ana')
    escribir('Apellidos', 'Pérez Soto')
    escribir('Correo electrónico', 'ana@gmail.com')
    escribir('Contraseña', 'clave12345')
    escribir('Región', '0')
    escribir('Comuna', screen.getByLabelText('Comuna').options[1].value)
    escribir('Dirección', 'Calle 123')
  }

  function mostrarPagina() {
    render(
      <MemoryRouter>
        <RegistroPage />
      </MemoryRouter>,
    )
  }

  function enviar() {
    fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }))
  }

  beforeEach(() => {
    vi.resetAllMocks()
  })

  test('rechaza una contraseña de menos de 8 caracteres', () => {
    mostrarPagina()
    llenarFormularioValido()
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'corta12' },
    })
    enviar()

    expect(
      screen.getByText('La contraseña debe tener entre 8 y 100 caracteres.'),
    ).toBeInTheDocument()
    expect(registrar).not.toHaveBeenCalled()
  })

  test('envía nombre completo, email y contraseña al back', async () => {
    registrar.mockResolvedValue({ id: 5, rol: 'CLIENTE' })

    mostrarPagina()
    llenarFormularioValido()
    enviar()

    expect(
      await screen.findByText('Cuenta creada. Ahora puedes iniciar sesión.'),
    ).toBeInTheDocument()
    expect(registrar).toHaveBeenCalledWith(
      'Ana Pérez Soto',
      'ana@gmail.com',
      'clave12345',
    )
  })

  test('muestra el error del back cuando el email ya existe', async () => {
    registrar.mockRejectedValue({
      response: {
        status: 409,
        data: { message: 'El email ya está registrado' },
      },
    })

    mostrarPagina()
    llenarFormularioValido()
    enviar()

    expect(
      await screen.findByText('El email ya está registrado'),
    ).toBeInTheDocument()
  })
})
