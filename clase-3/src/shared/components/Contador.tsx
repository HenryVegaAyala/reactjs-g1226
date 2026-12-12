import { Button } from "antd";

import { useContador } from "@/hooks/useContador.ts";

interface ContadorProps {
    inicial?: number;
    paso?: number;
}

export function Contador({ inicial = 0, paso = 1 }: ContadorProps) {
    const { valor, sumar, restar, reiniciar } = useContador(inicial, paso);

    return (
        <>
            <p>Valor: {valor}</p>
            <div className="acciones">
                <Button onClick={restar}>- {paso}</Button>
                <Button onClick={sumar}>+ {paso}</Button>
                <Button onClick={reiniciar}>Reiniciar</Button>
            </div>
        </>
    );
}
