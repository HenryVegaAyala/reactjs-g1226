import { StrictMode, type ReactNode } from 'react'

// Aquí se agregan los providers globales (tema, sesión, caché de datos, etc.).
export function Providers({ children }: { children: ReactNode }) {
  return <StrictMode>{children}</StrictMode>
}
