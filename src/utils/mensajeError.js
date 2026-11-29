export function mensajeDeError(error) {
  if (!error.response) {
    return 'No se pudo conectar con el servidor. Intenta más tarde.'
  }

  const datos = error.response.data

  if (datos?.errores?.length > 0) {
    return datos.errores.map((e) => e.mensaje).join(' ')
  }

  return datos?.message || 'Ocurrió un error inesperado.'
}
