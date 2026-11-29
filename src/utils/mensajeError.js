// Convierte un error de axios en un texto para mostrar en pantalla.
// El back responde errores así:
// { status, message, errores: [ { campo, mensaje } ] }
export function mensajeDeError(error) {
  // Sin respuesta = el back está apagado o no hay internet
  if (!error.response) {
    return 'No se pudo conectar con el servidor. Intenta más tarde.'
  }

  const datos = error.response.data

  // Errores de validación: juntamos el mensaje de cada campo
  if (datos?.errores?.length > 0) {
    return datos.errores.map((e) => e.mensaje).join(' ')
  }

  return datos?.message || 'Ocurrió un error inesperado.'
}
