import { useAsync } from '../../../shared/hooks/useAsync'
import { cursosRepository } from '../api'

export function useCursos() {
  return useAsync(cursosRepository.listar)
}
