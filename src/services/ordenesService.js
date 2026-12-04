import api from './api.js'

function prepararLineas(items) {
  return items.map((item) => {
    const productoId = Number(item.codigoProducto)

    if (!Number.isInteger(productoId) || productoId < 1) {
      throw new Error('El carrito contiene un producto sin identificador de la API.')
    }

    return {
      productoId,
      cantidad: item.cantidad,
    }
  })
}

export async function crearOrden(items) {
  const { data } = await api.post('/ordenes', {
    lineas: prepararLineas(items),
  })
  return data
}

export async function listarMisOrdenes() {
  const { data } = await api.get('/ordenes/mias')
  return data
}

export async function listarOrdenes() {
  const { data } = await api.get('/ordenes')
  return data
}

export async function obtenerOrden(id) {
  const { data } = await api.get(`/ordenes/${encodeURIComponent(id)}`)
  return data
}
