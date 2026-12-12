import { ReloadOutlined } from "@ant-design/icons";
import { Alert, Button } from "antd";

interface EstadoErrorProps {
    mensaje: string;
    onReintentar?: () => void;
}

export function EstadoError({ mensaje, onReintentar }: EstadoErrorProps) {
    return (
        <Alert
            type="error"
            showIcon
            title={mensaje}
            action={
                onReintentar && (
                    <Button icon={<ReloadOutlined />} onClick={onReintentar}>
                        Reintentar
                    </Button>
                )
            }
        />
    );
}
