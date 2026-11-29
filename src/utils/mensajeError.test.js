import { describe, expect, test } from 'vitest'
import { mensajeDeError } from './mensajeError.js'

describe('mensajeDeError', () => {
  test('avisa que no hay conexión si no hubo respuesta', () => {
    expect(mensajeDeError(new Error('Network Error'))).toBe(
      'No se pudo conectar con el servidor. Intenta más tarde.',
    )
  })

  test('junta los mensajes por campo cuando el back valida', () => {
    const error = {
      response: {
        status: 400,
        data: {
          errores: [
            { campo: 'email', mensaje: 'El email no es válido' },
            { campo: 'password', mensaje: 'La contraseña es obligatoria' },
          ],
        },
      },
    }

    expect(mensajeDeError(error)).toBe(
      'El email no es válido La contraseña es obligatoria',
    )
  })

  test('usa el message del back cuando no hay errores por campo', () => {
    const error = {
      response: { status: 401, data: { message: 'Credenciales inválidas' } },
    }

    expect(mensajeDeError(error)).toBe('Credenciales inválidas')
  })

  test('usa un texto general si el back no manda mensaje', () => {
    expect(mensajeDeError({ response: { status: 500, data: {} } })).toBe(
      'Ocurrió un error inesperado.',
    )
  })
})
