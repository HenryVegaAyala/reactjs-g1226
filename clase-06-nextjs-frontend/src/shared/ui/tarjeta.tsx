/** Contenedor con borde. Es `relative` para que un enlace interior pueda cubrirlo entero. */
export function Tarjeta({ children }: { children: React.ReactNode }) {
  return (
    <article className="relative rounded-lg border border-foreground/15 p-5 transition-colors has-[a:hover]:border-foreground/40">
      {children}
    </article>
  );
}
