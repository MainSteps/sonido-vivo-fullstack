import { beforeEach, describe, expect, test } from 'vitest'
import {
  CLAVE_SESION,
  borrarSesion,
  guardarSesion,
  leerSesion,
} from './sesionService.js'

const usuario = { id: 1, nombre: 'Ana', email: 'ana@gmail.com', rol: 'CLIENTE' }

function fechaEnHoras(horas) {
  return new Date(Date.now() + horas * 3600000).toISOString()
}

describe('sesionService', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('devuelve null si no hay sesión guardada', () => {
    expect(leerSesion()).toBeNull()
  })

  test('guarda y lee una sesión vigente', () => {
    guardarSesion({ token: 'abc', usuario, expiraEn: fechaEnHoras(1) })

    const sesion = leerSesion()
    expect(sesion.token).toBe('abc')
    expect(sesion.usuario.rol).toBe('CLIENTE')
  })

  test('no restaura una sesión expirada y la borra', () => {
    guardarSesion({ token: 'abc', usuario, expiraEn: fechaEnHoras(-1) })

    expect(leerSesion()).toBeNull()
    expect(localStorage.getItem(CLAVE_SESION)).toBeNull()
  })

  test('ignora datos dañados en localStorage', () => {
    localStorage.setItem(CLAVE_SESION, 'esto no es json')

    expect(leerSesion()).toBeNull()
  })

  test('borrarSesion elimina la sesión', () => {
    guardarSesion({ token: 'abc', usuario, expiraEn: fechaEnHoras(1) })
    borrarSesion()

    expect(leerSesion()).toBeNull()
  })
})
