import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { obtenerOrden } from '../services/ordenesService.js'
import { formatearPrecio } from '../utils/formatoPrecio.js'
import { mensajeDeError } from '../utils/mensajeError.js'

function OrdenDetallePage() {
  const { id } = useParams()
  const [orden, setOrden] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activa = true

    obtenerOrden(id)
      .then((datos) => {
        if (activa) setOrden(datos)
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
  }, [id])

  return (
    <main>
      <section className="page-section ordenes-page">
        <Link to="/admin/ordenes">← Volver a órdenes</Link>
        {cargando && <p role="status">Cargando detalle...</p>}
        {error && <p role="alert">{error}</p>}

        {!cargando && !error && orden && (
          <article className="orden-card orden-detalle">
            <p className="eyebrow">Orden #{orden.id}</p>
            <h1>Detalle de la orden</h1>
            <dl>
              <div><dt>Cliente</dt><dd>{orden.usuarioNombre}</dd></div>
              <div><dt>Estado</dt><dd>{orden.estado}</dd></div>
            </dl>
            <h2>Productos</h2>
            <ul>
              {orden.detalles.map((detalle) => (
                <li key={detalle.productoId}>
                  <span>
                    {detalle.productoNombre} × {detalle.cantidad}
                    <small>{formatearPrecio(Number(detalle.precioUnitario))} c/u</small>
                  </span>
                  <strong>{formatearPrecio(Number(detalle.subtotal))}</strong>
                </li>
              ))}
            </ul>
            <p className="orden-total">
              <span>Total</span>
              <strong>{formatearPrecio(Number(orden.total))}</strong>
            </p>
          </article>
        )}
      </section>
    </main>
  )
}

export default OrdenDetallePage
