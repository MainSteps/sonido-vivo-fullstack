// Guarda, lee y borra la sesión en localStorage.
// Se separa de authService para que api.js pueda leer el token
// sin importar authService (así evitamos un import circular).

export const CLAVE_SESION = 'sonidoVivoSesion'

// Guarda { token, usuario, expiraEn } tal como lo entrega el login del back
export function guardarSesion(sesion) {
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion))
}

// Devuelve la sesión guardada o null si no hay, está dañada o ya expiró
export function leerSesion() {
  try {
    const texto = localStorage.getItem(CLAVE_SESION)
    if (texto === null) return null

    const sesion = JSON.parse(texto)
    if (!sesion.token || !sesion.usuario) return null

    // expiraEn viene como fecha ISO (ej: 2026-11-29T20:00:00Z)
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
