import type { Curso } from '../types/curso'
import type { CursosRepository } from './cursosRepository'

const cursos: Curso[] = [
  { id: 1, titulo: 'React desde cero', descripcion: 'Componentes, props y estado.', horas: 12, activo: true },
  { id: 2, titulo: 'TypeScript esencial', descripcion: 'Tipos para escribir código más seguro.', horas: 8 },
  { id: 3, titulo: 'Herramientas con Vite', descripcion: 'Entorno de desarrollo y build.', horas: 1 },
  { id: 4, titulo: 'React Router', descripcion: 'Navegación entre pantallas.', horas: 2 },
]

// Adaptador: implementa el puerto con datos en memoria.
export const inMemoryCursosRepository: CursosRepository = {
  listar: () => Promise.resolve(cursos),
}
