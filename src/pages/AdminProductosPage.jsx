import { useEffect, useState } from 'react'
import AdminNavigation from '../components/AdminNavigation.jsx'
import { CATEGORIAS_PRODUCTO } from '../data/productos.js'
import * as productosService from '../services/productosService.js'
import { formatearPrecio } from '../utils/formatoPrecio.js'

const FORMULARIO_VACIO = {
  nombre: '',
  categoria: '',
  precio: '',
  stock: '',
  imagenUrl: '',
  descripcion: '',
}

function AdminProductosPage({ servicio = productosService }) {
  const [productos, setProductos] = useState([])
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO)
  const [idEnEdicion, setIdEnEdicion] = useState(null)
  const [errores, setErrores] = useState({})
  const [mensaje, setMensaje] = useState(null)
  const [cargando, setCargando] = useState(true)

  const estaEditando = idEnEdicion !== null

  useEffect(() => {
    let activo = true
    servicio.listarProductosApi().then((datos) => {
      if (activo) setProductos(datos)
    }).catch(() => {
      if (activo) setMensaje({ tipo: 'error', texto: 'No pudimos cargar los productos.' })
    }).finally(() => {
      if (activo) setCargando(false)
    })
    return () => { activo = false }
  }, [servicio])

  async function actualizarListado() {
    setProductos(await servicio.listarProductosApi())
  }

  function limpiarFormulario() {
    setFormulario(FORMULARIO_VACIO)
    setIdEnEdicion(null)
    setErrores({})
  }

  function cambiarCampo(event) {
    const { name, value } = event.target
    setFormulario((actual) => ({ ...actual, [name]: value }))
    setErrores((actuales) => ({ ...actuales, [name]: undefined }))
    setMensaje(null)
  }

  async function guardarProducto(event) {
    event.preventDefault()
    const nuevosErrores = {}
    if (!formulario.nombre.trim()) nuevosErrores.nombre = 'El nombre es obligatorio.'
    if (formulario.precio === '' || Number(formulario.precio) < 0) nuevosErrores.precio = 'Ingresa un precio válido.'
    if (formulario.stock === '' || !Number.isInteger(Number(formulario.stock)) || Number(formulario.stock) < 0) nuevosErrores.stock = 'Ingresa un stock válido.'
    if (Object.keys(nuevosErrores).length) {
      setErrores(nuevosErrores)
      setMensaje({ tipo: 'error', texto: 'Revisa los datos ingresados.' })
      return
    }
    try {
      if (estaEditando) await servicio.actualizarProductoApi(idEnEdicion, formulario)
      else await servicio.crearProductoApi(formulario)
      await actualizarListado()
      limpiarFormulario()
      setMensaje({ tipo: 'exito', texto: estaEditando ? 'Producto actualizado correctamente.' : 'Producto creado correctamente.' })
    } catch (fallo) {
      setMensaje({ tipo: 'error', texto: fallo.response?.status === 401 ? 'Inicia sesión para administrar productos.' : 'No pudimos guardar el producto.' })
    }
  }

  function comenzarEdicion(producto) {
    setIdEnEdicion(producto.id)
    setFormulario({
      nombre: producto.nombre,
      categoria: producto.categoria,
      precio: String(producto.precio),
      stock: String(producto.stock),
      imagenUrl: producto.imagen,
      descripcion: producto.descripcion,
    })
    setErrores({})
    setMensaje(null)
  }

  function cancelarEdicion() {
    limpiarFormulario()
    setMensaje(null)
  }

  async function confirmarEliminacion(producto) {
    const confirmado = globalThis.confirm(
      `¿Eliminar ${producto.nombre} del catálogo?`,
    )
    if (!confirmado) return

    try {
      await servicio.eliminarProductoApi(producto.id)
      if (idEnEdicion === producto.id) limpiarFormulario()
      await actualizarListado()
      setMensaje({ tipo: 'exito', texto: 'Producto eliminado correctamente.' })
    } catch (fallo) {
      setMensaje({ tipo: 'error', texto: fallo.response?.status === 401 ? 'Inicia sesión para administrar productos.' : 'No pudimos eliminar el producto.' })
    }
  }

  return (
    <main className="admin-products-page">
      <AdminNavigation />

      <header className="admin-products-header">
        <div>
          <p className="eyebrow">Administración</p>
          <h1>Productos</h1>
          <p>
            Crea, consulta, edita y elimina productos del catálogo.
          </p>
        </div>
        <span className="admin-products-count">
          {productos.length} {productos.length === 1 ? 'producto' : 'productos'}
        </span>
      </header>

      {mensaje ? (
        <p
          className={`admin-message admin-message--${mensaje.tipo}`}
          role={mensaje.tipo === 'error' ? 'alert' : 'status'}
        >
          {mensaje.texto}
        </p>
      ) : null}
      {cargando ? <p role="status">Cargando productos...</p> : null}

      <div className="admin-products-layout">
        <section className="admin-form-panel" aria-labelledby="titulo-formulario-producto">
          <p className="eyebrow">{estaEditando ? 'Edición' : 'Nuevo registro'}</p>
          <h2 id="titulo-formulario-producto">
            {estaEditando ? 'Editar producto' : 'Crear producto'}
          </h2>

          <form className="admin-product-form" noValidate onSubmit={guardarProducto}>
            <Campo
              error={errores.nombre}
              id="producto-nombre"
              label="Nombre"
              name="nombre"
              onChange={cambiarCampo}
              placeholder="Nombre del producto"
              value={formulario.nombre}
            />

            <div className="field">
              <label htmlFor="producto-categoria">Categoría</label>
              <select
                aria-describedby={errores.categoria ? 'producto-categoria-error' : undefined}
                aria-invalid={Boolean(errores.categoria)}
                id="producto-categoria"
                name="categoria"
                onChange={cambiarCampo}
                value={formulario.categoria}
              >
                <option value="">Selecciona una categoría</option>
                {CATEGORIAS_PRODUCTO.map((categoria) => (
                  <option key={categoria} value={categoria}>{categoria}</option>
                ))}
              </select>
              <ErrorCampo id="producto-categoria-error" mensaje={errores.categoria} />
            </div>

            <div className="admin-form-row">
              <Campo
                error={errores.precio}
                id="producto-precio"
                label="Precio"
                min="0"
                name="precio"
                onChange={cambiarCampo}
                placeholder="0"
                type="number"
                value={formulario.precio}
              />
              <Campo
                error={errores.stock}
                id="producto-stock"
                label="Stock"
                min="0"
                name="stock"
                onChange={cambiarCampo}
                placeholder="0"
                step="1"
                type="number"
                value={formulario.stock}
              />
            </div>

            <Campo
              id="producto-imagen"
              label="URL de imagen"
              name="imagenUrl"
              onChange={cambiarCampo}
              placeholder="/images/producto-guitarra.svg"
              value={formulario.imagenUrl}
            />

            <div className="field">
              <label htmlFor="producto-descripcion">Descripción</label>
              <textarea
                id="producto-descripcion"
                name="descripcion"
                onChange={cambiarCampo}
                placeholder="Descripción breve del producto"
                rows="4"
                value={formulario.descripcion}
              />
            </div>

            <div className="admin-form-actions">
              <button className="button button--primary" type="submit">
                {estaEditando ? 'Guardar cambios' : 'Crear producto'}
              </button>
              {estaEditando ? (
                <button
                  className="button button--secondary"
                  type="button"
                  onClick={cancelarEdicion}
                >
                  Cancelar edición
                </button>
              ) : null}
            </div>
          </form>
        </section>

        <section className="admin-list-panel" aria-labelledby="titulo-listado-productos">
          <div className="admin-list-heading">
            <div>
              <p className="eyebrow">Inventario</p>
              <h2 id="titulo-listado-productos">Listado de productos</h2>
            </div>
          </div>

          {!cargando && productos.length === 0 ? (
            <div className="admin-empty-state">
              <h3>No hay productos registrados</h3>
              <p>Utiliza el formulario para crear el primer producto.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-products-table">
                <thead>
                  <tr>
                    <th scope="col">Producto</th>
                    <th scope="col">Categoría</th>
                    <th scope="col">Precio</th>
                    <th scope="col">Stock</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productos.map((producto) => (
                    <tr key={producto.id}>
                      <td>
                        <strong>{producto.nombre}</strong>
                        <span>ID {producto.id}</span>
                      </td>
                      <td>{producto.categoria}</td>
                      <td>{formatearPrecio(producto.precio)}</td>
                      <td>{producto.stock}</td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            aria-label={`Editar ${producto.nombre}`}
                            type="button"
                            onClick={() => comenzarEdicion(producto)}
                          >
                            Editar
                          </button>
                          <button
                            aria-label={`Eliminar ${producto.nombre}`}
                            className="admin-delete-button"
                            type="button"
                            onClick={() => confirmarEliminacion(producto)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

function Campo({ ayuda, error, id, label, ...propiedades }) {
  const idError = `${id}-error`
  const idAyuda = `${id}-ayuda`
  const descripcion = [error ? idError : null, ayuda ? idAyuda : null]
    .filter(Boolean)
    .join(' ') || undefined

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        {...propiedades}
        aria-describedby={descripcion}
        aria-invalid={Boolean(error)}
        id={id}
      />
      {ayuda ? <span className="field-help" id={idAyuda}>{ayuda}</span> : null}
      <ErrorCampo id={idError} mensaje={error} />
    </div>
  )
}

function ErrorCampo({ id, mensaje }) {
  return mensaje ? <span className="field-error" id={id}>{mensaje}</span> : null
}

export default AdminProductosPage
