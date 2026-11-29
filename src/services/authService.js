import api from './api.js'

export async function login(email, password) {
  const respuesta = await api.post('/auth/login', { email, password })
  return respuesta.data
}

export async function registrar(nombre, email, password) {
  const respuesta = await api.post('/auth/registro', {
    nombre,
    email,
    password,
  })
  return respuesta.data
}
