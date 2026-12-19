import { act, renderHook } from '@testing-library/react'
import { ZodError } from 'zod'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useUsuariosStore, useUsuarioEnEdicion, type UsuarioInput } from '@/features/usuarios'

// Atajo para leer el estado / acciones actuales del store fuera de React
const store = () => useUsuariosStore.getState()

// Datos de ejemplo válidos
const ana: UsuarioInput = { nombre: 'Ana Pérez', email: 'ana@correo.com', rol: 'admin' }
const luis: UsuarioInput = { nombre: 'Luis Gómez', email: 'luis@correo.com', rol: 'editor' }

describe('useUsuariosStore', () => {
  beforeEach(() => {
    // El store es global: lo reiniciamos antes de cada test
    useUsuariosStore.setState(useUsuariosStore.getInitialState(), true)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('empieza sin usuarios y sin edición en curso', () => {
    expect(store().usuarios).toEqual([])
    expect(store().editandoId).toBeNull()
  })

  describe('crearUsuario', () => {
    it('crea un usuario activo con id y fecha de creación', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date('2026-01-15T10:00:00.000Z'))

      const creado = store().crearUsuario(ana)

      expect(creado).toEqual({
        id: expect.any(String),
        nombre: 'Ana Pérez',
        email: 'ana@correo.com',
        rol: 'admin',
        activo: true,
        creadoEn: '2026-01-15T10:00:00.000Z',
      })
      expect(store().usuarios).toEqual([creado])
    })

    it('genera ids únicos', () => {
      const a = store().crearUsuario(ana)
      const b = store().crearUsuario(luis)
      expect(a.id).not.toBe(b.id)
    })

    it('agrega los nuevos usuarios al inicio de la lista', () => {
      store().crearUsuario(ana)
      store().crearUsuario(luis)
      expect(store().usuarios.map((u) => u.email)).toEqual(['luis@correo.com', 'ana@correo.com'])
    })

    it('normaliza el input: recorta espacios y pasa el email a minúsculas', () => {
      const creado = store().crearUsuario({ nombre: '  Ana Pérez  ', email: '  ANA@Correo.COM ', rol: 'lector' })
      expect(creado.nombre).toBe('Ana Pérez')
      expect(creado.email).toBe('ana@correo.com')
    })

    it.each(['admin', 'editor', 'lector'] as const)('acepta el rol "%s"', (rol) => {
      expect(store().crearUsuario({ ...ana, rol }).rol).toBe(rol)
    })

    it.each([
      ['nombre muy corto', { ...ana, nombre: 'Al' }, 'El nombre debe tener al menos 3 caracteres'],
      ['nombre solo con espacios', { ...ana, nombre: '     ' }, 'El nombre debe tener al menos 3 caracteres'],
      ['nombre de más de 80 caracteres', { ...ana, nombre: 'a'.repeat(81) }, 'El nombre no puede superar 80 caracteres'],
      ['email inválido', { ...ana, email: 'no-es-un-email' }, 'Ingresa un email válido'],
      ['email vacío', { ...ana, email: '' }, 'Ingresa un email válido'],
      ['rol inexistente', { ...ana, rol: 'superadmin' as UsuarioInput['rol'] }, 'Selecciona un rol'],
    ])('rechaza %s', (_caso, input, mensaje) => {
      expect(() => store().crearUsuario(input)).toThrow(ZodError)
      expect(() => store().crearUsuario(input)).toThrow(mensaje)
      expect(store().usuarios).toHaveLength(0)
    })

    it('acepta nombres en los límites (3 y 80 caracteres)', () => {
      store().crearUsuario({ ...ana, nombre: 'Ana' })
      store().crearUsuario({ ...luis, nombre: 'b'.repeat(80) })
      expect(store().usuarios).toHaveLength(2)
    })

    it('rechaza un email duplicado (aunque difiera en mayúsculas/espacios)', () => {
      store().crearUsuario(ana)
      expect(() => store().crearUsuario({ ...luis, email: ' ANA@correo.com ' })).toThrow(
        'Ya existe un usuario con el email ana@correo.com',
      )
      expect(store().usuarios).toHaveLength(1)
    })
  })

  describe('actualizarUsuario', () => {
    it('actualiza los datos y conserva id, activo y creadoEn', () => {
      const original = store().crearUsuario(ana)
      store().alternarActivo(original.id)

      store().actualizarUsuario(original.id, { nombre: 'Ana María', email: 'ana.maria@correo.com', rol: 'lector' })

      expect(store().usuarios[0]).toEqual({
        id: original.id,
        nombre: 'Ana María',
        email: 'ana.maria@correo.com',
        rol: 'lector',
        activo: false,
        creadoEn: original.creadoEn,
      })
    })

    it('no modifica a los demás usuarios', () => {
      const a = store().crearUsuario(ana)
      const l = store().crearUsuario(luis)
      const luisAntes = store().usuarios.find((u) => u.id === l.id)

      store().actualizarUsuario(a.id, { ...ana, nombre: 'Ana Editada' })

      expect(store().usuarios.find((u) => u.id === l.id)).toBe(luisAntes)
    })

    it('permite conservar el mismo email del propio usuario', () => {
      const a = store().crearUsuario(ana)
      expect(() => store().actualizarUsuario(a.id, { ...ana, nombre: 'Ana Nueva' })).not.toThrow()
      expect(store().usuarios[0].nombre).toBe('Ana Nueva')
    })

    it('rechaza usar el email de otro usuario y no cambia nada', () => {
      const a = store().crearUsuario(ana)
      store().crearUsuario(luis)
      const antes = store().usuarios

      expect(() => store().actualizarUsuario(a.id, { ...ana, email: 'LUIS@correo.com' })).toThrow(
        'Ya existe un usuario con el email luis@correo.com',
      )
      expect(store().usuarios).toBe(antes)
    })

    it('rechaza datos inválidos y no cambia nada', () => {
      const a = store().crearUsuario(ana)
      const antes = store().usuarios
      expect(() => store().actualizarUsuario(a.id, { ...ana, nombre: 'x' })).toThrow(ZodError)
      expect(store().usuarios).toBe(antes)
    })

    it('termina la edición en curso', () => {
      const a = store().crearUsuario(ana)
      store().iniciarEdicion(a.id)
      store().actualizarUsuario(a.id, ana)
      expect(store().editandoId).toBeNull()
    })

    it('con un id inexistente no modifica ningún usuario', () => {
      store().crearUsuario(ana)
      const antes = store().usuarios[0]
      store().actualizarUsuario('no-existe', luis)
      expect(store().usuarios).toEqual([antes])
    })
  })

  describe('eliminarUsuario', () => {
    it('elimina solo el usuario indicado', () => {
      const a = store().crearUsuario(ana)
      const l = store().crearUsuario(luis)
      store().eliminarUsuario(a.id)
      expect(store().usuarios.map((u) => u.id)).toEqual([l.id])
    })

    it('cancela la edición si se elimina el usuario en edición', () => {
      const a = store().crearUsuario(ana)
      store().iniciarEdicion(a.id)
      store().eliminarUsuario(a.id)
      expect(store().editandoId).toBeNull()
    })

    it('mantiene la edición si se elimina otro usuario', () => {
      const a = store().crearUsuario(ana)
      const l = store().crearUsuario(luis)
      store().iniciarEdicion(a.id)
      store().eliminarUsuario(l.id)
      expect(store().editandoId).toBe(a.id)
    })

    it('con un id inexistente no cambia la lista', () => {
      store().crearUsuario(ana)
      store().eliminarUsuario('no-existe')
      expect(store().usuarios).toHaveLength(1)
    })

    it('permite volver a crear un usuario con el email de uno eliminado', () => {
      const a = store().crearUsuario(ana)
      store().eliminarUsuario(a.id)
      expect(() => store().crearUsuario(ana)).not.toThrow()
    })
  })

  describe('alternarActivo', () => {
    it('desactiva y vuelve a activar un usuario', () => {
      const a = store().crearUsuario(ana)
      store().alternarActivo(a.id)
      expect(store().usuarios[0].activo).toBe(false)
      store().alternarActivo(a.id)
      expect(store().usuarios[0].activo).toBe(true)
    })

    it('no afecta a los demás usuarios', () => {
      const a = store().crearUsuario(ana)
      const l = store().crearUsuario(luis)
      store().alternarActivo(a.id)
      expect(store().usuarios.find((u) => u.id === l.id)?.activo).toBe(true)
    })
  })

  describe('edición (iniciarEdicion / cancelarEdicion)', () => {
    it('iniciarEdicion guarda el id y cancelarEdicion lo limpia', () => {
      const a = store().crearUsuario(ana)
      store().iniciarEdicion(a.id)
      expect(store().editandoId).toBe(a.id)
      store().cancelarEdicion()
      expect(store().editandoId).toBeNull()
    })

    it('iniciarEdicion sobre otro usuario reemplaza el anterior', () => {
      const a = store().crearUsuario(ana)
      const l = store().crearUsuario(luis)
      store().iniciarEdicion(a.id)
      store().iniciarEdicion(l.id)
      expect(store().editandoId).toBe(l.id)
    })
  })

  describe('guardarUsuario', () => {
    it('crea un usuario cuando no hay edición en curso', () => {
      store().guardarUsuario(ana)
      expect(store().usuarios).toHaveLength(1)
      expect(store().usuarios[0].email).toBe('ana@correo.com')
    })

    it('actualiza el usuario en edición y sale del modo edición', () => {
      const a = store().crearUsuario(ana)
      store().iniciarEdicion(a.id)

      store().guardarUsuario({ ...ana, nombre: 'Ana Guardada' })

      expect(store().usuarios).toHaveLength(1)
      expect(store().usuarios[0]).toMatchObject({ id: a.id, nombre: 'Ana Guardada' })
      expect(store().editandoId).toBeNull()
    })

    it('propaga los errores de validación', () => {
      expect(() => store().guardarUsuario({ ...ana, email: 'mal' })).toThrow(ZodError)
    })
  })

  describe('useUsuarioEnEdicion', () => {
    it('devuelve null si no hay edición en curso', () => {
      const { result } = renderHook(() => useUsuarioEnEdicion())
      expect(result.current).toBeNull()
    })

    it('devuelve el usuario en edición y reacciona a los cambios', () => {
      const a = store().crearUsuario(ana)
      const { result } = renderHook(() => useUsuarioEnEdicion())

      act(() => store().iniciarEdicion(a.id))
      expect(result.current).toBe(store().usuarios[0])

      act(() => store().cancelarEdicion())
      expect(result.current).toBeNull()
    })

    it('devuelve null si el id en edición no existe', () => {
      store().iniciarEdicion('no-existe')
      const { result } = renderHook(() => useUsuarioEnEdicion())
      expect(result.current).toBeNull()
    })

    it('no vuelve a renderizar cuando cambia un usuario que no está en edición', () => {
      const a = store().crearUsuario(ana)
      const l = store().crearUsuario(luis)
      store().iniciarEdicion(a.id)
      let renders = 0
      renderHook(() => {
        renders++
        return useUsuarioEnEdicion()
      })
      const rendersIniciales = renders

      act(() => store().alternarActivo(l.id))

      expect(renders).toBe(rendersIniciales)
    })
  })

  describe('carga', () => {
    const N = 1000
    const generar = (i: number): UsuarioInput => ({
      nombre: `Usuario ${i}`,
      email: `usuario${i}@correo.com`,
      rol: (['admin', 'editor', 'lector'] as const)[i % 3],
    })

    it(`crea ${N} usuarios con emails únicos en un tiempo razonable`, () => {
      const inicio = performance.now()
      for (let i = 0; i < N; i++) store().crearUsuario(generar(i))
      const duracion = performance.now() - inicio

      expect(store().usuarios).toHaveLength(N)
      expect(new Set(store().usuarios.map((u) => u.id)).size).toBe(N)
      expect(new Set(store().usuarios.map((u) => u.email)).size).toBe(N)
      expect(duracion).toBeLessThan(2000)
    })

    it(`detecta un email duplicado con ${N} usuarios cargados`, () => {
      for (let i = 0; i < N; i++) store().crearUsuario(generar(i))
      expect(() => store().crearUsuario(generar(N - 1))).toThrow('Ya existe un usuario')
      expect(store().usuarios).toHaveLength(N)
    })

    it(`actualiza, alterna y elimina sobre ${N} usuarios manteniendo la consistencia`, () => {
      for (let i = 0; i < N; i++) store().crearUsuario(generar(i))
      const ids = store().usuarios.map((u) => u.id)

      const inicio = performance.now()
      ids.forEach((id, i) => {
        if (i % 2 === 0) store().alternarActivo(id)
        if (i % 3 === 0) store().actualizarUsuario(id, { ...generar(N + i) })
      })
      ids.filter((_, i) => i % 5 === 0).forEach((id) => store().eliminarUsuario(id))
      const duracion = performance.now() - inicio

      const eliminados = Math.ceil(N / 5)
      expect(store().usuarios).toHaveLength(N - eliminados)
      expect(new Set(store().usuarios.map((u) => u.email)).size).toBe(N - eliminados)
      expect(store().usuarios.every((u) => ids.indexOf(u.id) % 5 !== 0)).toBe(true)
      expect(duracion).toBeLessThan(3000)
    })

    it('soporta muchos ciclos de edición sin dejar estado colgado', () => {
      const a = store().crearUsuario(ana)
      for (let i = 0; i < N; i++) {
        store().iniciarEdicion(a.id)
        store().guardarUsuario({ ...ana, nombre: `Ana v${i}` })
      }
      expect(store().usuarios).toHaveLength(1)
      expect(store().usuarios[0].nombre).toBe(`Ana v${N - 1}`)
      expect(store().editandoId).toBeNull()
    })
  })
})
