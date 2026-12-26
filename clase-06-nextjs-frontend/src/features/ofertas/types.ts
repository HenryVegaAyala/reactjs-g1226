export type EstadoOferta = "draft" | "published" | "closed";
export type Modalidad = "onsite" | "remote" | "hybrid";
export type Moneda = "PEN" | "USD";

/** Oferta tal como la devuelve `/jobs`. */
export interface Oferta {
  id: string;
  title: string;
  description: string;
  company: string;
  location: string;
  workMode: Modalidad;
  /** Sueldo mensual. */
  salary?: number;
  currency: Moneda;
  requirements: string[];
  status: EstadoOferta;
  /** Fecha ISO de la última publicación. */
  publishedAt?: string;
}
