export type Nivel = "basico" | "intermedio" | "avanzado";

export interface Curso {
    id: string;
    titulo: string;
    nivel: Nivel;
    horas: number;
    favorito: boolean;
}
