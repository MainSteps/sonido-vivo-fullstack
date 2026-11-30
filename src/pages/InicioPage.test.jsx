import { afterEach, describe, expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import InicioPage from './InicioPage.jsx'
import api from '../services/api.js'

const productosApi = [1, 2, 3, 4, 5].map((id) => ({
  id,
  nombre: `Producto ${id}`,
  descripcion: '',
  categoria: 'accesorios',
  precio: 10000 * id,
  stock: 3,
  imagenUrl: '',
}))

function renderizarInicio() {
  return render(
    <MemoryRouter>
      <InicioPage />
    </MemoryRouter>,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('InicioPage', () => {
  test('muestra cuatro destacados desde la API con enlace por id', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({ data: { content: productosApi } })

    renderizarInicio()

    expect(screen.getByRole('status')).toHaveTextContent('Cargando productos...')
    expect(await screen.findByRole('heading', { name: 'Producto 1' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Producto 5' })).not.toBeInTheDocument()

    const enlaces = screen.getAllByRole('link', { name: 'Ver producto' })
    expect(enlaces).toHaveLength(4)
    expect(enlaces[0]).toHaveAttribute('href', '/productos/1')
  })

  test('muestra un error si la API no responde', async () => {
    vi.spyOn(api, 'get').mockRejectedValue(new Error('sin conexión'))

    renderizarInicio()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos cargar los productos destacados.',
    )
  })
})
