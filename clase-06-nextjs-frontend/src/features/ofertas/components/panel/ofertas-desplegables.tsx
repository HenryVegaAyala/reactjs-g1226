"use client";

import { Collapse, Descriptions, Typography } from "antd";
import { URL_PRINCIPAL } from "@/shared/lib/dominios";
import { MODALIDADES, formatearFecha, formatearSueldo } from "../../formato";
import type { Oferta } from "../../types";

/** Al seleccionar una oferta se abre su detalle dentro del panel. */
export function OfertasDesplegables({ ofertas }: { ofertas: Oferta[] }) {
  return (
    <Collapse
      accordion
      items={ofertas.map((oferta) => ({
        key: oferta.id,
        label: (
          <>
            <Typography.Text strong>{oferta.title}</Typography.Text>
            <br />
            <Typography.Text type="secondary">
              {oferta.company}, {oferta.location}
            </Typography.Text>
          </>
        ),
        children: <Detalle oferta={oferta} />,
      }))}
    />
  );
}

function Detalle({ oferta }: { oferta: Oferta }) {
  return (
    <>
      <Descriptions
        column={1}
        items={[
          { key: "modalidad", label: "Modalidad", children: MODALIDADES[oferta.workMode] },
          { key: "sueldo", label: "Sueldo", children: formatearSueldo(oferta) },
          ...(oferta.publishedAt
            ? [{ key: "fecha", label: "Publicada", children: formatearFecha(oferta.publishedAt) }]
            : []),
        ]}
      />
      <Typography.Paragraph style={{ whiteSpace: "pre-line" }}>
        {oferta.description}
      </Typography.Paragraph>
      {oferta.requirements.length > 0 && (
        <>
          <Typography.Text strong>Requisitos</Typography.Text>
          <ul>
            {oferta.requirements.map((requisito, indice) => (
              <li key={indice}>{requisito}</li>
            ))}
          </ul>
        </>
      )}
      <a href={`${URL_PRINCIPAL}/trabajos/${oferta.id}`}>Ver la oferta en el sitio</a>
    </>
  );
}
