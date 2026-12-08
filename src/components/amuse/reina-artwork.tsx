import { Link } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Artwork } from "@/domain/types";
import { reinaData, reinaRecord, REINA_ID } from "@/data/reina";
import { useT } from "@/i18n/use-t";
import { Page } from "./ui";
import { ArtworkImage } from "./artwork-image";
import { SourcesSheet } from "./sources-sheet";
import { Button, buttonVariants } from "@/components/ui/button";

export function ReinaArtworkDetail({ artwork }: { artwork: Artwork }) {
  const { loc, lang } = useT();
  const row = reinaRecord(artwork);
  const copy = (en: string, es: string) => (lang === "es" ? es : en);
  if (!row) return null;
  const artist = reinaData.artists.find((a) => a.id === row.artist_id);
  return (
    <Page>
      <Link
        to="/collections/$collectionId"
        params={{ collectionId: REINA_ID }}
        className="inline-flex min-h-11 items-center gap-2 text-ink-muted"
      >
        <ArrowLeft aria-hidden className="size-4" /> Reina Sofía
      </Link>
      <div className="mt-5 grid gap-8 md:grid-cols-2">
        <div>
          <p className="text-[13px] text-ink-muted">
            {artwork.catalogueOnly
              ? copy(
                  "Catalogue only · not currently exhibited",
                  "Solo catálogo · no expuesta actualmente",
                )
              : copy(
                  "Published collection record · display not live-verified",
                  "Registro publicado · exposición no verificada en tiempo real",
                )}
          </p>
          <h1 className="mt-2 text-[32px] md:text-[44px]">{loc(artwork.title)}</h1>
          <p className="mt-2">
            {artwork.creator} · {artwork.dateLabel}
          </p>
          <p className="mt-1 text-ink-muted">
            {artwork.medium} · {row.dimensions_display}
          </p>
          <p className="mt-3 text-[14px] font-medium">
            {copy("Museum registration", "Número de registro")}: {artwork.registrationNumber}
          </p>
          {artwork.roomLabel && (
            <p className="mt-2 text-[14px]">
              {copy("Room hint", "Sala orientativa")}: {artwork.roomLabel} · {row.display.building},{" "}
              {copy("floor", "planta")} {row.display.floor}
              <span className="mt-1 block text-[13px] text-ink-muted">
                {copy(
                  "Confirm the current room and display on arrival; this is not navigation.",
                  "Confirma la sala y la obra expuesta al llegar; esto no es navegación.",
                )}
              </span>
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {artwork.viewOnMuseumUrl && (
              <a
                href={artwork.viewOnMuseumUrl}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ size: "touch-sm" })}
              >
                {artwork.registrationNumber === "DE00050"
                  ? copy(
                      "Official Guernica gigapixel viewer",
                      "Visor gigapíxel oficial del Guernica",
                    )
                  : copy("View at the museum", "Ver en el museo")}{" "}
                <ExternalLink aria-hidden />
              </a>
            )}
            {artwork.url && artwork.url !== artwork.viewOnMuseumUrl && (
              <a
                href={artwork.url}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: "outline", size: "touch-sm" })}
              >
                {copy("Official object record", "Registro oficial de la obra")}{" "}
                <ExternalLink aria-hidden />
              </a>
            )}
          </div>
        </div>
        {artwork.image ? (
          <ArtworkImage artwork={artwork} size="hero" className="aspect-[4/5] self-start" />
        ) : (
          <div className="self-start border-y border-line py-6">
            <p className="max-w-md text-[17px]">{loc(artwork.title)}</p>
            <p className="mt-2 text-[14px] text-ink-muted">
              {copy(
                "No reusable image is bundled for this record. Use the official museum link above.",
                "No hay una imagen reutilizable adjunta para este registro. Usa el enlace oficial del museo.",
              )}
            </p>
          </div>
        )}
      </div>

      <section className="mt-10 max-w-3xl border-t border-line pt-6">
        <h2 className="text-[24px]">{copy("About the work", "Sobre la obra")}</h2>
        {row.sections.map((section) => (
          <div key={section.title} className="mt-5">
            <h3 className="text-[18px]">{section.title}</h3>
            <p className="mt-2 leading-7">{section.text}</p>
          </div>
        ))}
      </section>
      <section className="mt-10 max-w-3xl border-t border-line pt-6">
        <h2 className="text-[24px]">{copy("Look a little closer", "Mira más de cerca")}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {row.looking_steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
        {row.reflection_question && <p className="mt-4">{row.reflection_question}</p>}
      </section>
      {artist?.context && (
        <section className="mt-10 max-w-3xl border-t border-line pt-6">
          <h2 className="text-[24px]">{artist.name}</h2>
          <p className="mt-3 leading-7">{artist.context}</p>
        </section>
      )}
      {row.artist_perspective && (
        <section className="mt-8 max-w-3xl border-t border-line pt-6">
          <h2 className="text-[24px]">
            {copy("Documented artist decision", "Decisión documentada del artista")}
          </h2>
          <p className="mt-3 leading-7">{row.artist_perspective.text}</p>
        </section>
      )}
      <div className="mt-8">
        <SourcesSheet
          sourceIds={artwork.sourceIds}
          trigger={
            <Button variant="outline" size="touch-sm">
              {copy("Sources and image credits", "Fuentes y créditos de imagen")}
            </Button>
          }
        />
      </div>
      <p className="mt-5 text-[13px] text-ink-muted">
        {copy(
          "Source text and looking prompts are currently in English.",
          "Los textos y las indicaciones de observación están actualmente en inglés.",
        )}
      </p>
    </Page>
  );
}
