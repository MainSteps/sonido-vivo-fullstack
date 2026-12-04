import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { obtenerOrden } from '../services/ordenesService.js'
import OrdenDetallePage from './OrdenDetallePage.jsx'

vi.mock('../services/ordenesService.js', () => ({
  obtenerOrden: vi.fn(),
}))

function renderizarDetalle() {
  return render(
    <MemoryRouter initialEntries={['/admin/ordenes/18']}>
      <Routes>
        <Route path="/admin/ordenes/:id" element={<OrdenDetallePage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('OrdenDetallePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('consulta por id y muestra productos y total', async () => {
    obtenerOrden.mockResolvedValue({
      id: 18,
      usuarioNombre: 'Cliente Prueba',
      estado: 'CREADA',
      total: 329990,
      detalles: [{
        productoId: 1,
        productoNombre: 'Guitarra eléctrica Aurora',
        cantidad: 1,
        precioUnitario: 329990,
        subtotal: 329990,
      }],
    })

    renderizarDetalle()

    expect(await screen.findByText('Guitarra eléctrica Aurora × 1'))
      .toBeInTheDocument()
    expect(obtenerOrden).toHaveBeenCalledWith('18')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  test('muestra error si la orden no existe', async () => {
    obtenerOrden.mockRejectedValue({
      response: { data: { message: 'Orden no encontrada' } },
    })

    renderizarDetalle()

    expect(await screen.findByRole('alert')).toHaveTextContent('Orden no encontrada')
  })
})
