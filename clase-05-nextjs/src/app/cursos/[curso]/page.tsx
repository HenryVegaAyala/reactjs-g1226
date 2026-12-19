import { Suspense } from "react";

// Convierte "react-avanzado" o "react%20avanzado" en "React Avanzado"
function formatearNombre(curso: string) {
  return decodeURIComponent(curso)
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/\b\p{L}/gu, (letra) => letra.toUpperCase());
}

export async function generateMetadata(props: PageProps<"/cursos/[curso]">) {
  const { curso } = await props.params;
  return { title: `Curso: ${formatearNombre(curso)}` };
}

async function NombreCurso({
  params,
}: {
  params: PageProps<"/cursos/[curso]">["params"];
}) {
  const { curso } = await params;
  const nombre = formatearNombre(curso);

  return (
    <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
      {nombre}
    </h1>
  );
}

export default function CursoPage(props: PageProps<"/cursos/[curso]">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 bg-zinc-50 px-6 font-sans dark:bg-black">
      <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
        Bienvenido al curso
      </p>
      <Suspense
        fallback={<div className="h-10 w-64 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />}
      >
        <NombreCurso params={props.params} />
      </Suspense>
    </main>
  );
}
