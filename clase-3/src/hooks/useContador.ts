import { useCallback, useState } from "react";

export interface UseContador {
    valor: number;
    sumar: () => void;
    restar: () => void;
    reiniciar: () => void;
}

export function useContador(inicial: number = 0, paso: number = 1): UseContador {
    const [valor, setValor] = useState<number>(inicial);

    const sumar = useCallback(() => setValor((v) => v + paso), [paso]);
    const restar = useCallback(() => setValor((v) => v - paso), [paso]);
    const reiniciar = useCallback(() => setValor(inicial), [inicial]);

    return { valor, sumar, restar, reiniciar };
}
