import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60_000, // 1 min: dentro de ese tiempo los datos se consideran frescos
            retry: 1, // un reintento automático (por defecto son 3)
        },
    },
});
