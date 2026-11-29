export const CLAVE_SESION = 'sonidoVivoSesion'

export function guardarSesion(sesion) {
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion))
}

export function leerSesion() {
  try {
    const texto = localStorage.getItem(CLAVE_SESION)
    if (texto === null) return null

    const sesion = JSON.parse(texto)
    if (!sesion.token || !sesion.usuario) return null

    const yaExpiro = new Date(sesion.expiraEn).getTime() <= Date.now()
    if (yaExpiro) {
      borrarSesion()
      return null
    }

    return sesion
  } catch {
    return null
  }
}

export function borrarSesion() {
  localStorage.removeItem(CLAVE_SESION)
}
