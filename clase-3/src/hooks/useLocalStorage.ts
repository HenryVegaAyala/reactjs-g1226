import { useCallback, useState } from "react";

export interface UseLocalStorage {
    valor: string;
    guardar: (nuevo: string) => void;
    borrar: () => void;
}

export function useLocalStorage(clave: string = "valor", inicial: string = ""): UseLocalStorage {
    const [valor, setValor] = useState<string>(() => localStorage.getItem(clave) ?? inicial);

    const guardar = useCallback(
        (nuevo: string) => {
            localStorage.setItem(clave, nuevo);
            setValor(nuevo);
        },
        [clave],
    );

    const borrar = useCallback(() => {
        localStorage.removeItem(clave);
        setValor(inicial);
    }, [clave, inicial]);

    return { valor, guardar, borrar };
}
