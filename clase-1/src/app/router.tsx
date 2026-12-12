import { createBrowserRouter } from 'react-router'
import { CursosPage } from '../pages/CursosPage'
import { HomePage } from '../pages/HomePage'
import {RetosPage} from '../pages/RetosPage'

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/cursos', element: <CursosPage /> },
  { path: '/retos', element: <RetosPage />},
])
