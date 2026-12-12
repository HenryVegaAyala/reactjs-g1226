import type { Curso, Nivel } from "./type.ts";

export const CURSOS_INICIALES: Curso[] = [
    { id: "1", titulo: "React desde cero", nivel: "basico", horas: 12, favorito: false },
    { id: "2", titulo: "TypeScript práctico", nivel: "intermedio", horas: 10, favorito: false },
    { id: "3", titulo: "Hooks en profundidad", nivel: "intermedio", horas: 8, favorito: false },
    { id: "4", titulo: "Next.js y rendimiento", nivel: "avanzado", horas: 16, favorito: false },
];

export const NIVELES: { value: Nivel; label: string }[] = [
    { value: "basico", label: "Básico" },
    { value: "intermedio", label: "Intermedio" },
    { value: "avanzado", label: "Avanzado" },
];
