import { beforeEach, describe, expect, test, vi } from 'vitest'
import api from './api.js'
import { enviarContacto } from './contactoService.js'

vi.mock('./api.js', () => ({ default: { post: vi.fn() } }))

describe('contactoService', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  test('hace POST a /contacto con nombre, email, asunto y mensaje', async () => {
    api.post.mockResolvedValue({ data: { id: 7 } })

    const datos = await enviarContacto(
      'Ana',
      'ana@gmail.com',
      'Consulta',
      'Hola, quiero información',
    )

    expect(api.post).toHaveBeenCalledWith('/contacto', {
      nombre: 'Ana',
      email: 'ana@gmail.com',
      asunto: 'Consulta',
      mensaje: 'Hola, quiero información',
    })
    expect(datos.id).toBe(7)
  })

  test('si el back falla, el error llega a quien llamó', async () => {
    api.post.mockRejectedValue(new Error('falló'))

    await expect(
      enviarContacto('Ana', 'ana@gmail.com', 'Consulta', 'Hola'),
    ).rejects.toThrow('falló')
  })
})
