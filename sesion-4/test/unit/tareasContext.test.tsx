import type { ReactNode } from 'react'
import { act, renderHook } from '@testing-library/react'
import { ZodError } from 'zod'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TareasProvider, useTareas, tareaSchema, type Tarea, type TareaInput } from '@/features/tareas'

// Monta useTareas() dentro de un TareasProvider (opcionalmente con tareas iniciales)
function renderTareas(tareasIniciales?: Tarea[]) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <TareasProvider tareasIniciales={tareasIniciales}>{children}</TareasProvider>
  )
  return renderHook(() => useTareas(), { wrapper })
}

const comprar: TareaInput = { titulo: 'Comprar pan', descripcion: 'En la panadería' }
const estudiar: TareaInput = { titulo: 'Estudiar React' }

const tareaExistente: Tarea = {
  id: 'tarea-1',
  titulo: 'Tarea existente',
  descripcion: '',
  completada: true,
  creadaEn: '2026-01-01T00:00:00.000Z',
}

afterEach(() => {
  vi.useRealTimers()
})

describe('tareaSchema', () => {
  it('recorta espacios y pone descripción vacía por defecto', () => {
    expect(tareaSchema.parse({ titulo: '  Hola mundo  ' })).toEqual({ titulo: 'Hola mundo', descripcion: '' })
  })

  it('acepta títulos en los límites (3 y 100 caracteres) y descripción de 500', () => {
    expect(() => tareaSchema.parse({ titulo: 'abc' })).not.toThrow()
    expect(() => tareaSchema.parse({ titulo: 'a'.repeat(100), descripcion: 'd'.repeat(500) })).not.toThrow()
  })

  it.each([
    ['título muy corto', { titulo: 'ab' }, 'El título debe tener al menos 3 caracteres'],
    ['título solo con espacios', { titulo: '      ' }, 'El título debe tener al menos 3 caracteres'],
    ['título de más de 100 caracteres', { titulo: 'a'.repeat(101) }, 'El título no puede superar 100 caracteres'],
    ['descripción de más de 500 caracteres', { titulo: 'Válido', descripcion: 'd'.repeat(501) }, 'La descripción no puede superar 500 caracteres'],
  ])('rechaza %s', (_caso, input, mensaje) => {
    expect(() => tareaSchema.parse(input)).toThrow(mensaje)
  })
})

describe('useTareas', () => {
  it('lanza un error si se usa fuera de <TareasProvider>', () => {
    // React registra el error en consola; lo silenciamos para no ensuciar la salida
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useTareas())).toThrow('useTareas debe usarse dentro de <TareasProvider>')
    spy.mockRestore()
  })
})

describe('TareasProvider', () => {
  it('empieza sin tareas y sin edición en curso', () => {
    const { result } = renderTareas()
    expect(result.current.tareas).toEqual([])
    expect(result.current.tareaEnEdicion).toBeNull()
  })

  it('usa las tareas iniciales recibidas por props', () => {
    const { result } = renderTareas([tareaExistente])
    expect(result.current.tareas).toEqual([tareaExistente])
  })

  describe('crearTarea', () => {
    it('crea una tarea pendiente con id y fecha de creación', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date('2026-03-10T08:30:00.000Z'))
      const { result } = renderTareas()

      let creada!: Tarea
      act(() => {
        creada = result.current.crearTarea(comprar)
      })

      expect(creada).toEqual({
        id: expect.any(String),
        titulo: 'Comprar pan',
        descripcion: 'En la panadería',
        completada: false,
        creadaEn: '2026-03-10T08:30:00.000Z',
      })
      expect(result.current.tareas).toEqual([creada])
    })

    it('agrega las nuevas tareas al inicio y con ids únicos', () => {
      const { result } = renderTareas()
      act(() => result.current.crearTarea(comprar))
      act(() => result.current.crearTarea(estudiar))

      expect(result.current.tareas.map((t) => t.titulo)).toEqual(['Estudiar React', 'Comprar pan'])
      expect(result.current.tareas[0].id).not.toBe(result.current.tareas[1].id)
    })

    it('normaliza el input (recorta espacios, descripción por defecto)', () => {
      const { result } = renderTareas()
      act(() => result.current.crearTarea({ titulo: '  Estudiar React  ' }))
      expect(result.current.tareas[0]).toMatchObject({ titulo: 'Estudiar React', descripcion: '' })
    })

    it('rechaza datos inválidos y no agrega nada', () => {
      const { result } = renderTareas()
      expect(() => act(() => result.current.crearTarea({ titulo: 'x' }))).toThrow(ZodError)
      expect(result.current.tareas).toEqual([])
    })
  })

  describe('actualizarTarea', () => {
    it('actualiza título y descripción conservando id, completada y creadaEn', () => {
      const { result } = renderTareas([tareaExistente])
      act(() => result.current.actualizarTarea('tarea-1', { titulo: 'Título nuevo', descripcion: 'Detalle' }))

      expect(result.current.tareas[0]).toEqual({
        ...tareaExistente,
        titulo: 'Título nuevo',
        descripcion: 'Detalle',
      })
    })

    it('no modifica las demás tareas', () => {
      const otra: Tarea = { ...tareaExistente, id: 'tarea-2', titulo: 'Otra tarea' }
      const { result } = renderTareas([tareaExistente, otra])
      act(() => result.current.actualizarTarea('tarea-1', estudiar))
      expect(result.current.tareas[1]).toBe(otra)
    })

    it('termina la edición en curso', () => {
      const { result } = renderTareas([tareaExistente])
      act(() => result.current.iniciarEdicion('tarea-1'))
      act(() => result.current.actualizarTarea('tarea-1', estudiar))
      expect(result.current.tareaEnEdicion).toBeNull()
    })

    it('rechaza datos inválidos y no cambia nada', () => {
      const { result } = renderTareas([tareaExistente])
      expect(() => act(() => result.current.actualizarTarea('tarea-1', { titulo: '' }))).toThrow(ZodError)
      expect(result.current.tareas).toEqual([tareaExistente])
    })

    it('con un id inexistente no modifica ninguna tarea', () => {
      const { result } = renderTareas([tareaExistente])
      act(() => result.current.actualizarTarea('no-existe', estudiar))
      expect(result.current.tareas).toEqual([tareaExistente])
    })
  })

  describe('eliminarTarea', () => {
    it('elimina solo la tarea indicada', () => {
      const otra: Tarea = { ...tareaExistente, id: 'tarea-2' }
      const { result } = renderTareas([tareaExistente, otra])
      act(() => result.current.eliminarTarea('tarea-1'))
      expect(result.current.tareas.map((t) => t.id)).toEqual(['tarea-2'])
    })

    it('cancela la edición si se elimina la tarea en edición', () => {
      const { result } = renderTareas([tareaExistente])
      act(() => result.current.iniciarEdicion('tarea-1'))
      act(() => result.current.eliminarTarea('tarea-1'))
      expect(result.current.tareaEnEdicion).toBeNull()
    })

    it('mantiene la edición si se elimina otra tarea', () => {
      const otra: Tarea = { ...tareaExistente, id: 'tarea-2' }
      const { result } = renderTareas([tareaExistente, otra])
      act(() => result.current.iniciarEdicion('tarea-1'))
      act(() => result.current.eliminarTarea('tarea-2'))
      expect(result.current.tareaEnEdicion?.id).toBe('tarea-1')
    })

    it('con un id inexistente no cambia la lista', () => {
      const { result } = renderTareas([tareaExistente])
      act(() => result.current.eliminarTarea('no-existe'))
      expect(result.current.tareas).toEqual([tareaExistente])
    })
  })

  describe('alternarTarea', () => {
    it('marca y desmarca una tarea como completada', () => {
      const { result } = renderTareas()
      act(() => result.current.crearTarea(comprar))
      const id = result.current.tareas[0].id

      act(() => result.current.alternarTarea(id))
      expect(result.current.tareas[0].completada).toBe(true)
      act(() => result.current.alternarTarea(id))
      expect(result.current.tareas[0].completada).toBe(false)
    })

    it('no afecta a las demás tareas', () => {
      const otra: Tarea = { ...tareaExistente, id: 'tarea-2', completada: false }
      const { result } = renderTareas([tareaExistente, otra])
      act(() => result.current.alternarTarea('tarea-1'))
      expect(result.current.tareas[1].completada).toBe(false)
    })
  })

  describe('edición (iniciarEdicion / cancelarEdicion / tareaEnEdicion)', () => {
    it('tareaEnEdicion refleja la tarea seleccionada y se limpia al cancelar', () => {
      const { result } = renderTareas([tareaExistente])
      act(() => result.current.iniciarEdicion('tarea-1'))
      expect(result.current.tareaEnEdicion).toBe(result.current.tareas[0])
      act(() => result.current.cancelarEdicion())
      expect(result.current.tareaEnEdicion).toBeNull()
    })

    it('tareaEnEdicion es null si el id no existe', () => {
      const { result } = renderTareas([tareaExistente])
      act(() => result.current.iniciarEdicion('no-existe'))
      expect(result.current.tareaEnEdicion).toBeNull()
    })

    it('tareaEnEdicion refleja los cambios de la tarea (p. ej. al alternarla)', () => {
      const { result } = renderTareas([tareaExistente])
      act(() => result.current.iniciarEdicion('tarea-1'))
      act(() => result.current.alternarTarea('tarea-1'))
      expect(result.current.tareaEnEdicion?.completada).toBe(false)
    })
  })

  describe('guardarTarea', () => {
    it('crea una tarea cuando no hay edición en curso', () => {
      const { result } = renderTareas()
      act(() => result.current.guardarTarea(comprar))
      expect(result.current.tareas).toHaveLength(1)
      expect(result.current.tareas[0].titulo).toBe('Comprar pan')
    })

    it('actualiza la tarea en edición y sale del modo edición', () => {
      const { result } = renderTareas([tareaExistente])
      act(() => result.current.iniciarEdicion('tarea-1'))
      act(() => result.current.guardarTarea({ titulo: 'Guardada' }))

      expect(result.current.tareas).toHaveLength(1)
      expect(result.current.tareas[0]).toMatchObject({ id: 'tarea-1', titulo: 'Guardada' })
      expect(result.current.tareaEnEdicion).toBeNull()
    })

    it('propaga los errores de validación', () => {
      const { result } = renderTareas()
      expect(() => act(() => result.current.guardarTarea({ titulo: 'no' }))).toThrow(ZodError)
    })
  })

  it('mantiene la misma referencia del value si no cambia el estado', () => {
    const { result, rerender } = renderTareas([tareaExistente])
    const antes = result.current
    rerender()
    expect(result.current).toBe(antes)
  })

  describe('carga', () => {
    const N = 1000

    it(`crea ${N} tareas, alterna y elimina manteniendo la consistencia`, () => {
      const { result } = renderTareas()

      const inicio = performance.now()
      act(() => {
        for (let i = 0; i < N; i++) result.current.crearTarea({ titulo: `Tarea ${i}` })
      })
      const ids = result.current.tareas.map((t) => t.id)
      act(() => {
        ids.forEach((id, i) => {
          if (i % 2 === 0) result.current.alternarTarea(id)
        })
      })
      act(() => {
        ids.filter((_, i) => i % 4 === 0).forEach((id) => result.current.eliminarTarea(id))
      })
      const duracion = performance.now() - inicio

      expect(new Set(ids).size).toBe(N)
      expect(result.current.tareas).toHaveLength(N - N / 4)
      // Se eliminaron los índices múltiplos de 4 (todos pares), así que quedan N/4 completadas
      expect(result.current.tareas.filter((t) => t.completada)).toHaveLength(N / 4)
      expect(duracion).toBeLessThan(3000)
    })

    it('arranca con muchas tareas iniciales y edita una al final de la lista', () => {
      const iniciales: Tarea[] = Array.from({ length: N }, (_, i) => ({
        ...tareaExistente,
        id: `t-${i}`,
        titulo: `Tarea ${i}`,
      }))
      const { result } = renderTareas(iniciales)

      act(() => result.current.iniciarEdicion(`t-${N - 1}`))
      act(() => result.current.guardarTarea({ titulo: 'Última editada' }))

      expect(result.current.tareas).toHaveLength(N)
      expect(result.current.tareas[N - 1].titulo).toBe('Última editada')
      expect(result.current.tareaEnEdicion).toBeNull()
    })
  })
})
