/** Bloque gris de carga; el tamaño se indica con `className`. */
export function Esqueleto({ className }: { className: string }) {
  return (
    <div
      aria-hidden
      className={`rounded-md bg-foreground/10 motion-safe:animate-pulse ${className}`}
    />
  );
}
