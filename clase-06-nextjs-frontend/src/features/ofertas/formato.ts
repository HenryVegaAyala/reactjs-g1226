import type { Modalidad, Oferta } from "./types";

export const MODALIDADES: Record<Modalidad, string> = {
  onsite: "Presencial",
  remote: "Remoto",
  hybrid: "Híbrido",
};

export function formatearSueldo({ salary, currency }: Pick<Oferta, "salary" | "currency">) {
  if (salary === undefined) return "Sueldo no indicado";
  const monto = new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency,
    maximumFractionDigits: Number.isInteger(salary) ? 0 : 2,
  }).format(salary);
  return `${monto} al mes`;
}

const formatoFecha = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "long",
  timeZone: "America/Lima",
});

export const formatearFecha = (iso: string) => formatoFecha.format(new Date(iso));
