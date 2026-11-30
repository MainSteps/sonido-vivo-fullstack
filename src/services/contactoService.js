import api from './api.js'

export async function enviarContacto(nombre, email, asunto, mensaje) {
  const respuesta = await api.post('/contacto', {
    nombre,
    email,
    asunto,
    mensaje,
  })
  return respuesta.data
}
