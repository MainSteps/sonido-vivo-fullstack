import { beforeEach, describe, expect, test, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { guardarSesion } from './services/sesionService.js'
import api from './services/api.js'
import { PRODUCTOS_INICIALES } from './data/productos.js'

describe('Rutas de la aplicación', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.spyOn(api, 'get').mockResolvedValue({ data: {
      content: PRODUCTOS_INICIALES.map((producto, indice) => ({
        ...producto, id: indice + 1, imagenUrl: producto.imagen,
      })),
    } })
  })

  test('muestra la página de inicio', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', {
        name: 'Instrumentos para crear tu propio sonido',
      }),
    ).toBeInTheDocument()
  })

  test('muestra la marca, los enlaces principales y permite abrir el menú', async () => {
    const usuario = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('link', { name: 'Sonido Vivo, inicio' }),
    ).toBeInTheDocument()

    const navegacion = screen.getByRole('navigation', {
      name: 'Navegación principal',
    })
    const botonMenu = screen.getByRole('button', { name: 'Menú' })

    expect(within(navegacion).getByRole('link', { name: 'Inicio' })).toBeInTheDocument()
    expect(within(navegacion).getByRole('link', { name: 'Blog' })).toBeInTheDocument()
    expect(botonMenu).toHaveAttribute('aria-expanded', 'false')

    await usuario.click(botonMenu)

    expect(botonMenu).toHaveAttribute('aria-expanded', 'true')
    expect(navegacion).toHaveClass('is-open')
  })

  test('permite entrar al blog desde la navegación', async () => {
    const usuario = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    await usuario.click(screen.getByRole('link', { name: 'Blog' }))

    expect(
      screen.getByRole('heading', { name: 'Blog de Sonido Vivo' }),
    ).toBeInTheDocument()
  })

  test('la navegación de administración ya no tiene la página de usuarios', async () => {
    const usuario = userEvent.setup()

    guardarSesion({
      token: 'abc',
      usuario: { id: 1, nombre: 'Admin', email: 'admin@sonidovivo.cl', rol: 'ADMIN' },
      expiraEn: new Date(Date.now() + 3600000).toISOString(),
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    await usuario.click(screen.getByRole('link', { name: 'Administración' }))

    expect(
      screen.getByRole('heading', { name: 'Productos' }),
    ).toBeInTheDocument()

    const navegacionAdministracion = screen.getByRole('navigation', {
      name: 'Navegación de administración',
    })

    expect(
      within(navegacionAdministracion).queryByRole('link', { name: 'Usuarios' }),
    ).not.toBeInTheDocument()
  })

  test('la dirección /admin/usuarios muestra la página no encontrada', () => {
    render(
      <MemoryRouter initialEntries={['/admin/usuarios']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Página no encontrada' }),
    ).toBeInTheDocument()
  })

  test('muestra la página nosotros', () => {
    render(
      <MemoryRouter initialEntries={['/nosotros']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', {
        name: 'La música se disfruta mejor cuando se comparte',
      }),
    ).toBeInTheDocument()
  })

  test('muestra el detalle de un artículo existente', () => {
    render(
      <MemoryRouter initialEntries={['/blog/preparar-primer-ensayo']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Cómo preparar tu primer ensayo' }),
    ).toBeInTheDocument()
  })

  test('muestra un estado comprensible si el artículo no existe', () => {
    render(
      <MemoryRouter initialEntries={['/blog/no-existe']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Artículo no encontrado' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Ver artículos' }),
    ).toHaveAttribute('href', '/blog')
  })

  test('muestra la página de error para una ruta inexistente', () => {
    render(
      <MemoryRouter initialEntries={['/esta-ruta-no-existe']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Página no encontrada' }),
    ).toBeInTheDocument()
  })

  test('permite agregar un producto desde el catálogo y verlo en el carrito', async () => {
    const usuario = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/productos']}>
        <App />
      </MemoryRouter>,
    )

    const guitarra = (await screen.findByRole('heading', { name: 'Guitarra eléctrica Aurora' }))
      .closest('article')

    await usuario.click(
      within(guitarra).getByRole('button', { name: 'Agregar al carrito' }),
    )
    await usuario.click(screen.getByRole('link', { name: 'Ver carrito' }))

    expect(
      screen.getByRole('heading', { name: 'Guitarra eléctrica Aurora' }),
    ).toBeInTheDocument()
    expect(
      screen.getByLabelText('Cantidad de Guitarra eléctrica Aurora'),
    ).toHaveValue(1)
  })

  test('actualiza el contador del encabezado al agregar un producto', async () => {
    const usuario = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/productos']}>
        <App />
      </MemoryRouter>,
    )

    const guitarra = (await screen.findByRole('heading', { name: 'Guitarra eléctrica Aurora' }))
      .closest('article')

    await usuario.click(
      within(guitarra).getByRole('button', { name: 'Agregar al carrito' }),
    )

    expect(
      screen.getByRole('link', { name: 'Ver carrito, 1 producto' }),
    ).toBeInTheDocument()
  })

  test('sin sesión el menú muestra Iniciar sesión y Registrarse', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Registrarse' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).not.toBeInTheDocument()
  })

  test('con sesión el menú muestra el nombre y permite cerrar sesión', async () => {
    const usuario = userEvent.setup()

    guardarSesion({
      token: 'abc',
      usuario: { id: 1, nombre: 'Ana', email: 'ana@gmail.com', rol: 'CLIENTE' },
      expiraEn: new Date(Date.now() + 3600000).toISOString(),
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(screen.getByText('Hola, Ana')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Iniciar sesión' })).not.toBeInTheDocument()

    await usuario.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(localStorage.getItem('sonidoVivoSesion')).toBeNull()
  })
})
