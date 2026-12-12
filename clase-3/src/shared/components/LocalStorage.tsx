import { Button, Input } from "antd";

import { useLocalStorage } from "@/hooks/useLocalStorage.ts";

export interface LocalStorageProps {
    clave?: string;
    inicial?: string;
    etiqueta?: string;
}

export function LocalStorage({
    clave = "valor",
    inicial = "",
    etiqueta = "Valor guardado",
}: LocalStorageProps) {
    const { valor, guardar, borrar } = useLocalStorage(clave, inicial);

    return (
        <>
            <p>
                {etiqueta}: {valor || "(vacío)"}
            </p>
            <div className="acciones">
                <Input
                    placeholder="Escribe algo"
                    value={valor}
                    onChange={(e) => guardar(e.target.value)}
                />
                <Button onClick={borrar}>Borrar</Button>
            </div>
        </>
    );
}
