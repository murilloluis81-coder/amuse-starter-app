import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { operaArtworks, operaData, OPERA_ID } from "@/data/opera";
import { REINA_ID } from "@/data/reina";
import { ReinaArtworkDetail } from "@/components/amuse/reina-artwork";
import { catalogueService } from "@/services";
import { ArtworkImage } from "@/components/amuse/artwork-image";
import { SourcesSheet } from "@/components/amuse/sources-sheet";
import { HydrationGate, Page, StateMessage } from "@/components/amuse/ui";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/use-t";

export const Route = createFileRoute("/artworks/$artworkId")({
  head: () => ({
    meta: [
      { title: "Artwork examples — amuse" },
      {
        name: "description",
        content: "Source-attributed Madrid artwork records, official links and looking prompts.",
      },
      { property: "og:title", content: "Artwork examples — amuse" },
      {
        property: "og:description",
        content: "Explore Madrid artwork records, image credits and looking prompts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <HydrationGate>
      <ArtworkPage />
    </HydrationGate>
  ),
});
function ArtworkPage() {
  const { artworkId } = Route.useParams();
  const { loc, lang } = useT();
  const catalogueArtwork = catalogueService.getArtwork(artworkId);
  if (catalogueArtwork?.collectionId === REINA_ID)
    return <ReinaArtworkDetail artwork={catalogueArtwork} />;
  const art = operaArtworks.find((a) => a.id === artworkId);
  const row = operaData.artworks.find((a) => a.id === artworkId);
  const copy = (en: string, es: string) => (lang === "es" ? es : en);
  if (!art || !row)
    return (
      <Page>
        <StateMessage title={copy("Artwork not found", "Obra no encontrada")} />
      </Page>
    );
  const artist = operaData.artists.find((a) => a.id === row.artist_id);
  const e = operaData.exhibitions.find((e) => e.id === row.exhibition_id);
  const material = operaData.material_guides.find((m) => m.id === row.material_guide_id);
  return (
    <Page>
      <Link
        to="/collections/$collectionId"
        params={{ collectionId: OPERA_ID }}
        className="inline-flex min-h-11 items-center gap-2 text-ink-muted"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Opera Gallery Madrid
      </Link>
      <div className="mt-5 grid gap-8 md:grid-cols-2">
        <ArtworkImage artwork={art} size="hero" className="aspect-square" />
        <div>
          <p className="text-[13px] text-ink-muted">
            {copy(
              "Optional artwork example · display unconfirmed",
              "Ejemplo opcional · exposición no confirmada",
            )}
          </p>
          <h1 className="mt-2 text-[32px] md:text-[44px]">{loc(art.title)}</h1>
          <p className="mt-2">
            {art.creator} · {art.dateLabel}
          </p>
          <p className="mt-1 text-ink-muted">
            {art.medium} · {row.dimensions_display}
          </p>
          <p className="mt-4 text-[14px]">
            {e?.title} · {e?.starts_on} – {e?.ends_on}
          </p>
          <p className="mt-3 font-medium">
            {copy(
              "Confirm what’s on display when you arrive",
              "Confirma las obras expuestas al llegar",
            )}
          </p>
          <p className="mt-4 text-[15px]">{loc(art.summary)}</p>
          <div className="mt-4">
            <SourcesSheet
              trigger={
                <Button variant="outline" size="touch-sm">
                  {copy("Sources", "Fuentes")}
                </Button>
              }
              sourceIds={art.sourceIds}
            />
          </div>
        </div>
      </div>
      <section className="mt-10 max-w-3xl border-t border-line pt-5">
        <h2 className="text-[24px]">{copy("Look a little closer", "Mira más de cerca")}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {row.looking_steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        {row.reflection_question && <p className="mt-4">{row.reflection_question}</p>}
      </section>
      {material && (
        <section className="mt-8 max-w-3xl">
          <h2 className="text-[24px]">{material.title}</h2>
          <p className="mt-3">{material.text}</p>
        </section>
      )}
      {artist && (
        <section className="mt-8 max-w-3xl">
          <h2 className="text-[24px]">{artist.name}</h2>
          <p className="mt-3">{artist.context}</p>
          <p className="mt-3">{artist.perspective.text}</p>
          <p className="mt-2 text-[13px] text-ink-muted">
            {copy(
              "General practice context, not a statement about this individual artwork",
              "Contexto de la práctica general, no una afirmación sobre esta obra individual",
            )}
          </p>
          <div className="mt-3">
            <SourcesSheet
              trigger={
                <Button variant="outline" size="touch-sm">
                  {copy("Sources", "Fuentes")}
                </Button>
              }
              sourceIds={[...artist.source_ids, ...artist.perspective.source_ids]}
            />
          </div>
        </section>
      )}
      <p className="mt-8 text-[13px] text-ink-muted">
        {copy(
          "Source text in English · image from the official Opera Gallery exhibition page",
          "Texto fuente en inglés · imagen de la página oficial de la exposición de Opera Gallery",
        )}
      </p>
    </Page>
  );
}
