import { beforeEach, describe, expect, test, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import CarritoPage from './CarritoPage.jsx'
import {
  useCarrito,
} from '../context/CarritoContext.js'
import { CarritoProvider } from '../context/CarritoProvider.jsx'
import { AuthProvider } from '../context/AuthProvider.jsx'
import { CLAVE_CARRITO } from '../services/carritoService.js'
import { crearOrden } from '../services/ordenesService.js'
import { guardarSesion } from '../services/sesionService.js'

vi.mock('../services/ordenesService.js', () => ({
  crearOrden: vi.fn(),
}))

function ControlesPrueba() {
  const { agregarProducto } = useCarrito()

  return (
    <div>
      <button
        type="button"
        onClick={() => agregarProducto('SV-GUI-001')}
      >
        Agregar guitarra
      </button>
      <button
        type="button"
        onClick={() => agregarProducto('SV-GUI-001', 8)}
      >
        Agregar ocho guitarras
      </button>
      <button
        type="button"
        onClick={() => agregarProducto('SV-BAJ-002')}
      >
        Agregar bajo
      </button>
    </div>
  )
}

function renderizarCarrito() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <CarritoProvider>
          <ControlesPrueba />
          <CarritoPage />
        </CarritoProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('Carrito', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  test('agrega el mismo producto sin duplicar filas y actualiza el total', async () => {
    const usuario = userEvent.setup()
    renderizarCarrito()

    await usuario.click(
      screen.getByRole('button', { name: 'Agregar guitarra' }),
    )
    await usuario.click(
      screen.getByRole('button', { name: 'Agregar guitarra' }),
    )

    expect(
      screen.getAllByRole('heading', { name: 'Guitarra eléctrica Aurora' }),
    ).toHaveLength(1)
    expect(
      screen.getByLabelText('Cantidad de Guitarra eléctrica Aurora'),
    ).toHaveValue(2)
    expect(
      within(
        screen.getByRole('complementary', { name: 'Total de la compra' }),
      ).getByText(/659\.980/),
    ).toBeInTheDocument()
  })

  test('impide superar el stock disponible', async () => {
    const usuario = userEvent.setup()
    renderizarCarrito()

    await usuario.click(
      screen.getByRole('button', { name: 'Agregar ocho guitarras' }),
    )
    await usuario.click(
      screen.getByRole('button', { name: 'Agregar guitarra' }),
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Solo hay 8 unidades disponibles.',
    )
    expect(
      screen.getByLabelText('Cantidad de Guitarra eléctrica Aurora'),
    ).toHaveValue(8)
  })

  test('muestra el error de stock desde el control real del carrito', async () => {
    const usuario = userEvent.setup()
    renderizarCarrito()

    await usuario.click(
      screen.getByRole('button', { name: 'Agregar guitarra' }),
    )
    const cantidad = screen.getByLabelText(
      'Cantidad de Guitarra eléctrica Aurora',
    )
    await usuario.clear(cantidad)
    await usuario.type(cantidad, '9')
    await usuario.click(screen.getByRole('button', { name: 'Actualizar' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Solo hay 8 unidades disponibles.',
    )
    expect(cantidad).toHaveValue(1)
  })

  test('impide disminuir una cantidad bajo uno', async () => {
    const usuario = userEvent.setup()
    renderizarCarrito()

    await usuario.click(
      screen.getByRole('button', { name: 'Agregar guitarra' }),
    )
    const cantidad = screen.getByLabelText(
      'Cantidad de Guitarra eléctrica Aurora',
    )
    await usuario.clear(cantidad)
    await usuario.type(cantidad, '0')
    await usuario.click(screen.getByRole('button', { name: 'Actualizar' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'La cantidad mínima permitida es 1.',
    )
    expect(cantidad).toHaveValue(1)
  })

  test('elimina un producto y muestra inmediatamente el estado vacío', async () => {
    const usuario = userEvent.setup()
    renderizarCarrito()

    await usuario.click(
      screen.getByRole('button', { name: 'Agregar guitarra' }),
    )
    await usuario.click(
      screen.getByRole('button', { name: 'Eliminar' }),
    )

    expect(
      screen.getByRole('heading', { name: 'El carrito está vacío' }),
    ).toBeInTheDocument()
  })

  test('vacía todos los productos del carrito', async () => {
    const usuario = userEvent.setup()
    renderizarCarrito()

    await usuario.click(
      screen.getByRole('button', { name: 'Agregar guitarra' }),
    )
    await usuario.click(
      screen.getByRole('button', { name: 'Agregar bajo' }),
    )
    await usuario.click(
      screen.getByRole('button', { name: 'Vaciar carrito' }),
    )

    expect(
      screen.getByRole('heading', { name: 'El carrito está vacío' }),
    ).toBeInTheDocument()
  })

  test('restaura el carrito guardado al volver a cargar la aplicación', () => {
    localStorage.setItem(
      CLAVE_CARRITO,
      JSON.stringify([
        { codigoProducto: 'SV-GUI-001', cantidad: 2 },
      ]),
    )

    renderizarCarrito()

    expect(
      screen.getByLabelText('Cantidad de Guitarra eléctrica Aurora'),
    ).toHaveValue(2)
    expect(
      within(
        screen.getByRole('complementary', { name: 'Total de la compra' }),
      ).getByText(/659\.980/),
    ).toBeInTheDocument()
  })

  test('muestra el carrito vacío si el almacenamiento está corrupto', () => {
    localStorage.setItem(CLAVE_CARRITO, '{json-incompleto')

    renderizarCarrito()

    expect(
      screen.getByRole('heading', { name: 'El carrito está vacío' }),
    ).toBeInTheDocument()
  })

  test('un cliente confirma la compra y el carrito se vacía', async () => {
    guardarSesion({
      token: 'token-cliente',
      usuario: { id: 3, nombre: 'Michel', email: 'michel@test.com', rol: 'CLIENTE' },
      expiraEn: new Date(Date.now() + 3600000).toISOString(),
    })
    crearOrden.mockResolvedValue({ id: 12, total: 329990 })
    const usuario = userEvent.setup()
    renderizarCarrito()

    await usuario.click(screen.getByRole('button', { name: 'Agregar guitarra' }))
    await usuario.click(screen.getByRole('button', { name: 'Confirmar compra' }))

    expect(await screen.findByRole('heading', { name: 'Compra confirmada' }))
      .toBeInTheDocument()
    expect(screen.getByText(/orden #12/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'El carrito está vacío' }))
      .toBeInTheDocument()
  })

  test('un error de stock conserva los productos del carrito', async () => {
    guardarSesion({
      token: 'token-cliente',
      usuario: { id: 3, nombre: 'Michel', email: 'michel@test.com', rol: 'CLIENTE' },
      expiraEn: new Date(Date.now() + 3600000).toISOString(),
    })
    crearOrden.mockRejectedValue({
      response: { status: 409, data: { message: 'Stock insuficiente. Disponible: 0' } },
    })
    const usuario = userEvent.setup()
    renderizarCarrito()

    await usuario.click(screen.getByRole('button', { name: 'Agregar guitarra' }))
    await usuario.click(screen.getByRole('button', { name: 'Confirmar compra' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Stock insuficiente')
    expect(screen.getByLabelText('Cantidad de Guitarra eléctrica Aurora')).toHaveValue(1)
  })
})
