import { Card, Empty, Flex, Skeleton, Typography } from "antd";
import { Suspense } from "react";
import { escribirIds, leerIds } from "@/features/favoritos/almacen";
import { esCanal } from "@/features/favoritos/canales";
import { FavoritosEnVivo } from "@/features/favoritos/components/panel/favoritos-en-vivo";
import { LimpiarUrl } from "@/features/favoritos/components/panel/limpiar-url";
import { obtenerOfertaPublicada } from "@/features/ofertas/api";
import { RecargarAlLimpiar } from "@/features/ofertas/components/recargar-al-limpiar";
import { OfertasDesplegables } from "@/features/ofertas/components/panel/ofertas-desplegables";

type Props = PageProps<"/postulante">;

export default function PaginaPostulante({ searchParams }: Props) {
  return (
    <Flex vertical gap={24}>
      <Card title="Mis favoritos">
        <Suspense fallback={<Skeleton active />}>
          <Favoritos searchParams={searchParams} />
        </Suspense>
      </Card>
      <Card title="Mis postulaciones">
        <Empty description="Aquí verás tus postulaciones y su estado." />
      </Card>
    </Flex>
  );
}

/** `proxy.ts` garantiza que `?favoritos=` llega con la lista del sitio público. */
async function Favoritos({ searchParams }: Pick<Props, "searchParams">) {
  const { favoritos, canal, version } = await searchParams;
  const ids = leerIds(typeof favoritos === "string" ? favoritos : undefined);
  const lista = escribirIds(ids);
  const canalValido = esCanal(canal) ? canal : null;
  const destino = new URLSearchParams({
    favoritos: lista,
    ...(canalValido && { canal: canalValido }),
  });
  // Cada oferta sale de `'use cache'`: solo se consulta la API si no está guardada.
  const resultados = await Promise.all(ids.map(obtenerOfertaPublicada));
  const ofertas = resultados.filter((oferta) => oferta !== null);
  const retiradas = ids.length - ofertas.length;

  return (
    <>
      <LimpiarUrl favoritos={lista} version={typeof version === "string" ? version : undefined} />
      {canalValido && <FavoritosEnVivo favoritos={lista} canal={canalValido} />}
      <RecargarAlLimpiar destino={`/?${destino}`} />
      {ofertas.length > 0 ? (
        <OfertasDesplegables ofertas={ofertas} />
      ) : (
        <Empty description="Agrega ofertas a favoritos y las verás aquí." />
      )}
      {retiradas > 0 && (
        <Typography.Paragraph type="secondary" style={{ marginTop: 16, marginBottom: 0 }}>
          {retiradas === 1
            ? "Uno de tus favoritos ya no está publicado."
            : `${retiradas} de tus favoritos ya no están publicados.`}
        </Typography.Paragraph>
      )}
    </>
  );
}
