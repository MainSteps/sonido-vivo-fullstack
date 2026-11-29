import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { AuthProvider } from "../context/AuthProvider.jsx"
import { CLAVE_SESION } from "../services/sesionService.js"
import { login } from "../services/authService.js"
import InicioSesionPage from "./InicioSesionPage.jsx"

// No llamamos al back de verdad: reemplazamos authService por uno falso
vi.mock("../services/authService.js")

// La página necesita AuthProvider y un router, y una ruta "/" de destino
function mostrarPagina() {
  render(
    <MemoryRouter initialEntries={["/login"]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<InicioSesionPage />} />
          <Route path="/" element={<p>Página de inicio</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

function llenarFormulario(email, password) {
  fireEvent.change(screen.getByLabelText("Correo electrónico"), {
    target: { value: email },
  })
  fireEvent.change(screen.getByLabelText("Contraseña"), {
    target: { value: password },
  })
}

function enviar() {
  fireEvent.click(
    screen.getByRole("button", { name: "Iniciar sesión" }),
  )
}

describe("InicioSesionPage", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetAllMocks()
  })

  test("muestra el formulario de inicio de sesión", () => {
    mostrarPagina()

    expect(
      screen.getByRole("heading", { name: "Iniciar sesión" }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Iniciar sesión" }),
    ).toBeInTheDocument()
  })

  test("muestra el error al enviar el correo vacío", () => {
    mostrarPagina()
    enviar()

    expect(
      screen.getByText("Debe ingresar su correo electrónico."),
    ).toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  test("muestra el error al enviar la contraseña vacía", () => {
    mostrarPagina()
    llenarFormulario("admin@sonidovivo.cl", "")
    enviar()

    expect(
      screen.getByText("Debe ingresar su contraseña."),
    ).toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  test("con credenciales correctas guarda la sesión y va al inicio", async () => {
    login.mockResolvedValue({
      token: "token-de-prueba",
      tipo: "Bearer",
      expiraEn: new Date(Date.now() + 3600000).toISOString(),
      usuario: {
        id: 1,
        nombre: "Administrador",
        email: "admin@sonidovivo.cl",
        rol: "ADMIN",
      },
    })

    mostrarPagina()
    llenarFormulario("admin@sonidovivo.cl", "Admin123!")
    enviar()

    expect(await screen.findByText("Página de inicio")).toBeInTheDocument()
    expect(login).toHaveBeenCalledWith(
      "admin@sonidovivo.cl",
      "Admin123!",
    )

    const guardada = JSON.parse(localStorage.getItem(CLAVE_SESION))
    expect(guardada.token).toBe("token-de-prueba")
    expect(guardada.usuario.rol).toBe("ADMIN")
  })

  test("con credenciales malas muestra el mensaje del back y no guarda sesión", async () => {
    login.mockRejectedValue({
      response: {
        status: 401,
        data: { message: "Credenciales inválidas" },
      },
    })

    mostrarPagina()
    llenarFormulario("admin@sonidovivo.cl", "claveMala1")
    enviar()

    expect(
      await screen.findByText("Credenciales inválidas"),
    ).toBeInTheDocument()
    expect(localStorage.getItem(CLAVE_SESION)).toBeNull()
  })
})
