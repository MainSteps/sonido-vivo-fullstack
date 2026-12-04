import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, test } from 'vitest'
import { AuthProvider } from '../context/AuthProvider.jsx'
import { CarritoProvider } from '../context/CarritoProvider.jsx'
import { guardarSesion } from '../services/sesionService.js'
import SiteHeader from './SiteHeader.jsx'

function iniciarSesionComo(rol) {
  guardarSesion({
    token: 'abc',
    usuario: { id: 1, nombre: 'Ana', email: 'ana@gmail.com', rol },
    expiraEn: new Date(Date.now() + 3600000).toISOString(),
  })
}

function mostrarMenu() {
  render(
    <MemoryRouter>
      <AuthProvider>
        <CarritoProvider>
          <SiteHeader />
        </CarritoProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}

function hayEnlace(nombre) {
  return screen.queryByRole('link', { name: nombre }) !== null
}

describe('menú del SiteHeader según el rol', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('invitado: ve Iniciar sesión y Registrarse, y no ve Administración', () => {
    mostrarMenu()

    expect(hayEnlace('Productos')).toBe(true)
    expect(hayEnlace('Iniciar sesión')).toBe(true)
    expect(hayEnlace('Registrarse')).toBe(true)
    expect(hayEnlace('Administración')).toBe(false)
    expect(hayEnlace('Órdenes')).toBe(false)
    expect(hayEnlace('Mis órdenes')).toBe(false)
    expect(
      screen.queryByRole('button', { name: 'Cerrar sesión' }),
    ).not.toBeInTheDocument()
  })

  test('CLIENTE: ve Cerrar sesión y no ve Administración ni Iniciar sesión', () => {
    iniciarSesionComo('CLIENTE')

    mostrarMenu()

    expect(hayEnlace('Productos')).toBe(true)
    expect(hayEnlace('Administración')).toBe(false)
    expect(hayEnlace('Mis órdenes')).toBe(true)
    expect(hayEnlace('Órdenes')).toBe(false)
    expect(hayEnlace('Iniciar sesión')).toBe(false)
    expect(hayEnlace('Registrarse')).toBe(false)
    expect(
      screen.getByRole('button', { name: 'Cerrar sesión' }),
    ).toBeInTheDocument()
  })

  test('VENDEDOR: no ve Administración', () => {
    iniciarSesionComo('VENDEDOR')

    mostrarMenu()

    expect(hayEnlace('Productos')).toBe(true)
    expect(hayEnlace('Administración')).toBe(false)
    expect(hayEnlace('Órdenes')).toBe(true)
    expect(hayEnlace('Mis órdenes')).toBe(false)
    expect(
      screen.getByRole('button', { name: 'Cerrar sesión' }),
    ).toBeInTheDocument()
  })

  test('ADMIN: ve Administración', () => {
    iniciarSesionComo('ADMIN')

    mostrarMenu()

    expect(hayEnlace('Administración')).toBe(true)
    expect(hayEnlace('Órdenes')).toBe(true)
    expect(hayEnlace('Iniciar sesión')).toBe(false)
  })
})
