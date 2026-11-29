import { AxiosError } from 'axios'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import api, { registrarAlExpirarSesion } from './api.js'
import { guardarSesion, leerSesion } from './sesionService.js'

const usuario = { id: 1, nombre: 'Ana', email: 'ana@gmail.com', rol: 'CLIENTE' }

function guardarSesionVigente() {
  guardarSesion({
    token: 'token-de-prueba',
    usuario,
    expiraEn: new Date(Date.now() + 3600000).toISOString(),
  })
}

// Cambiamos el "adaptador" de axios para no salir a internet:
// responde lo que le pidamos y guarda la petición que recibió.
let peticion = null

function responderOk() {
  api.defaults.adapter = (config) => {
    peticion = config
    return Promise.resolve({
      data: {},
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })
  }
}

function responderConStatus(status) {
  api.defaults.adapter = (config) => {
    peticion = config
    const respuesta = { data: {}, status, statusText: '', headers: {}, config }
    return Promise.reject(
      new AxiosError('error', 'ERR_BAD_REQUEST', config, null, respuesta),
    )
  }
}

describe('api (cliente axios)', () => {
  beforeEach(() => {
    localStorage.clear()
    peticion = null
    registrarAlExpirarSesion(null)
  })

  test('agrega el header Authorization: Bearer cuando hay sesión', async () => {
    guardarSesionVigente()
    responderOk()

    await api.get('/productos')

    expect(peticion.headers.Authorization).toBe('Bearer token-de-prueba')
  })

  test('no agrega Authorization si no hay sesión', async () => {
    responderOk()

    await api.get('/productos')

    expect(peticion.headers.Authorization).toBeUndefined()
  })

  test('ante un 401 con sesión: la borra y avisa para ir a /login', async () => {
    const alExpirar = vi.fn()
    registrarAlExpirarSesion(alExpirar)
    guardarSesionVigente()
    responderConStatus(401)

    await expect(api.get('/productos')).rejects.toThrow()

    expect(leerSesion()).toBeNull()
    expect(alExpirar).toHaveBeenCalledTimes(1)
  })

  test('un 401 sin sesión (ej: login con clave mala) no cierra nada', async () => {
    const alExpirar = vi.fn()
    registrarAlExpirarSesion(alExpirar)
    responderConStatus(401)

    await expect(api.post('/auth/login', {})).rejects.toThrow()

    expect(alExpirar).not.toHaveBeenCalled()
  })

  test('otros errores (ej: 403) no cierran la sesión', async () => {
    const alExpirar = vi.fn()
    registrarAlExpirarSesion(alExpirar)
    guardarSesionVigente()
    responderConStatus(403)

    await expect(api.get('/contacto')).rejects.toThrow()

    expect(leerSesion()).not.toBeNull()
    expect(alExpirar).not.toHaveBeenCalled()
  })
})
