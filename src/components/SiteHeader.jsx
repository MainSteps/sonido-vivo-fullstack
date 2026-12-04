import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'
import { useCarrito } from '../context/CarritoContext.js'

const enlaces = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/productos', label: 'Productos' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/blog', label: 'Blog' },
  { to: '/contacto', label: 'Contacto' },
  { to: '/login', label: 'Iniciar sesión', soloInvitado: true },
  { to: '/registro', label: 'Registrarse', soloInvitado: true },
  { to: '/mis-ordenes', label: 'Mis órdenes', roles: ['CLIENTE'] },
  { to: '/admin/ordenes', label: 'Órdenes', roles: ['ADMIN', 'VENDEDOR'] },
  { to: '/admin/productos', label: 'Administración', roles: ['ADMIN'] },
]

function puedeVerEnlace(enlace, usuario) {
  if (enlace.soloInvitado) {
    return usuario === null
  }

  if (enlace.roles) {
    return usuario !== null && enlace.roles.includes(usuario.rol)
  }

  return true
}

function SiteHeader() {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const { items } = useCarrito()
  const { usuario, estaLogueado, logout } = useAuth()

  const enlacesVisibles = enlaces.filter((enlace) =>
    puedeVerEnlace(enlace, usuario),
  )
  const cantidadProductos = items.reduce(
    (total, item) => total + item.cantidad,
    0,
  )
  const etiquetaCarrito = `Ver carrito, ${cantidadProductos} ${
    cantidadProductos === 1 ? 'producto' : 'productos'
  }`

  return (
    <header className="site-header">
      <NavLink className="brand" to="/" aria-label="Sonido Vivo, inicio">
        <span aria-hidden="true">♪</span>
        <span>Sonido Vivo</span>
      </NavLink>

      <button
        className="menu-toggle"
        type="button"
        aria-expanded={menuAbierto}
        aria-controls="main-menu"
        onClick={() => setMenuAbierto(!menuAbierto)}
      >
        Menú
      </button>

      <nav
        id="main-menu"
        className={menuAbierto ? 'main-nav is-open' : 'main-nav'}
        aria-label="Navegación principal"
      >
        {enlacesVisibles.map((enlace) => (
          <NavLink
            key={enlace.to}
            to={enlace.to}
            end={enlace.end}
            className={({ isActive }) => (isActive ? 'nav-link activo' : 'nav-link')}
            onClick={() => setMenuAbierto(false)}
          >
            {enlace.label}
          </NavLink>
        ))}

        {estaLogueado && (
          <>
            <span className="nav-link">Hola, {usuario.nombre}</span>
            <button
              className="nav-link"
              type="button"
              onClick={() => {
                setMenuAbierto(false)
                logout()
              }}
            >
              Cerrar sesión
            </button>
          </>
        )}
      </nav>

      <NavLink
        aria-label={etiquetaCarrito}
        className="cart-link"
        to="/carrito"
      >
        Carrito <span aria-hidden="true">{cantidadProductos}</span>
      </NavLink>
    </header>
  )
}

export default SiteHeader
