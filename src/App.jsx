import { Route, Routes } from 'react-router-dom'
import RutaProtegida from './components/RutaProtegida.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import { AuthProvider } from './context/AuthProvider.jsx'
import { CarritoProvider } from './context/CarritoProvider.jsx'
import AdminProductosPage from './pages/AdminProductosPage.jsx'
import BlogDetallePage from './pages/BlogDetallePage.jsx'
import BlogPage from './pages/BlogPage.jsx'
import CarritoPage from './pages/CarritoPage.jsx'
import CatalogoPage from './pages/CatalogoPage.jsx'
import ContactoPage from './pages/ContactoPage.jsx'
import InicioPage from './pages/InicioPage.jsx'
import InicioSesionPage from './pages/InicioSesionPage.jsx'
import MisOrdenesPage from './pages/MisOrdenesPage.jsx'
import NosotrosPage from './pages/NosotrosPage.jsx'
import OrdenDetallePage from './pages/OrdenDetallePage.jsx'
import OrdenesPage from './pages/OrdenesPage.jsx'
import PlaceholderPage from './pages/PlaceholderPage.jsx'
import ProductoDetallePage from './pages/ProductoDetallePage.jsx'
import RegistroPage from './pages/RegistroPage.jsx'
import SinPermisosPage from './pages/SinPermisosPage.jsx'

function App() {
  return (
    <AuthProvider>
      <CarritoProvider>
        <div className="app-shell">
          <SiteHeader />
          <Routes>
            <Route path="/" element={<InicioPage />} />

            <Route path="/productos" element={<CatalogoPage />} />
            <Route path="/productos/:id" element={<ProductoDetallePage />} />
            <Route path="/carrito" element={<CarritoPage />} />
            <Route path="/registro" element={<RegistroPage />} />
            <Route path="/login" element={<InicioSesionPage />} />
            <Route path="/contacto" element={<ContactoPage />} />
            <Route
              path="/mis-ordenes"
              element={
                <RutaProtegida roles={['CLIENTE']}>
                  <MisOrdenesPage />
                </RutaProtegida>
              }
            />

            <Route path="/nosotros" element={<NosotrosPage />} />

            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:id" element={<BlogDetallePage />} />

            <Route
              path="/admin/productos"
              element={
                <RutaProtegida roles={['ADMIN']}>
                  <AdminProductosPage />
                </RutaProtegida>
              }
            />
            <Route
              path="/admin/ordenes"
              element={
                <RutaProtegida roles={['ADMIN', 'VENDEDOR']}>
                  <OrdenesPage />
                </RutaProtegida>
              }
            />
            <Route
              path="/admin/ordenes/:id"
              element={
                <RutaProtegida roles={['ADMIN', 'VENDEDOR']}>
                  <OrdenDetallePage />
                </RutaProtegida>
              }
            />

            <Route path="/sin-permisos" element={<SinPermisosPage />} />

            <Route
              path="*"
              element={
                <PlaceholderPage
                  title="Página no encontrada"
                  description="La dirección ingresada no corresponde a una página existente."
                />
              }
            />
          </Routes>
          <SiteFooter />
        </div>
      </CarritoProvider>
    </AuthProvider>
  )
}

export default App
