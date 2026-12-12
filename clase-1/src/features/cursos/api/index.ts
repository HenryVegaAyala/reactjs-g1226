import type { CursosRepository } from './cursosRepository'
import { inMemoryCursosRepository } from './inMemoryCursosRepository'

// Para usar un backend real, basta con cambiar el adaptador aquí.
export const cursosRepository: CursosRepository = inMemoryCursosRepository
