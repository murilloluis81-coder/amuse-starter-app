import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Check, ImageOff } from "lucide-react";
import { operaData, operaVenue, OPERA_ID, operaArtworks } from "@/data/opera";
import { exhibitionStatus, madridDateTime, operaVisit } from "@/domain/opera-visit";
import { useDemo } from "@/state/demo-store";
import { useT } from "@/i18n/use-t";
import { Page } from "./ui";
import { DataBadge } from "./app-shell";
import { SourcesSheet } from "./sources-sheet";
import { ArtworkImage } from "./artwork-image";
import { Button, buttonVariants } from "@/components/ui/button";

export function OperaGalleryPage() {
  const { state, setDraft } = useDemo();
  const { loc } = useT();
  const copy = (en: string, es: string) => (state.lang === "es" ? es : en);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const local = madridDateTime();
  const draft = state.draft;
  const date = draft.visitDate || local.date;
  const time = draft.visitDate ? draft.visitTime || null : local.time;
  const visit = operaVisit(date, time, draft.minutes);
  const guide = visit.guide;
  const reset = () => {
    setStarted(false);
    setDone([]);
  };
  const status = (start: string, end: string) => {
    const s = exhibitionStatus(start, end, date);
    return s === "Upcoming"
      ? copy("Upcoming", "Próximamente")
      : s === "Past"
        ? copy("Past", "Pasada")
        : copy("On view", "En exposición");
  };
  const message =
    visit.reason === "holiday"
      ? copy("Closed on this public holiday", "Cerrado este día festivo")
      : visit.reason === "closed"
        ? copy("The gallery is closed for this slot", "La galería está cerrada en este horario")
        : visit.reason === "too-short"
          ? copy(
              "There isn’t enough time for a 15-minute visit before closing",
              "No hay tiempo para una visita de 15 minutos antes del cierre",
            )
          : visit.reason === "unknown-calendar"
            ? copy(
                "Holiday hours are not available for this year. Check with the gallery.",
                "No disponemos de los festivos de este año. Consulta con la galería.",
              )
            : visit.reason === "invalid"
              ? copy("Choose a valid date and time", "Elige una fecha y hora válidas")
              : visit.dateOnly
                ? copy(
                    "Check gallery hours before visiting",
                    "Consulta el horario de la galería antes de visitar",
                  )
                : copy(
                    "Fits the published opening window · not live availability",
                    "Encaja en el horario publicado · disponibilidad no verificada en tiempo real",
                  );

  return (
    <Page>
      <Link
        to="/discover"
        className="inline-flex min-h-11 items-center gap-1 text-[15px] text-ink-muted"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {copy("Discover", "Descubrir")}
      </Link>
      <div className="mt-5 grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 bg-frame text-ink-muted">
          <ImageOff aria-hidden className="size-7" />
          <span className="text-[14px]">
            {copy("Gallery image not yet available", "Imagen de la galería aún no disponible")}
          </span>
        </div>
        <div>
          <div className="flex items-center gap-2 text-[13px] text-ink-muted">
            <span>{copy("Gallery", "Galería")} · Madrid</span>
            <DataBadge status="unreviewed" />
          </div>
          <h1 className="mt-2 text-[32px] leading-[1.12] md:text-[44px]">Opera Gallery Madrid</h1>
          <p className="mt-4">{operaVenue.description}</p>
          <p className="mt-3 text-[14px] text-ink-muted">
            {copy(
              "Self-guided looking visits · 15 or 30 minutes",
              "Visitas autoguiadas de observación · 15 o 30 minutos",
            )}
          </p>
          <dl className="mt-6 border-t border-line text-[15px]">
            <div className="border-b border-line py-3">
              <dt className="text-[13px] font-bold">{copy("Address", "Dirección")}</dt>
              <dd>Calle de Serrano, 56 · 28001 Madrid</dd>
            </div>
            <div className="border-b border-line py-3">
              <dt className="text-[13px] font-bold">
                {copy("Regular opening hours", "Horario habitual")}
              </dt>
              <dd>
                {copy(
                  "Monday–Friday 10:00–20:00 · Saturday 11:00–20:00",
                  "Lunes–viernes 10:00–20:00 · Sábado 11:00–20:00",
                )}
              </dd>
              <dd>{copy("Closed Sundays and public holidays", "Cerrado domingos y festivos")}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={operaVenue.directions_url}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline", size: "touch-sm" })}
            >
              {copy("Directions", "Cómo llegar")}
            </a>
            <a
              href={operaVenue.official_url}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline", size: "touch-sm" })}
            >
              {copy("Official gallery", "Galería oficial")}
            </a>
            <SourcesSheet
              trigger={
                <Button variant="outline" size="touch-sm">
                  {copy("Sources", "Fuentes")}
                </Button>
              }
              sourceIds={operaVenue.source_ids}
            />
          </div>
          <p className="mt-3 text-[13px] text-ink-muted">
            {copy("Source checked", "Fuente consultada")}: {operaData.checked_on} ·{" "}
            {copy("No institutional partnership", "Sin colaboración institucional")}
          </p>
        </div>
      </div>
      <section className="mt-12 border-t border-line pt-6" aria-labelledby="gallery-visit-title">
        <h2 id="gallery-visit-title" className="text-[26px]">
          {copy("Your self-guided visit", "Tu visita autoguiada")}
        </h2>
        <p className="mt-2 text-[14px] text-ink-muted">
          {copy(
            "Estimated time inside the venue only. Travel is separate and not estimated.",
            "Tiempo estimado dentro de la galería. El desplazamiento es aparte y no está estimado.",
          )}
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <label htmlFor="gallery-date" className="text-[15px]">
            {copy("Visit date", "Fecha de visita")}
            <input
              id="gallery-date"
              type="date"
              value={date}
              onChange={(e) => {
                reset();
                setDraft({ visitDate: e.target.value, visitTime: null });
              }}
              className="mt-2 h-12 w-full min-w-0 rounded-[6px] border border-control-line bg-canvas px-3"
            />
          </label>
          <label htmlFor="gallery-time" className="text-[15px]">
            {copy("Madrid time (optional)", "Hora en Madrid (opcional)")}
            <input
              id="gallery-time"
              type="time"
              value={time ?? ""}
              onChange={(e) => {
                reset();
                setDraft({ visitDate: date, visitTime: e.target.value || null });
              }}
              className="mt-2 h-12 w-full min-w-0 rounded-[6px] border border-control-line bg-canvas px-3"
            />
          </label>
          <label htmlFor="gallery-minutes" className="text-[15px]">
            {copy("Minutes inside", "Minutos dentro")}
            <input
              id="gallery-minutes"
              type="number"
              min={1}
              value={draft.minutes}
              onChange={(e) => {
                reset();
                setDraft({ minutes: Number(e.target.value) });
              }}
              className="mt-2 h-12 w-full rounded-[6px] border border-control-line bg-canvas px-3"
            />
          </label>
        </div>
        <p role="status" className="mt-4 text-[15px]">
          {message}
        </p>
        {visit.dateOnly && visit.hours.length > 0 && (
          <p className="mt-1 text-[14px] text-ink-muted">
            {copy("Published hours for this date", "Horario publicado para esta fecha")}:{" "}
            {visit.hours.map((h) => h.join("–")).join(", ")}
          </p>
        )}
        <p className="mt-4 font-medium">
          {visit.exhibition
            ? `${visit.exhibition.title} · ${status(visit.exhibition.starts_on, visit.exhibition.ends_on)}`
            : copy(
                "Check with the gallery for the current display",
                "Consulta con la galería la exposición actual",
              )}
        </p>
        {guide && (
          <div className="mt-5 max-w-3xl border border-line p-5 sm:p-6">
            <p className="text-[13px] text-ink-muted">
              {copy("Quick gallery visit", "Visita breve a la galería")} · {guide.duration_minutes}{" "}
              {copy("minutes", "minutos")}
            </p>
            <h3 className="mt-1 text-[22px]">{guide.title}</h3>
            <p className="mt-3 text-[14px] text-ink-muted">
              {copy(
                "Confirm what’s on display when you arrive",
                "Confirma las obras expuestas al llegar",
              )}
            </p>
            {!started ? (
              <Button
                size="touch"
                className="mt-4"
                onClick={() => {
                  setStarted(true);
                  setDone([]);
                }}
              >
                {copy("Start looking guide", "Empezar guía de observación")}
              </Button>
            ) : (
              <p className="mt-4 text-[14px]" role="status">
                {done.length === guide.steps.length
                  ? copy("Looking guide complete", "Guía de observación completada")
                  : copy(
                      `${done.length} of ${guide.steps.length} steps completed`,
                      `${done.length} de ${guide.steps.length} pasos completados`,
                    )}
              </p>
            )}
            <ol className="mt-5 divide-y divide-line">
              {guide.steps.map((step, i) => (
                <li key={`${guide.id}-${i}`} className="py-4">
                  <p className="text-[13px] text-ink-muted">
                    {i + 1} · {step.minutes} {copy("minutes", "minutos")}
                  </p>
                  <p className="mt-1">{step.instruction}</p>
                  {step.suggested_artwork_ids.length > 0 && (
                    <div className="mt-3 text-[14px]">
                      <span className="text-ink-muted">
                        {copy("Optional examples to look for", "Ejemplos opcionales que buscar")}
                        :{" "}
                      </span>
                      {step.suggested_artwork_ids.map((id) => {
                        const art = operaData.artworks.find((a) => a.id === id);
                        return art ? (
                          <Link
                            key={id}
                            to="/artworks/$artworkId"
                            params={{ artworkId: id }}
                            className="mr-3 inline-block min-h-8 text-cobalt underline underline-offset-2"
                          >
                            {art.local_disambiguation_label}
                          </Link>
                        ) : null;
                      })}
                    </div>
                  )}
                  {started && (
                    <Button
                      variant="outline"
                      size="touch-sm"
                      className="mt-3"
                      aria-pressed={done.includes(i)}
                      onClick={() =>
                        setDone((d) => (d.includes(i) ? d.filter((n) => n !== i) : [...d, i]))
                      }
                    >
                      {done.includes(i) && <Check aria-hidden />}
                      {done.includes(i)
                        ? copy("Marked done — undo", "Completado — deshacer")
                        : copy("Mark step done", "Marcar paso completado")}
                    </Button>
                  )}
                </li>
              ))}
            </ol>
            <SourcesSheet
              trigger={
                <Button variant="outline" size="touch-sm">
                  {copy("Sources", "Fuentes")}
                </Button>
              }
              sourceIds={guide.source_ids}
            />
          </div>
        )}
      </section>
      <section className="mt-12" aria-labelledby="exhibitions-title">
        <h2 id="exhibitions-title" className="text-[26px]">
          {copy("Exhibitions", "Exposiciones")}
        </h2>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          {operaData.exhibitions.map((e) => (
            <article key={e.id} className="border-t border-line pt-5">
              <div className="flex aspect-[16/9] items-center justify-center gap-2 bg-frame text-[13px] text-ink-muted">
                <ImageOff aria-hidden className="size-5" />
                {copy(
                  "Exhibition image not yet available",
                  "Imagen de exposición aún no disponible",
                )}
              </div>
              <p className="mt-4 text-[13px] text-ink-muted">
                {status(e.starts_on, e.ends_on)} · {e.starts_on} – {e.ends_on}
              </p>
              <h3 className="mt-1 text-[24px]">{e.title}</h3>
              {e.artist_name && <p className="mt-1 text-ink-muted">{e.artist_name}</p>}
              <p className="mt-3 text-[15px]">{e.visitor_intro}</p>
              <p className="mt-2 text-[13px] text-ink-muted">
                {copy(
                  "Selected examples, not a full inventory or live display confirmation",
                  "Ejemplos seleccionados, no un inventario completo ni confirmación en tiempo real",
                )}
              </p>
              <div className="mt-3">
                <SourcesSheet
                  trigger={
                    <Button variant="outline" size="touch-sm">
                      {copy("Sources", "Fuentes")}
                    </Button>
                  }
                  sourceIds={e.source_ids}
                />
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-12" aria-labelledby="gallery-works-title">
        <h2 id="gallery-works-title" className="text-[26px]">
          {copy("Selected artwork examples", "Ejemplos de obras seleccionadas")}
        </h2>
        <p className="mt-2 text-[14px] text-ink-muted">
          {copy(
            "Confirm what’s on display when you arrive",
            "Confirma las obras expuestas al llegar",
          )}
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
          {operaArtworks.map((a) => (
            <li key={a.id}>
              <Link to="/artworks/$artworkId" params={{ artworkId: a.id }} className="group block">
                <ArtworkImage artwork={a} className="aspect-square" />
                <h3 className="mt-3 text-[16px] leading-[1.25] group-hover:text-cobalt">
                  {loc(a.title)}
                </h3>
                <p className="mt-1 text-[13px] text-ink-muted">
                  {a.creator} · {a.dateLabel}
                </p>
                <p className="text-[13px] text-ink-muted">
                  {a.medium} · {operaData.artworks.find((w) => w.id === a.id)?.dimensions_display}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-8 text-[13px] text-ink-muted">
        {copy(
          "Source text and looking prompts are currently in English. Images will be added manually after reuse permission is confirmed.",
          "Los textos y las indicaciones están en inglés. Las imágenes se añadirán manualmente tras confirmar el permiso de uso.",
        )}
      </p>
    </Page>
  );
}
