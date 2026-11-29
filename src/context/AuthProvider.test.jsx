import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { AuthProvider } from './AuthProvider.jsx'
import { useAuth } from './AuthContext.js'
import { login } from '../services/authService.js'
import { guardarSesion, leerSesion } from '../services/sesionService.js'
import api from '../services/api.js'

// No llamamos al back de verdad
vi.mock('../services/authService.js')

const usuario = { id: 1, nombre: 'Ana', email: 'ana@gmail.com', rol: 'CLIENTE' }

function fechaEnHoras(horas) {
  return new Date(Date.now() + horas * 3600000).toISOString()
}

// Componente de prueba: muestra lo que entrega el contexto
function Prueba() {
  const { usuario, estaLogueado, login, logout } = useAuth()

  return (
    <div>
      <p>{estaLogueado ? `Sesión de ${usuario.nombre}` : 'Sin sesión'}</p>
      <button onClick={() => login('ana@gmail.com', 'clave12345')}>
        Entrar
      </button>
      <button onClick={logout}>Salir</button>
    </div>
  )
}

function mostrar() {
  render(
    <MemoryRouter initialEntries={['/']}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Prueba />} />
          <Route path="/login" element={<p>Pantalla de login</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('AuthProvider', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetAllMocks()
  })

  test('empieza sin sesión si no hay nada guardado', () => {
    mostrar()

    expect(screen.getByText('Sin sesión')).toBeInTheDocument()
  })

  test('restaura la sesión guardada si no ha expirado', () => {
    guardarSesion({ token: 'abc', usuario, expiraEn: fechaEnHoras(1) })

    mostrar()

    expect(screen.getByText('Sesión de Ana')).toBeInTheDocument()
  })

  test('no restaura una sesión expirada', () => {
    guardarSesion({ token: 'abc', usuario, expiraEn: fechaEnHoras(-1) })

    mostrar()

    expect(screen.getByText('Sin sesión')).toBeInTheDocument()
  })

  test('login guarda el token y el usuario en localStorage', async () => {
    login.mockResolvedValue({
      token: 'token-nuevo',
      tipo: 'Bearer',
      expiraEn: fechaEnHoras(1),
      usuario,
    })

    mostrar()
    fireEvent.click(screen.getByText('Entrar'))

    expect(await screen.findByText('Sesión de Ana')).toBeInTheDocument()
    expect(leerSesion().token).toBe('token-nuevo')
  })

  test('logout limpia la sesión y va a /login', () => {
    guardarSesion({ token: 'abc', usuario, expiraEn: fechaEnHoras(1) })

    mostrar()
    fireEvent.click(screen.getByText('Salir'))

    expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
    expect(leerSesion()).toBeNull()
  })

  test('un 401 del back cierra la sesión y va a /login', async () => {
    guardarSesion({ token: 'abc', usuario, expiraEn: fechaEnHoras(1) })

    // El back responde 401 a cualquier petición
    api.defaults.adapter = (config) =>
      Promise.reject(
        Object.assign(new Error('401'), {
          config,
          response: { status: 401, data: {}, config },
        }),
      )

    mostrar()
    expect(screen.getByText('Sesión de Ana')).toBeInTheDocument()

    await act(async () => {
      await api.get('/productos').catch(() => {})
    })

    expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
    expect(leerSesion()).toBeNull()
  })
})
