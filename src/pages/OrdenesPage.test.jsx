import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { listarOrdenes } from '../services/ordenesService.js'
import OrdenesPage from './OrdenesPage.jsx'

vi.mock('../services/ordenesService.js', () => ({
  listarOrdenes: vi.fn(),
}))

describe('OrdenesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('lista órdenes con enlace a su detalle', async () => {
    listarOrdenes.mockResolvedValue([{
      id: 18,
      usuarioNombre: 'Cliente Prueba',
      fecha: '2026-12-04T12:00:00Z',
      estado: 'CREADA',
      total: 329990,
    }])

    render(<MemoryRouter><OrdenesPage /></MemoryRouter>)

    expect(await screen.findByText('Cliente Prueba')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver detalle' }))
      .toHaveAttribute('href', '/admin/ordenes/18')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  test('informa el error del backend', async () => {
    listarOrdenes.mockRejectedValue({
      response: { data: { message: 'Acceso denegado' } },
    })

    render(<MemoryRouter><OrdenesPage /></MemoryRouter>)

    expect(await screen.findByRole('alert')).toHaveTextContent('Acceso denegado')
  })
})
