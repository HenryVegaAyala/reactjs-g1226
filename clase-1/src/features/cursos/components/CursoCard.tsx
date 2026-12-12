import type {Curso} from "../types/curso.ts";
import {Card} from "@/shared/ui/Card.tsx";
import {Button} from "@/shared/ui/Button.tsx";

type CursoCardPros = {
    curso: Curso;
    onSeleccionar: (id: number) => void;
}

export function CursoCard({curso, onSeleccionar}: CursoCardPros) {
    return (
        <Card titulo={curso.titulo} >
            <div>
                {curso.activo ? "Activo" : "Pendiente"}
            </div>
            <div>
                <Button type="button" onClick={() => onSeleccionar(curso.id)}>
                    Elegir
                </Button>
            </div>
        </Card>
    )
}