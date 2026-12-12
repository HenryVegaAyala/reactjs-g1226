import { createBrowserRouter } from "react-router";

import App from "@/App.tsx";
import { CursoDetallePage } from "@/pages/CursoDetallePage.tsx";
import { ExplorarPage } from "@/pages/ExplorarPage.tsx";
import { PracticasPage } from "@/pages/PracticasPage.tsx";

export const router = createBrowserRouter(
    [
        {
            path: "/",
            element: <App />,
            children: [
                { index: true, element: <PracticasPage /> },
                { path: "explorar", element: <ExplorarPage /> },
                { path: "explorar/:id", element: <CursoDetallePage /> },
            ],
        },
    ],
    { basename: "/" },
);
