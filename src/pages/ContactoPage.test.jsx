import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { enviarContacto } from "../services/contactoService.js"
import ContactoPage from "./ContactoPage.jsx"

vi.mock("../services/contactoService.js")

function escribir(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), {
    target: { value: valor },
  })
}

function llenarFormularioValido() {
  escribir("Nombre", "Diego")
  escribir("Correo electrónico", "diego@gmail.com")
  escribir("Asunto", "Consulta por una guitarra")
  escribir("Comentario", "¿Tienen stock de la guitarra Aurora?")
}

function enviar() {
  fireEvent.click(
    screen.getByRole("button", {
      name: "Enviar consulta",
    }),
  )
}

describe("ContactoPage", () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  test("muestra el formulario de contacto", () => {
    render(<ContactoPage />)

    expect(
      screen.getByRole("heading", {
        name: "Contacto",
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole("button", {
        name: "Enviar consulta",
      }),
    ).toBeInTheDocument()
  })

  test("muestra el error y no envía nada si el nombre está vacío", () => {
    render(<ContactoPage />)

    enviar()

    expect(
      screen.getByText("Debe ingresar su nombre."),
    ).toBeInTheDocument()
    expect(enviarContacto).not.toHaveBeenCalled()
  })

  test("conserva el valor ingresado en un campo controlado", () => {
    render(<ContactoPage />)

    const campoNombre = screen.getByLabelText("Nombre")

    fireEvent.change(campoNombre, {
      target: {
        value: "Diego",
      },
    })

    expect(campoNombre).toHaveValue("Diego")
  })

  test("pide el correo electrónico", () => {
    render(<ContactoPage />)

    escribir("Nombre", "Diego")
    enviar()

    expect(
      screen.getByText("Debe ingresar su correo electrónico."),
    ).toBeInTheDocument()
    expect(enviarContacto).not.toHaveBeenCalled()
  })

  test("rechaza un correo con dominio no permitido", () => {
    render(<ContactoPage />)

    escribir("Nombre", "Diego")
    escribir("Correo electrónico", "usuario@hotmail.com")
    enviar()

    expect(
      screen.getByText(
        "Use un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.",
      ),
    ).toBeInTheDocument()
  })

  test("pide el asunto", () => {
    render(<ContactoPage />)

    escribir("Nombre", "Diego")
    escribir("Correo electrónico", "diego@gmail.com")
    enviar()

    expect(
      screen.getByText("Debe ingresar un asunto."),
    ).toBeInTheDocument()
    expect(enviarContacto).not.toHaveBeenCalled()
  })

  test("envía los datos al back y muestra el mensaje de éxito", async () => {
    enviarContacto.mockResolvedValue({ id: 1 })

    render(<ContactoPage />)
    llenarFormularioValido()
    enviar()

    expect(
      await screen.findByText("Mensaje enviado. Gracias por escribirnos."),
    ).toBeInTheDocument()
    expect(enviarContacto).toHaveBeenCalledWith(
      "Diego",
      "diego@gmail.com",
      "Consulta por una guitarra",
      "¿Tienen stock de la guitarra Aurora?",
    )
    expect(screen.getByLabelText("Nombre")).toHaveValue("")
  })

  test("deshabilita el botón mientras se envía", async () => {
    let terminarEnvio
    enviarContacto.mockReturnValue(
      new Promise((resolver) => {
        terminarEnvio = resolver
      }),
    )

    render(<ContactoPage />)
    llenarFormularioValido()
    enviar()

    expect(
      await screen.findByRole("button", { name: "Enviando..." }),
    ).toBeDisabled()

    terminarEnvio({ id: 1 })

    expect(
      await screen.findByRole("button", { name: "Enviar consulta" }),
    ).toBeEnabled()
  })

  test("muestra el error del back y conserva lo escrito", async () => {
    enviarContacto.mockRejectedValue({
      response: {
        status: 400,
        data: {
          errores: [
            { campo: "mensaje", mensaje: "El mensaje es obligatorio" },
          ],
        },
      },
    })

    render(<ContactoPage />)
    llenarFormularioValido()
    enviar()

    expect(
      await screen.findByText("El mensaje es obligatorio"),
    ).toBeInTheDocument()
    expect(screen.getByLabelText("Nombre")).toHaveValue("Diego")
  })

  test("avisa si no se puede conectar con el servidor", async () => {
    enviarContacto.mockRejectedValue(new Error("Network Error"))

    render(<ContactoPage />)
    llenarFormularioValido()
    enviar()

    expect(
      await screen.findByText(
        "No se pudo conectar con el servidor. Intenta más tarde.",
      ),
    ).toBeInTheDocument()
  })
})
