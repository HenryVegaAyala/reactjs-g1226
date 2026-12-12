import { Button, Result } from "antd";
import { useLocation, useNavigate } from "react-router";

interface NoEncontradoPageProps {
    /** A dónde lleva el botón; cada layout vuelve a su propia sección. */
    rutaVolver?: string;
    textoVolver?: string;
}

export function NoEncontradoPage({
    rutaVolver = "/",
    textoVolver = "Volver al inicio",
}: NoEncontradoPageProps) {
    const { pathname } = useLocation();
    const navigate = useNavigate();

    return (
        <Result
            status="404"
            title="404"
            subTitle={`La página "${pathname}" no existe.`}
            extra={
                <Button type="primary" onClick={() => navigate(rutaVolver)}>
                    {textoVolver}
                </Button>
            }
        />
    );
}
