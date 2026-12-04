import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, test } from 'vitest'
import App from './App'
import { guardarSesion } from './services/sesionService.js'

function iniciarSesionComo(rol) {
  guardarSesion({
    token: 'abc',
    usuario: { id: 1, nombre: 'Ana', email: 'ana@gmail.com', rol },
    expiraEn: new Date(Date.now() + 3600000).toISOString(),
  })
}

function irA(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  )
}

describe('acceso a /admin/productos según el rol', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('un invitado es enviado a iniciar sesión', () => {
    irA('/admin/productos')

    expect(
      screen.getByRole('heading', { name: 'Iniciar sesión' }),
    ).toBeInTheDocument()
  })

  test('un CLIENTE ve la página sin permisos', () => {
    iniciarSesionComo('CLIENTE')

    irA('/admin/productos')

    expect(
      screen.getByRole('heading', { name: 'Sin permisos' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Crear producto' }),
    ).not.toBeInTheDocument()
  })

  test('un VENDEDOR ve la página sin permisos y ningún botón de edición', () => {
    iniciarSesionComo('VENDEDOR')

    irA('/admin/productos')

    expect(
      screen.getByRole('heading', { name: 'Sin permisos' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Eliminar/ }),
    ).not.toBeInTheDocument()
  })

  test('un ADMIN entra al formulario de administración de productos', async () => {
    iniciarSesionComo('ADMIN')

    irA('/admin/productos')

    expect(
      await screen.findByRole('heading', { name: 'Crear producto' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Sin permisos' }),
    ).not.toBeInTheDocument()
  })

  test('un VENDEDOR ve el catálogo sin botones de administración', () => {
    iniciarSesionComo('VENDEDOR')

    irA('/productos')

    expect(
      screen.queryByRole('button', { name: /Eliminar/ }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Crear producto/ }),
    ).not.toBeInTheDocument()
  })

  test('cualquier rol puede abrir la página sin permisos directamente', () => {
    irA('/sin-permisos')

    expect(
      screen.getByRole('heading', { name: 'Sin permisos' }),
    ).toBeInTheDocument()
  })

  test('un CLIENTE no puede abrir la lista administrativa de órdenes', () => {
    iniciarSesionComo('CLIENTE')

    irA('/admin/ordenes')

    expect(screen.getByRole('heading', { name: 'Sin permisos' }))
      .toBeInTheDocument()
  })

  test('un VENDEDOR puede abrir la lista de órdenes de solo lectura', () => {
    iniciarSesionComo('VENDEDOR')

    irA('/admin/ordenes')

    expect(screen.getByRole('heading', { name: 'Órdenes de clientes' }))
      .toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Eliminar|Editar/ }))
      .not.toBeInTheDocument()
  })
})
