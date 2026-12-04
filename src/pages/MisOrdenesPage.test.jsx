import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { listarMisOrdenes } from '../services/ordenesService.js'
import MisOrdenesPage from './MisOrdenesPage.jsx'

vi.mock('../services/ordenesService.js', () => ({
  listarMisOrdenes: vi.fn(),
}))

describe('MisOrdenesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('muestra carga y luego las órdenes del cliente', async () => {
    listarMisOrdenes.mockResolvedValue([{
      id: 7,
      fecha: '2026-12-04T12:00:00Z',
      estado: 'CREADA',
      total: 659980,
      detalles: [{
        productoId: 1,
        productoNombre: 'Guitarra eléctrica Aurora',
        cantidad: 2,
        subtotal: 659980,
      }],
    }])

    render(<MemoryRouter><MisOrdenesPage /></MemoryRouter>)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando')
    expect(await screen.findByText('Guitarra eléctrica Aurora × 2')).toBeInTheDocument()
    expect(screen.getByText('Orden #7')).toBeInTheDocument()
  })

  test('muestra un mensaje si la API falla', async () => {
    listarMisOrdenes.mockRejectedValue({
      response: { data: { message: 'No fue posible listar las órdenes' } },
    })

    render(<MemoryRouter><MisOrdenesPage /></MemoryRouter>)

    expect(await screen.findByRole('alert'))
      .toHaveTextContent('No fue posible listar las órdenes')
  })
})
