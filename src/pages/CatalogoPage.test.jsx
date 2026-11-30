import { beforeEach, describe, expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useCarrito } from '../context/CarritoContext.js'
import { CarritoProvider } from '../context/CarritoProvider.jsx'
import CatalogoPage from './CatalogoPage.jsx'
import ProductoDetallePage from './ProductoDetallePage.jsx'
import api from '../services/api.js'
import { PRODUCTOS_INICIALES } from '../data/productos.js'

const productosApi = PRODUCTOS_INICIALES.map((producto, indice) => ({
  ...producto,
  id: indice + 1,
  imagenUrl: producto.imagen,
}))

beforeEach(() => {
  vi.spyOn(api, 'get').mockImplementation((ruta) => {
    if (ruta === '/productos') return Promise.resolve({ data: { content: productosApi } })
    const producto = productosApi.find((item) => String(item.id) === ruta.split('/').at(-1))
    return producto
      ? Promise.resolve({ data: producto })
      : Promise.reject({ response: { status: 404 } })
  })
})

function renderizarConCarrito(contenido) {
  return render(
    <MemoryRouter>
      <CarritoProvider>{contenido}</CarritoProvider>
    </MemoryRouter>,
  )
}

function EstadoCarritoPrueba() {
  const { items } = useCarrito()
  return <p aria-label="Productos en carrito">{items.length}</p>
}

describe('catálogo de productos', () => {
  test('renderiza el listado completo desde el servicio', async () => {
    renderizarConCarrito(<CatalogoPage />)

    expect(await screen.findAllByRole('article')).toHaveLength(6)
    expect(
      screen.getByRole('heading', { name: 'Guitarra eléctrica Aurora' }),
    ).toBeInTheDocument()
  })

  test('combina el filtro de categoría con la búsqueda', async () => {
    const user = userEvent.setup()

    renderizarConCarrito(<CatalogoPage />)

    await screen.findAllByRole('article')

    await user.selectOptions(
      screen.getByLabelText('Filtrar por categoría'),
      'Audio',
    )
    expect(screen.getAllByRole('article')).toHaveLength(2)

    await user.type(screen.getByLabelText('Buscar productos'), 'studio')

    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(
      screen.getByRole('heading', { name: 'Audífonos Studio One' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Micrófono Stage Dynamic' }),
    ).not.toBeInTheDocument()
  })

  test('muestra una explicación y regreso seguro para un producto inexistente', async () => {
    render(
      <MemoryRouter initialEntries={['/productos/NO-EXISTE']}>
        <CarritoProvider>
          <Routes>
            <Route path="/productos/:id" element={<ProductoDetallePage />} />
          </Routes>
        </CarritoProvider>
      </MemoryRouter>,
    )

    expect(
      await screen.findByRole('heading', { name: 'No encontramos ese producto' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Volver al catálogo' }),
    ).toHaveAttribute('href', '/productos')
  })

  test('agrega un producto desde la vista de detalle', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/productos/1']}>
        <CarritoProvider>
          <EstadoCarritoPrueba />
          <Routes>
            <Route path="/productos/:id" element={<ProductoDetallePage />} />
          </Routes>
        </CarritoProvider>
      </MemoryRouter>,
    )

    await user.click(await screen.findByRole('button', { name: 'Agregar al carrito' }))

    expect(screen.getByLabelText('Productos en carrito')).toHaveTextContent('1')
  })
})
