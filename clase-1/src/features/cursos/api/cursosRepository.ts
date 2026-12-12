import type { Curso } from '../types/curso'

// Puerto: lo que la feature necesita, sin saber de dónde vienen los datos.
export type CursosRepository = {
  listar: () => Promise<Curso[]>
}
