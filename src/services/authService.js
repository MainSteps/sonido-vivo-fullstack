import api from './api.js'

// POST /api/v1/auth/login
// El back responde { token, tipo, expiraEn, usuario: { id, nombre, email, rol } }
export async function login(email, password) {
  const respuesta = await api.post('/auth/login', { email, password })
  return respuesta.data
}

// POST /api/v1/auth/registro
// El back crea un usuario CLIENTE y responde { id, nombre, email, rol }.
// El registro NO inicia sesión: después hay que hacer login.
export async function registrar(nombre, email, password) {
  const respuesta = await api.post('/auth/registro', {
    nombre,
    email,
    password,
  })
  return respuesta.data
}
