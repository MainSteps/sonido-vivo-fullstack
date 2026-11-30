import { Link } from 'react-router-dom'

function SinPermisosPage() {
  return (
    <main>
      <section className="page-section">
        <p className="eyebrow">Error 403</p>
        <h1>Sin permisos</h1>
        <p>
          Tu cuenta no tiene permisos para entrar a esta página.
        </p>
        <p>
          <Link to="/">Volver al inicio</Link>
        </p>
      </section>
    </main>
  )
}

export default SinPermisosPage
