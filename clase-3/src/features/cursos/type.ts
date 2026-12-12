export type Nivel = "basico" | "intermedio" | "avanzado";

export interface Curso {
    id: string;
    titulo: string;
    nivel: Nivel;
    horas: number;
    favorito: boolean;
}

export interface CursoRemoto {
    id: string;
    titulo: string;
    slug: string;
    descripcion: string;
    imagen?: string;
    carga: string;
    idiomas: string[];
}