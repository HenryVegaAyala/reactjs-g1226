import Link from "next/link";
import type { ComponentProps } from "react";

const CLASES =
  "inline-flex items-center justify-center rounded-md bg-foreground px-4 py-2 font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-50";

export function Boton({ type = "button", ...props }: Omit<ComponentProps<"button">, "className">) {
  return <button type={type} className={CLASES} {...props} />;
}

/** Enlace con aspecto de botón, para navegar. */
export function BotonEnlace(props: Omit<ComponentProps<typeof Link>, "className">) {
  return <Link className={CLASES} {...props} />;
}
