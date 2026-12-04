# Sonido Vivo – Frontend (EP3, DSY1104)

Frontend React + Vite de Sonido Vivo, tienda de instrumentos y audio. Corresponde a la Evaluación Parcial 3 de DSY1104 Desarrollo Full Stack II (Duoc UC, 2026-2): el frontend se integra con el backend por API REST, usa JWT para la sesión y restringe páginas y menú según el rol.

- Backend: [MainSteps/sonido-vivo-backend](https://github.com/MainSteps/sonido-vivo-backend) (Spring Boot, Swagger y colección Postman en `postman/`).

## Equipo

- Diego: sesión con JWT, rutas y menú por rol, contacto contra la API.
- Matías: catálogo, detalle y administración de productos contra la API.
- Michel: checkout y órdenes.

## Requisitos

- Node.js 24 (el `jsdom` bloqueado exige `^22.22.2 || ^24.15.0 || >=26.0.0`).
- npm incluido con Node.js.
- El backend corriendo en local (ver su README). En perfil `dev` queda en `http://localhost:8080`.

## Cómo ejecutarlo

1. Levanta el backend:

   ```bash
   git clone https://github.com/MainSteps/sonido-vivo-backend.git
   cd sonido-vivo-backend
   ./mvnw spring-boot:run
   ```

2. En otra terminal, clona y prepara el frontend:

   ```bash
   git clone https://github.com/MainSteps/sonido-vivo-fullstack.git
   cd sonido-vivo-fullstack
   npm ci
   cp .env.example .env
   ```

   En Windows, copia `.env.example` como `.env`.

3. Arranca Vite:

   ```bash
   npm run dev
   ```

   La aplicación queda en `http://localhost:5173`, que es el origen que el backend permite por CORS en `dev`.

### Variable de entorno

| Variable | Valor en local | Uso |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:8080/api/v1` | URL base de la API. Incluye el prefijo versionado `/api/v1`. |

Está en `.env.example`. Si no se define, `api.js` usa ese mismo valor.

### Usuario de prueba (solo desarrollo)

| Rol | Email | Contraseña |
| --- | --- | --- |
| `ADMIN` | `admin@sonidovivo.cl` | `Admin123!` |
| `VENDEDOR` | `vendedor@sonidovivo.cl` | `Vendedor123!` |

Lo crea el backend al arrancar en perfil `dev`. Para probar como `CLIENTE`, crea una cuenta en `/registro`: todo registro nuevo queda como `CLIENTE`.

## Flujo de datos

```text
Página React → service (authService, productosService, contactoService)
            → api.js (axios con baseURL = VITE_API_URL)
            → backend /api/v1 → respuesta JSON → estado de la página
```

- **`src/services/api.js`**: un solo cliente axios para toda la app.
  - Interceptor de petición: si hay sesión, agrega `Authorization: Bearer <token>`.
  - Interceptor de respuesta: si la API responde `401` y había sesión, borra la sesión y lleva a `/login`.
- **Sesión** (`src/services/sesionService.js` y `src/context/AuthProvider.jsx`):
  - Al iniciar sesión, `POST /auth/login` devuelve `token`, `usuario` (con su `rol`) y `expiraEn`.
  - Se guarda en `localStorage` con la clave `sonidoVivoSesion`, así la sesión sobrevive a una recarga.
  - Al cargar la app se lee la sesión y se descarta si `expiraEn` ya pasó.
  - "Cerrar sesión" borra la clave y vuelve a `/login`.
- **Páginas conectadas a la API**:

| Página | Llamada |
| --- | --- |
| Inicio (destacados) | `GET /productos` |
| Catálogo `/productos` | `GET /productos` |
| Detalle `/productos/:id` | `GET /productos/{id}` |
| Iniciar sesión `/login` | `POST /auth/login` |
| Registro `/registro` | `POST /auth/registro` |
| Contacto `/contacto` | `POST /contacto` |
| Checkout `/carrito` | `POST /ordenes` (CLIENTE) |
| Mis órdenes `/mis-ordenes` | `GET /ordenes/mias` (CLIENTE) |
| Órdenes `/admin/ordenes` | `GET /ordenes` y `GET /ordenes/{id}` (ADMIN/VENDEDOR) |
| Administración `/admin/productos` | `GET`, `POST`, `PUT` y `DELETE /productos` (ADMIN) |

El carrito se guarda en el navegador (`localStorage`, clave `sonidoVivoCarrito`) y toma precio y stock de los productos que entregó la API. Al confirmar, el frontend envía únicamente producto y cantidad; el backend vuelve a validar stock, calcula el total y registra la orden. El carrito se vacía solo cuando la API confirma la compra.

## Rutas y permisos

| Ruta | Acceso |
| --- | --- |
| `/`, `/productos`, `/productos/:id`, `/carrito`, `/contacto`, `/nosotros`, `/blog` | Público |
| `/login`, `/registro` | Público (en el menú solo para quien no tiene sesión) |
| `/mis-ordenes` | Solo `CLIENTE` |
| `/admin/productos` | Solo `ADMIN` |
| `/admin/ordenes`, `/admin/ordenes/:id` | `ADMIN` y `VENDEDOR` (solo lectura) |
| `/sin-permisos` | Página que ve un usuario con sesión pero sin el rol requerido |

- **`RutaProtegida`** (`src/components/RutaProtegida.jsx`) envuelve una página y recibe los roles permitidos. Sin sesión redirige a `/login`; con un rol no permitido redirige a `/sin-permisos`.
- **Menú por rol** (`src/components/SiteHeader.jsx`): "Administración" solo lo ve `ADMIN`; "Iniciar sesión" y "Registrarse" solo los invitados.
- Esto es la capa de interfaz. La seguridad real está en el backend: aunque alguien cambie su rol en `localStorage`, la API revisa el JWT y responde `403` a las escrituras que no le corresponden.

## Arquitectura

- `src/pages`: pantallas asociadas a las rutas.
- `src/components`: piezas reutilizables (`SiteHeader`, `RutaProtegida`, `ProductCard`).
- `src/context`: estado compartido de sesión (`AuthProvider`) y carrito (`CarritoProvider`).
- `src/services`: cliente axios, llamadas a la API y persistencia local.
- `src/data`: contenido del sitio y categorías.
- `src/utils`: validaciones y formato.

## Pruebas

Vitest y Testing Library, con la API simulada (`vi.spyOn(api, ...)`), así que no necesitan el backend encendido.

```bash
npm run test:run
npm run test:coverage
npm run lint
npm run build
```

## Documentación de la EP2

Los informes de la entrega anterior (frontend sin backend) siguen en `docs/`: [ERS V2](docs/ERS_V2.md), [cobertura](docs/COBERTURA_PRUEBAS.md) y [entrega final EP2](docs/ENTREGA_FINAL.md).
