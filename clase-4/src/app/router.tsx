import { createBrowserRouter } from 'react-router'
import { AppLayout } from '@/shared/components/AppLayout'
import { DashboardPage } from '@/page/DashboardPage'
import { TareasPage } from '@/page/TareasPage'
import { ConfiguracionPage } from '@/page/ConfiguracionPage'
import { NoEncontradaPage } from '@/page/NoEncontradaPage'

// Las rutas hijas se renderizan dentro del <Outlet /> de AppLayout.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'tareas', element: <TareasPage /> },
      {
        path: 'usuarios',
        // Carga diferida: el chunk de UsuariosPage (y zustand) solo se descarga al visitar la ruta.
        lazy: async () => {
          const { UsuariosPage } = await import('@/page/UsuariosPage')
          return { Component: UsuariosPage }
        },
      },
      { path: 'configuracion', element: <ConfiguracionPage /> },
      { path: '*', element: <NoEncontradaPage /> },
    ],
  },
])
