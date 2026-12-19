import { create } from 'zustand'
import { usuarioSchema, type Usuario, type UsuarioInput } from '../model/usuario'

type UsuariosState = {
  usuarios: Usuario[]
  /** id del usuario que se está editando; null = modo "crear" */
  editandoId: string | null
  crearUsuario: (input: UsuarioInput) => Usuario
  actualizarUsuario: (id: string, input: UsuarioInput) => void
  eliminarUsuario: (id: string) => void
  alternarActivo: (id: string) => void
  iniciarEdicion: (id: string) => void
  cancelarEdicion: () => void
  /** Crea o actualiza según haya un usuario en edición. Útil como onFinish del formulario. */
  guardarUsuario: (input: UsuarioInput) => void
}

/** Lanza un error si el email ya está en uso por otro usuario. */
function verificarEmailUnico(usuarios: Usuario[], email: string, ignorarId?: string) {
  if (usuarios.some((u) => u.email === email && u.id !== ignorarId)) {
    throw new Error(`Ya existe un usuario con el email ${email}`)
  }
}

export const useUsuariosStore = create<UsuariosState>()((set, get) => ({
  usuarios: [],
  editandoId: null,

  crearUsuario: (input) => {
    const data = usuarioSchema.parse(input)
    verificarEmailUnico(get().usuarios, data.email)
    const usuario: Usuario = {
      id: crypto.randomUUID(),
      nombre: data.nombre,
      email: data.email,
      rol: data.rol,
      activo: true,
      creadoEn: new Date().toISOString(),
    }
    set((s) => ({ usuarios: [usuario, ...s.usuarios] }))
    return usuario
  },

  actualizarUsuario: (id, input) => {
    const data = usuarioSchema.parse(input)
    verificarEmailUnico(get().usuarios, data.email, id)
    set((s) => ({
      usuarios: s.usuarios.map((u) => (u.id === id ? { ...u, ...data } : u)),
      editandoId: null,
    }))
  },

  eliminarUsuario: (id) =>
    set((s) => ({
      usuarios: s.usuarios.filter((u) => u.id !== id),
      editandoId: s.editandoId === id ? null : s.editandoId,
    })),

  alternarActivo: (id) =>
    set((s) => ({
      usuarios: s.usuarios.map((u) => (u.id === id ? { ...u, activo: !u.activo } : u)),
    })),

  iniciarEdicion: (id) => set({ editandoId: id }),
  cancelarEdicion: () => set({ editandoId: null }),

  guardarUsuario: (input) => {
    const { editandoId, actualizarUsuario, crearUsuario } = get()
    if (editandoId) actualizarUsuario(editandoId, input)
    else crearUsuario(input)
  },
}))

/** Usuario en edición (o null). Devuelve la misma referencia del array, así que no provoca renders extra. */
export const useUsuarioEnEdicion = () =>
  useUsuariosStore((s) => s.usuarios.find((u) => u.id === s.editandoId) ?? null)
