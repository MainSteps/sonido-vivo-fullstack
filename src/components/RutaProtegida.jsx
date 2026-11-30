import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.js'

function RutaProtegida({ roles, children }) {
  const { estaLogueado, usuario } = useAuth()

  if (!estaLogueado) {
    return <Navigate to="/login" replace />
  }

  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/sin-permisos" replace />
  }

  return children
}

export default RutaProtegida
