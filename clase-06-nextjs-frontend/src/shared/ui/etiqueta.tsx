export function Etiqueta({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-full bg-foreground/8 px-2.5 py-0.5 text-sm font-medium">
      {children}
    </span>
  );
}
