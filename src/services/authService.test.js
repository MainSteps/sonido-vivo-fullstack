import { beforeEach, describe, expect, test, vi } from 'vitest'
import api from './api.js'
import { login, registrar } from './authService.js'

// Reemplazamos el cliente axios por uno falso para ver qué le pedimos
vi.mock('./api.js', () => ({ default: { post: vi.fn() } }))

describe('authService', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  test('login hace POST a /auth/login con email y password', async () => {
    api.post.mockResolvedValue({ data: { token: 'abc' } })

    const datos = await login('ana@gmail.com', 'clave12345')

    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'ana@gmail.com',
      password: 'clave12345',
    })
    expect(datos.token).toBe('abc')
  })

  test('registrar hace POST a /auth/registro con nombre, email y password', async () => {
    api.post.mockResolvedValue({ data: { id: 3, rol: 'CLIENTE' } })

    const datos = await registrar('Ana Pérez', 'ana@gmail.com', 'clave12345')

    expect(api.post).toHaveBeenCalledWith('/auth/registro', {
      nombre: 'Ana Pérez',
      email: 'ana@gmail.com',
      password: 'clave12345',
    })
    expect(datos.rol).toBe('CLIENTE')
  })

  test('si el back falla, el error llega a quien llamó', async () => {
    api.post.mockRejectedValue(new Error('falló'))

    await expect(login('ana@gmail.com', 'x')).rejects.toThrow('falló')
  })
})
