import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import ProductFilters from '../components/ProductFilters.jsx'
import { useCarrito } from '../context/CarritoContext.js'
import { CATEGORIAS_PRODUCTO } from '../data/productos.js'
import { listarProductosApi } from '../services/productosService.js'

function CatalogoPage() {
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('')
  const [catalogo, setCatalogo] = useState([])
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')
  const { agregarProducto, error } = useCarrito()

  useEffect(() => {
    let activo = true
    listarProductosApi().then((datos) => {
      if (activo) setCatalogo(datos)
    }).catch(() => {
      if (activo) setErrorCarga('No pudimos cargar los productos. Inténtalo nuevamente más tarde.')
    }).finally(() => {
      if (activo) setCargando(false)
    })
    return () => { activo = false }
  }, [])

  const productos = useMemo(
    () => catalogo.filter((producto) => {
      const texto = `${producto.nombre} ${producto.descripcion}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      const consulta = busqueda.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      return (!categoria || producto.categoria === categoria) && texto.includes(consulta)
    }),
    [catalogo, busqueda, categoria],
  )

  const limpiarFiltros = () => {
    setBusqueda('')
    setCategoria('')
  }

  return (
    <main className="catalog-page">
      <section className="catalog-hero" aria-labelledby="titulo-catalogo">
        <p className="eyebrow">Instrumentos y accesorios</p>
        <h1 id="titulo-catalogo">Encuentra tu próximo sonido</h1>
        <p>
          Explora nuestro catálogo simulado y filtra los productos según lo que
          necesitas para tocar, ensayar o grabar.
        </p>
      </section>

      <ProductFilters
        busqueda={busqueda}
        categoria={categoria}
        categorias={CATEGORIAS_PRODUCTO}
        onBusqueda={setBusqueda}
        onCategoria={setCategoria}
      />

      <div className="catalog-summary" aria-live="polite">
        <p>
          <strong>{productos.length}</strong>{' '}
          {productos.length === 1 ? 'producto encontrado' : 'productos encontrados'}
        </p>
        <Link className="catalog-cart-link" to="/carrito">
          Ver carrito
        </Link>
      </div>

      {cargando ? <p role="status">Cargando productos...</p> : null}
      {errorCarga ? <p className="catalog-error" role="alert">{errorCarga}</p> : null}
      {error ? <p className="catalog-error" role="alert">{error}</p> : null}

      {!cargando && !errorCarga && productos.length > 0 ? (
        <section className="product-grid" aria-label="Listado de productos">
          {productos.map((producto) => (
            <ProductCard
              key={producto.codigo}
              producto={producto}
              acciones={
                <>
                  <button
                    className="button button--primary"
                    disabled={producto.stock === 0}
                    type="button"
                    onClick={() => agregarProducto(producto.codigo)}
                  >
                    {producto.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
                  </button>
                  <Link
                    className="button button--secondary"
                    to={`/productos/${encodeURIComponent(producto.codigo)}`}
                  >
                    Ver detalle
                  </Link>
                </>
              }
            />
          ))}
        </section>
      ) : !cargando && !errorCarga ? (
        <section className="empty-state" aria-labelledby="sin-resultados">
          <p className="eyebrow">Sin coincidencias</p>
          <h2 id="sin-resultados">No encontramos productos</h2>
          <p>Prueba otra palabra o vuelve a mostrar todas las categorías.</p>
          <button className="button button--secondary" type="button" onClick={limpiarFiltros}>
            Limpiar filtros
          </button>
        </section>
      ) : null}
    </main>
  )
}

export default CatalogoPage
