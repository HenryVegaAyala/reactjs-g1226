import { useEffect, useState } from 'react'

type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: unknown }

// `task` debe ser una referencia estable (definida fuera del componente o con useCallback).
export function useAsync<T>(task: () => Promise<T>): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' })

  useEffect(() => {
    let active = true

    task().then(
      (data) => {
        if (active) setState({ status: 'success', data })
      },
      (error: unknown) => {
        if (active) setState({ status: 'error', error })
      },
    )

    return () => {
      active = false
    }
  }, [task])

  return state
}
