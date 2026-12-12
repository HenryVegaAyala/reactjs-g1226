import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60_000, // 1 min: dentro de ese tiempo los datos se consideran frescos
            retry: 1, // un reintento automático (por defecto son 3)
            // Sin conexión la petición se lanza y falla (con "online" se pausa y queda cargando)
            networkMode: "always",
            // Con "always" viene desactivado: al volver la conexión se recarga solo
            refetchOnReconnect: true,
        },
    },
});
