import {useToggle} from "@/hooks/useToggle.ts";
import {Button} from "antd";
import {LocalStorage} from "@/shared/components/LocalStorage.tsx";

export function HooksPage() {
    const [ayuda, alternarAyuda] = useToggle(false);

    return (
        <div className="stack">
            <p>{ayuda ? 'Mostrar ayuda' : 'Ocultar ayuda'}</p>
            <Button onClick={alternarAyuda}>Alternar ayuda</Button>

            <LocalStorage />
        </div>
    )
}