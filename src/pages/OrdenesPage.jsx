import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listarOrdenes } from '../services/ordenesService.js'
import { formatearPrecio } from '../utils/formatoPrecio.js'
import { mensajeDeError } from '../utils/mensajeError.js'

function formatearFecha(fecha) {
  return new Intl.DateTimeFormat('es-CL', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(fecha))
}

function OrdenesPage() {
  const [ordenes, setOrdenes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activa = true

    listarOrdenes()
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
        <p className="eyebrow">Administración</p>
        <h1>Órdenes de clientes</h1>
        <p>Consulta las compras registradas. Esta vista es de solo lectura.</p>

        {cargando && <p role="status">Cargando órdenes...</p>}
        {error && <p role="alert">{error}</p>}
        {!cargando && !error && ordenes.length === 0 && (
          <p>No hay órdenes registradas.</p>
        )}

        {!cargando && !error && ordenes.length > 0 && (
          <div className="ordenes-lista">
            {ordenes.map((orden) => (
              <article className="orden-card orden-resumen" key={orden.id}>
                <div>
                  <p className="eyebrow">Orden #{orden.id}</p>
                  <h2>{orden.usuarioNombre}</h2>
                  <p>{formatearFecha(orden.fecha)} · {orden.estado}</p>
                </div>
                <strong>{formatearPrecio(Number(orden.total))}</strong>
                <Link className="button" to={`/admin/ordenes/${orden.id}`}>
                  Ver detalle
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default OrdenesPage
