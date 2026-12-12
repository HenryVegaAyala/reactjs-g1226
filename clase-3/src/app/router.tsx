import { createBrowserRouter } from "react-router";

import App from "@/App.tsx";
import { CrudCursosPage } from "@/pages/CrudCursosPage.tsx";
import { CursoDetallePage } from "@/pages/CursoDetallePage.tsx";
import { ExplorarPage } from "@/pages/ExplorarPage.tsx";
import { NoEncontradoPage } from "@/pages/NoEncontradoPage.tsx";
import { PracticasPage } from "@/pages/PracticasPage.tsx";

export const router = createBrowserRouter(
    [
        {
            path: "/",
            element: <App />,
            children: [
                { index: true, element: <PracticasPage /> },
                // Cualquier URL que no coincida con otra ruta
                { path: "*", element: <NoEncontradoPage /> },
            ],
        },
        {
            path: "/cursos",
            element: <App tema="oscuro" />,
            children: [
                { index: true, element: <CrudCursosPage /> },
                {
                    path: "*",
                    element: <NoEncontradoPage rutaVolver="/cursos" textoVolver="Volver a cursos" />,
                },
            ],
        },
        {
            path: "/",
            element: <App tema="claro" />,
            children: [
                { path: "explorar", element: <ExplorarPage /> },
                { path: "explorar/:id", element: <CursoDetallePage /> },
                {
                    path: "explorar/*",
                    element: (
                        <NoEncontradoPage rutaVolver="/explorar" textoVolver="Volver a explorar" />
                    ),
                },
            ],
        },
    ],
    { basename: "/" },
);
