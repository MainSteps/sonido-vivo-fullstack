import axios from 'axios'
import { borrarSesion, leerSesion } from './sesionService.js'

// La dirección del backend sale del archivo .env (incluye /api/v1)
const BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1'

// Cliente único: todos los services usan este mismo objeto
const api = axios.create({
  baseURL: BASE_URL,
})

// Antes de cada petición: si hay sesión, agrega el token en el header
api.interceptors.request.use((config) => {
  const sesion = leerSesion()

  if (sesion) {
    config.headers.Authorization = `Bearer ${sesion.token}`
  }

  return config
})

// api.js no sabe de React ni de rutas. Por eso AuthProvider le deja
// aquí una función que cierra la sesión y manda a /login.
let alExpirarSesion = null

export function registrarAlExpirarSesion(funcion) {
  alExpirarSesion = funcion
}

// Después de cada respuesta: si el back dice 401 y teníamos sesión,
// el token venció o no sirve, entonces cerramos la sesión.
// Si no había sesión (ej: contraseña mala en el login) no se hace nada,
// el error le llega a la página para que lo muestre.
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const huboSesion = leerSesion() !== null

    if (error.response?.status === 401 && huboSesion) {
      borrarSesion()
      if (alExpirarSesion) alExpirarSesion()
    }

    return Promise.reject(error)
  },
)

export default api
