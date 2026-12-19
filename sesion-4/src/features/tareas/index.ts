// API pública de la feature "tareas": el resto de la app importa solo desde aquí.
export { TareasProvider } from './context/TareasProvider'
export { useTareas, type TareasContextValue } from './context/TareasContext'
export { FormularioTarea } from './components/FormularioTarea'
export { ListaTareas } from './components/ListaTareas'
export { tareaSchema, type Tarea, type TareaInput } from './model/tarea'
