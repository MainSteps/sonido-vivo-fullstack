import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listarMisOrdenes } from '../services/ordenesService.js'
import { formatearPrecio } from '../utils/formatoPrecio.js'
import { mensajeDeError } from '../utils/mensajeError.js'

function formatearFecha(fecha) {
  return new Intl.DateTimeFormat('es-CL', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(fecha))
}

function MisOrdenesPage() {
  const [ordenes, setOrdenes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activa = true

    listarMisOrdenes()
      .then((datos) => {
        if (activa) setOrdenes(datos)
      })
      .catch((errorApi) => {
        if (activa) setError(mensajeDeError(errorApi))
      })
      .finally(() => {
        if (activa) setCargando(false)
      })

    return () => {
      activa = false
    }
  }, [])

  return (
    <main>
      <section className="page-section ordenes-page">
        <p className="eyebrow">Historial de compra</p>
        <h1>Mis órdenes</h1>

        {cargando && <p role="status">Cargando órdenes...</p>}
        {error && <p role="alert">{error}</p>}

        {!cargando && !error && ordenes.length === 0 && (
          <div className="carrito-vacio">
            <h2>Aún no tienes órdenes</h2>
            <p>Cuando confirmes una compra, aparecerá en esta página.</p>
            <Link className="button" to="/productos">Ver productos</Link>
          </div>
        )}

        {!cargando && !error && ordenes.length > 0 && (
          <div className="ordenes-lista">
            {ordenes.map((orden) => (
              <article className="orden-card" key={orden.id}>
                <header>
                  <div>
                    <p className="eyebrow">Orden #{orden.id}</p>
                    <h2>{orden.estado}</h2>
                  </div>
                  <p>{formatearFecha(orden.fecha)}</p>
                </header>
                <ul>
                  {orden.detalles.map((detalle) => (
                    <li key={detalle.productoId}>
                      <span>{detalle.productoNombre} × {detalle.cantidad}</span>
                      <strong>{formatearPrecio(Number(detalle.subtotal))}</strong>
                    </li>
                  ))}
                </ul>
                <p className="orden-total">
                  <span>Total</span>
                  <strong>{formatearPrecio(Number(orden.total))}</strong>
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default MisOrdenesPage
