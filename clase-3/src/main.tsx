import "./index.css";

import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { App as AntdApp, ConfigProvider } from "antd";
import esES from "antd/locale/es_ES";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";

import { queryClient } from "@/app/queryClient.ts";
import { router } from "@/app/router.tsx";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <ConfigProvider locale={esES}>
                <AntdApp>
                    <RouterProvider router={router} />
                </AntdApp>
                <ReactQueryDevtools initialIsOpen={false} />
            </ConfigProvider>
        </QueryClientProvider>
    </StrictMode>,
);
