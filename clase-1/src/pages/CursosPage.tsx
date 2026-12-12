import { Link } from 'react-router'
import { ListaCursos } from '../features/cursos'

export function CursosPage() {
  return (
    <main>
      <h1>Cursos</h1>
      <Link to="/">Volver al inicio</Link>
      <ListaCursos />
    </main>
  )
}
