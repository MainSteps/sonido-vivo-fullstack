import { beforeEach, describe, expect, test, vi } from 'vitest'
import api from './api.js'
import {
  crearOrden,
  listarMisOrdenes,
  listarOrdenes,
  obtenerOrden,
} from './ordenesService.js'

vi.mock('./api.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

describe('ordenesService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('crea la orden enviando solo producto y cantidad', async () => {
    api.post.mockResolvedValue({ data: { id: 9, total: 2000 } })

    const orden = await crearOrden([
      { codigoProducto: '2', cantidad: 3, precio: 999999 },
    ])

    expect(api.post).toHaveBeenCalledWith('/ordenes', {
      lineas: [{ productoId: 2, cantidad: 3 }],
    })
    expect(orden.id).toBe(9)
  })

  test('lista las órdenes del cliente autenticado', async () => {
    api.get.mockResolvedValue({ data: [{ id: 1 }] })

    await expect(listarMisOrdenes()).resolves.toEqual([{ id: 1 }])
    expect(api.get).toHaveBeenCalledWith('/ordenes/mias')
  })

  test('lista y obtiene órdenes para administración', async () => {
    api.get
      .mockResolvedValueOnce({ data: [{ id: 1 }] })
      .mockResolvedValueOnce({ data: { id: 1 } })

    await listarOrdenes()
    await obtenerOrden(1)

    expect(api.get).toHaveBeenNthCalledWith(1, '/ordenes')
    expect(api.get).toHaveBeenNthCalledWith(2, '/ordenes/1')
  })
})
