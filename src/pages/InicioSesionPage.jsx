import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"

import { useAuth } from "../context/AuthContext.js"
import { mensajeDeError } from "../utils/mensajeError.js"
import {
  validarCampoObligatorio,
  validarLongitudMaxima,
} from "../utils/validaciones"

function InicioSesionPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const [mensajeEmail, setMensajeEmail] = useState("")
  const [mensajePassword, setMensajePassword] = useState("")
  const [mensajeFormulario, setMensajeFormulario] =
    useState("")
  const [enviando, setEnviando] = useState(false)

  async function validarFormulario(event) {
    event.preventDefault()

    setMensajeEmail("")
    setMensajePassword("")
    setMensajeFormulario("")

    if (!validarCampoObligatorio(email)) {
      setMensajeEmail(
        "Debe ingresar su correo electrónico.",
      )
      return
    }

    if (!validarLongitudMaxima(email, 100)) {
      setMensajeEmail(
        "El correo electrónico no puede superar los 100 caracteres.",
      )
      return
    }

    if (!validarCampoObligatorio(password)) {
      setMensajePassword(
        "Debe ingresar su contraseña.",
      )
      return
    }

    // Los datos son válidos: se los mandamos al back
    setEnviando(true)

    try {
      await login(email.trim(), password)
      navigate("/")
    } catch (error) {
      // Ej: "Credenciales inválidas" (401) o servidor apagado
      setMensajeFormulario(mensajeDeError(error))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main>
      <section className="page-section">
        <p className="eyebrow">
          Acceso
        </p>

        <h1>Iniciar sesión</h1>

        <p>
          Ingresa con tu correo y tu contraseña.
        </p>

        <form
          className="formulario-simulacion"
          onSubmit={validarFormulario}
        >
          <div>
            <label htmlFor="input-email-login">
              Correo electrónico
            </label>

            <input
              id="input-email-login"
              type="email"
              maxLength="100"
              placeholder="Ingrese su correo electrónico"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
            />

            <p id="mensaje-email-login">
              {mensajeEmail}
            </p>
          </div>

          <div>
            <label htmlFor="input-password-login">
              Contraseña
            </label>

            <input
              id="input-password-login"
              type="password"
              maxLength="100"
              placeholder="Ingrese su contraseña"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
            />

            <p id="mensaje-password-login">
              {mensajePassword}
            </p>
          </div>

          <button
            id="btn-inicio-sesion"
            type="submit"
            disabled={enviando}
          >
            {enviando ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>

        <p id="mensaje-formulario">
          {mensajeFormulario}
        </p>

        <p>
          ¿No tienes una cuenta?{" "}
          <Link to="/registro">Regístrate aquí</Link>.
        </p>
      </section>
    </main>
  )
}

export default InicioSesionPage