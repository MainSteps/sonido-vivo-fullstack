import { afterEach, describe, expect, test, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminProductosPage from './AdminProductosPage.jsx'

const PRODUCTO_INICIAL = {
  id: 1,
  nombre: 'Guitarra de prueba',
  categoria: 'Guitarras',
  precio: 100000,
  stock: 3,
  imagen: '/images/producto-guitarra.svg',
  descripcion: 'Producto ficticio para la prueba.',
}

function crearServicioSimulado(productosIniciales = [PRODUCTO_INICIAL]) {
  let productos = productosIniciales.map((producto) => ({ ...producto }))

  const servicio = {
    listarProductosApi: vi.fn(async () => productos.map((producto) => ({ ...producto }))),
    crearProductoApi: vi.fn(async (datos) => {
      const producto = {
        ...datos,
        id: 2,
        nombre: datos.nombre.trim(),
        precio: Number(datos.precio),
        stock: Number(datos.stock),
      }
      productos = [...productos, producto]
      return producto
    }),
    actualizarProductoApi: vi.fn(async (idActual, datos) => {
      const producto = {
        ...datos,
        id: idActual,
        nombre: datos.nombre.trim(),
        precio: Number(datos.precio),
        stock: Number(datos.stock),
      }
      productos = productos.map((actual) =>
        actual.id === idActual ? producto : actual,
      )
      return producto
    }),
    eliminarProductoApi: vi.fn(async (id) => {
      productos = productos.filter((actual) => actual.id !== id)
    }),
  }

  return servicio
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('administración de productos', () => {
  test('crea, edita y elimina mediante el servicio simulado', async () => {
    const usuario = userEvent.setup()
    const servicio = crearServicioSimulado()
    vi.spyOn(globalThis, 'confirm').mockReturnValue(true)

    render(
      <MemoryRouter>
        <AdminProductosPage servicio={servicio} />
      </MemoryRouter>,
    )

    await usuario.type(screen.getByLabelText('Nombre'), 'Amplificador Mini')
    await usuario.selectOptions(screen.getByLabelText('Categoría'), 'Audio')
    await usuario.type(screen.getByLabelText('Precio'), '79990')
    await usuario.type(screen.getByLabelText('Stock'), '5')
    await usuario.type(
      screen.getByLabelText('URL de imagen'),
      '/images/producto-microfono.svg',
    )
    await usuario.type(
      screen.getByLabelText('Descripción'),
      'Amplificador ficticio para ensayo.',
    )
    await usuario.click(screen.getByRole('button', { name: 'Crear producto' }))

    expect(servicio.crearProductoApi).toHaveBeenCalledWith(
      expect.objectContaining({ nombre: 'Amplificador Mini' }),
    )
    expect(await screen.findByText('Producto creado correctamente.')).toBeInTheDocument()
    expect(await screen.findByText('Amplificador Mini')).toBeInTheDocument()

    await usuario.click(
      screen.getByRole('button', { name: 'Editar Amplificador Mini' }),
    )
    const campoNombre = screen.getByLabelText('Nombre')
    await usuario.clear(campoNombre)
    await usuario.type(campoNombre, 'Amplificador Mini Pro')
    await usuario.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(servicio.actualizarProductoApi).toHaveBeenCalledWith(
      2,
      expect.objectContaining({ nombre: 'Amplificador Mini Pro' }),
    )
    expect(await screen.findByText('Amplificador Mini Pro')).toBeInTheDocument()

    const fila = screen.getByText('Amplificador Mini Pro').closest('tr')
    await usuario.click(
      within(fila).getByRole('button', { name: 'Eliminar Amplificador Mini Pro' }),
    )

    expect(globalThis.confirm).toHaveBeenCalledWith(
      '¿Eliminar Amplificador Mini Pro del catálogo?',
    )
    expect(servicio.eliminarProductoApi).toHaveBeenCalledWith(2)
    expect(await screen.findByText('Producto eliminado correctamente.')).toBeInTheDocument()
    expect(screen.queryByText('Amplificador Mini Pro')).not.toBeInTheDocument()
  }, 10000)

  test('presenta los errores de validación devueltos por el servicio', async () => {
    const usuario = userEvent.setup()
    const servicio = crearServicioSimulado([])

    render(
      <MemoryRouter>
        <AdminProductosPage servicio={servicio} />
      </MemoryRouter>,
    )
    await usuario.click(screen.getByRole('button', { name: 'Crear producto' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Revisa los datos ingresados.')
    expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('No hay productos registrados')).toBeInTheDocument()
  })
})
