import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { registrarAlExpirarSesion } from '../services/api.js'
import { login as loginApi } from '../services/authService.js'
import {
  borrarSesion,
  guardarSesion,
  leerSesion,
} from '../services/sesionService.js'
import { AuthContext } from './AuthContext.js'

export function AuthProvider({ children }) {
  const navigate = useNavigate()

  // Al cargar la página se restaura la sesión guardada (si no expiró)
  const [sesion, setSesion] = useState(leerSesion)

  // Si el back responde 401, api.js llama a esta función
  useEffect(() => {
    registrarAlExpirarSesion(() => {
      setSesion(null)
      navigate('/login')
    })
  }, [navigate])

  // Llama al back; si las credenciales fallan, lanza el error
  // y la página de login lo muestra
  async function login(email, password) {
    const datos = await loginApi(email, password)
    const nuevaSesion = {
      token: datos.token,
      usuario: datos.usuario,
      expiraEn: datos.expiraEn,
    }

    guardarSesion(nuevaSesion)
    setSesion(nuevaSesion)
    return nuevaSesion.usuario
  }

  function logout() {
    borrarSesion()
    setSesion(null)
    navigate('/login')
  }

  const valor = {
    usuario: sesion ? sesion.usuario : null,
    token: sesion ? sesion.token : null,
    estaLogueado: sesion !== null,
    login,
    logout,
  }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
