import { createBrowserRouter, Navigate } from "react-router";

export const router = createBrowserRouter(
    [
        {
            path: "/",
            element: <></>,
            children: [{ index: true, element: <Navigate to="/" replace></Navigate> }],
        },
    ],
    { basename: "/" },
);
