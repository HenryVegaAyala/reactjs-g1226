import { Button } from "antd";
import { useEffect, useState } from "react";

export function Cronometro() {
    const [segundos, setSegundos] = useState(0);
    const [corriendo, setCorriendo] = useState(false);

    useEffect(() => {
        document.title = `Cronómetro: ${segundos}s`;
    }, [segundos]);

    useEffect(() => {
        if (!corriendo) return;
        const id = setInterval(() => setSegundos((s) => s + 1), 1000);
        return () => clearInterval(id);
    }, [corriendo]);

    return (
        <>
            <p>{segundos} segundos</p>
            <div className="acciones">
                <Button onClick={() => setCorriendo((c) => !c)}>
                    {corriendo ? "Pausar" : "Iniciar"}
                </Button>

                <Button
                    onClick={() => {
                        setCorriendo(false);
                        setSegundos(0);
                    }}
                >
                    Reiniciar
                </Button>
            </div>
        </>
    );
}
