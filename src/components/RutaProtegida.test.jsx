import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, test } from 'vitest'
import { AuthProvider } from '../context/AuthProvider.jsx'
import SinPermisosPage from '../pages/SinPermisosPage.jsx'
import { guardarSesion } from '../services/sesionService.js'
import RutaProtegida from './RutaProtegida.jsx'

function iniciarSesionComo(rol) {
  guardarSesion({
    token: 'abc',
    usuario: { id: 1, nombre: 'Ana', email: 'ana@gmail.com', rol },
    expiraEn: new Date(Date.now() + 3600000).toISOString(),
  })
}

function mostrar(roles) {
  render(
    <MemoryRouter initialEntries={['/privada']}>
      <AuthProvider>
        <Routes>
          <Route
            path="/privada"
            element={
              <RutaProtegida roles={roles}>
                <p>Contenido privado</p>
              </RutaProtegida>
            }
          />
          <Route path="/login" element={<p>Pantalla de login</p>} />
          <Route path="/sin-permisos" element={<SinPermisosPage />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('RutaProtegida', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('sin sesión redirige a /login', () => {
    mostrar(['ADMIN'])

    expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
    expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument()
  })

  test('un CLIENTE en una ruta de ADMIN ve la página sin permisos', () => {
    iniciarSesionComo('CLIENTE')

    mostrar(['ADMIN'])

    expect(
      screen.getByRole('heading', { name: 'Sin permisos' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument()
  })

  test('un VENDEDOR en una ruta de ADMIN ve la página sin permisos', () => {
    iniciarSesionComo('VENDEDOR')

    mostrar(['ADMIN'])

    expect(
      screen.getByRole('heading', { name: 'Sin permisos' }),
    ).toBeInTheDocument()
  })

  test('un ADMIN en una ruta de ADMIN ve el contenido', () => {
    iniciarSesionComo('ADMIN')

    mostrar(['ADMIN'])

    expect(screen.getByText('Contenido privado')).toBeInTheDocument()
  })

  test('acepta varios roles', () => {
    iniciarSesionComo('VENDEDOR')

    mostrar(['ADMIN', 'VENDEDOR'])

    expect(screen.getByText('Contenido privado')).toBeInTheDocument()
  })

  test('sin lista de roles basta con tener sesión', () => {
    iniciarSesionComo('CLIENTE')

    mostrar(undefined)

    expect(screen.getByText('Contenido privado')).toBeInTheDocument()
  })
})
