import axios from 'axios'
import { borrarSesion, leerSesion } from './sesionService.js'

const BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
})

api.interceptors.request.use((config) => {
  const sesion = leerSesion()

  if (sesion) {
    config.headers.Authorization = `Bearer ${sesion.token}`
  }

  return config
})

let alExpirarSesion = null

export function registrarAlExpirarSesion(funcion) {
  alExpirarSesion = funcion
}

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
