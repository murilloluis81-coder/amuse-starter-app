import { Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Clock, ExternalLink, MapPin } from "lucide-react";
import { useState } from "react";
import { reinaData, reinaRecord, reinaVenue, REINA_ID } from "@/data/reina";
import { reinaVenueImage } from "@/data/reina/images";
import { reinaExhibitionStatus, reinaSurveyInterests, reinaVisit } from "@/domain/reina-visit";
import { madridDateTime } from "@/domain/opera-visit";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";
import { useT } from "@/i18n/use-t";
import { Button, buttonVariants } from "@/components/ui/button";
import { Page } from "./ui";
import { DataBadge } from "./app-shell";
import { SourceImage } from "./source-image";
import { ArtworkImage } from "./artwork-image";
import { SourcesSheet } from "./sources-sheet";

export function ReinaSofiaPage() {
  const { state, setDraft } = useDemo();
  const { loc } = useT();
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const copy = (en: string, es: string) => (state.lang === "es" ? es : en);
  const local = madridDateTime();
  const draft = state.draft;
  const date = draft.visitDate || local.date;
  const time = draft.visitDate ? draft.visitTime || null : local.time;
  const visit = reinaVisit(date, time, draft.minutes, reinaSurveyInterests(draft));
  const guide = visit.guide;
  const works = catalogueService.listArtworks(REINA_ID);
  const reset = () => {
    setStarted(false);
    setDone([]);
  };
  const status = (start: string, end: string) => {
    const value = reinaExhibitionStatus(start, end, date);
    return value === "On view"
      ? copy("On view", "En exposición")
      : value === "Upcoming"
        ? copy("Upcoming", "Próximamente")
        : copy("Past", "Finalizada");
  };
  const publicArtwork = (sourceId: string) => {
    const row = reinaData.artworks.find((a) => a.id === sourceId);
    return works.find((a) => a.registrationNumber === row?.source_native_id);
  };
  const message =
    visit.reason === "closed"
      ? copy(
          "The museum is closed at this date or time. Tuesdays are closed.",
          "El museo está cerrado en esta fecha u hora. Los martes permanece cerrado.",
        )
      : visit.reason === "holiday"
        ? copy("Closed for a museum holiday", "Cerrado por festividad del museo")
        : visit.reason === "check-date"
          ? copy(
              "This local holiday needs an official hours check before planning.",
              "Este festivo local requiere comprobar el horario oficial antes de planificar.",
            )
          : visit.reason === "last-admission"
            ? copy(
                `Last admission was ${visit.lastAdmission}. Choose an earlier time.`,
                `La última admisión fue a las ${visit.lastAdmission}. Elige una hora anterior.`,
              )
            : visit.reason === "too-short"
              ? copy(
                  `There isn’t enough time before the required exit at ${visit.requiredExit}.`,
                  `No hay tiempo suficiente antes de la salida obligatoria a las ${visit.requiredExit}.`,
                )
              : visit.reason === "invalid"
                ? copy("Choose a valid date and time", "Elige una fecha y hora válidas")
                : visit.dateOnly
                  ? copy(
                      `Published hours ${visit.open}–${visit.close}; last admission ${visit.lastAdmission}, gallery exit ${visit.requiredExit}. Check date-specific updates.`,
                      `Horario publicado ${visit.open}–${visit.close}; última admisión ${visit.lastAdmission}, salida de salas ${visit.requiredExit}. Comprueba los cambios para la fecha.`,
                    )
                  : copy(
                      `Fits published hours · last admission ${visit.lastAdmission} · leave gallery areas by ${visit.requiredExit}`,
                      `Encaja en el horario publicado · última admisión ${visit.lastAdmission} · salida de salas a las ${visit.requiredExit}`,
                    );

  return (
    <Page>
      <Link
        to="/discover"
        className="inline-flex min-h-11 items-center gap-1 text-[15px] text-ink-muted"
      >
        <ArrowLeft aria-hidden className="size-4" /> {copy("Discover", "Descubrir")}
      </Link>
      <div className="mt-5 grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <SourceImage
          image={reinaVenueImage}
          alt={reinaVenueImage.alt!}
          className="aspect-[16/9] self-start"
          priority
        />
        <div>
          <div className="flex items-center gap-2 text-[13px] text-ink-muted">
            <span>{copy("Museum", "Museo")} · Madrid</span>
            <DataBadge status="unreviewed" />
          </div>
          <h1 className="mt-2 text-[32px] leading-[1.12] md:text-[44px]">Reina Sofía</h1>
          <p className="mt-2 text-[15px] text-ink-muted">{reinaVenue.name}</p>
          <p className="mt-4">{reinaVenue.description}</p>
          <dl className="mt-6 border-t border-line text-[15px]">
            <div className="border-b border-line py-3">
              <dt className="text-[13px] font-bold">{copy("Main site", "Sede principal")}</dt>
              <dd>
                {reinaVenue.address.street} · {reinaVenue.address.postal_code} Madrid
              </dd>
            </div>
            <div className="border-b border-line py-3">
              <dt className="text-[13px] font-bold">{copy("Hours", "Horario")}</dt>
              <dd>
                {copy(
                  "Monday and Wednesday–Saturday 10:00–21:00",
                  "Lunes y miércoles–sábado 10:00–21:00",
                )}
              </dd>
              <dd>
                {copy(
                  "Sunday 10:00–14:30 · Tuesday closed",
                  "Domingo 10:00–14:30 · Martes cerrado",
                )}
              </dd>
              <dd className="mt-1 text-[13px] text-ink-muted">
                {copy(
                  "Last admission 30 minutes before closing. Leave gallery areas 15 minutes before closing.",
                  "Última admisión 30 minutos antes del cierre. Salida de salas 15 minutos antes del cierre.",
                )}
              </dd>
            </div>
            <div className="border-b border-line py-3">
              <dt className="text-[13px] font-bold">{copy("Entrances", "Accesos")}</dt>
              {reinaVenue.entrances.map((entrance) => (
                <dd key={entrance.building} className="mt-2">
                  <strong>{entrance.building}</strong> · {entrance.address}
                  <span className="block text-[13px] text-ink-muted">{entrance.note}</span>
                </dd>
              ))}
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={reinaVenue.tickets_url}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ size: "touch-sm" })}
            >
              {copy("Tickets · €12 general adult", "Entradas · 12 € adulto general")}
            </a>
            <a
              href={reinaVenue.map_url}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline", size: "touch-sm" })}
            >
              <MapPin aria-hidden /> {copy("Museum map", "Plano del museo")}
            </a>
            <a
              href={reinaVenue.directions_url}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline", size: "touch-sm" })}
            >
              {copy("Directions", "Cómo llegar")}
            </a>
            <SourcesSheet
              sourceIds={reinaVenue.source_ids}
              trigger={
                <Button variant="outline" size="touch-sm">
                  {copy("Sources", "Fuentes")}
                </Button>
              }
            />
          </div>
          <p className="mt-3 text-[13px] text-ink-muted">
            {copy("Practical information checked", "Información práctica consultada")}:{" "}
            {reinaData.checked_on} ·{" "}
            {copy(
              "Check the official visit page for date-specific updates.",
              "Consulta la página oficial para cambios en fechas concretas.",
            )}
          </p>
        </div>
      </div>

      <section className="mt-12 border-t border-line pt-6" aria-labelledby="reina-guide-title">
        <h2 id="reina-guide-title" className="text-[26px]">
          {copy("Your collection visit", "Tu visita a la colección")}
        </h2>
        <p className="mt-2 text-[14px] text-ink-muted">
          {copy(
            "Estimated time inside the venue. Travel is separate. Published rooms are hints, not turn-by-turn navigation.",
            "Tiempo estimado dentro del museo. El desplazamiento es aparte. Las salas publicadas son orientativas, no navegación paso a paso.",
          )}
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <label htmlFor="reina-date" className="text-[15px]">
            {copy("Visit date", "Fecha de visita")}
            <input
              id="reina-date"
              type="date"
              value={date}
              onChange={(e) => {
                reset();
                setDraft({ visitDate: e.target.value, visitTime: null });
              }}
              className="mt-2 h-12 w-full min-w-0 rounded-[6px] border border-control-line bg-canvas px-3"
            />
          </label>
          <label htmlFor="reina-time" className="text-[15px]">
            {copy("Madrid time (optional)", "Hora en Madrid (opcional)")}
            <input
              id="reina-time"
              type="time"
              value={time ?? ""}
              onChange={(e) => {
                reset();
                setDraft({ visitDate: date, visitTime: e.target.value || null });
              }}
              className="mt-2 h-12 w-full min-w-0 rounded-[6px] border border-control-line bg-canvas px-3"
            />
          </label>
          <label htmlFor="reina-minutes" className="text-[15px]">
            {copy("Minutes inside", "Minutos dentro")}
            <select
              id="reina-minutes"
              value={draft.minutes}
              onChange={(e) => {
                reset();
                setDraft({ minutes: Number(e.target.value) });
              }}
              className="mt-2 h-12 w-full rounded-[6px] border border-control-line bg-canvas px-3"
            >
              {[30, 45, 60, 90].map((minutes) => (
                <option key={minutes} value={minutes}>
                  {minutes}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p role="status" className="mt-4 text-[15px]">
          {message}
        </p>
        {guide && (
          <div className="mt-5 max-w-3xl border border-line p-5 sm:p-6">
            <p className="text-[13px] text-ink-muted">
              {draft.minutes <= 45
                ? copy("Focused museum visit", "Visita centrada al museo")
                : copy("Collection looking guide", "Guía de observación de la colección")}{" "}
              · {guide.duration_minutes} {copy("minutes", "minutos")}
            </p>
            <h3 className="mt-1 text-[22px]">{guide.title}</h3>
            <p className="mt-2 text-[14px] text-ink-muted">
              {copy(
                "Named works are optional published references. Confirm current rooms and display on arrival.",
                "Las obras mencionadas son referencias publicadas opcionales. Confirma salas y obras expuestas al llegar.",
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
              <p role="status" className="mt-4 text-[14px]">
                {done.length === guide.steps.length
                  ? copy("Looking guide complete", "Guía de observación completada")
                  : copy(
                      `${done.length} of ${guide.steps.length} steps completed`,
                      `${done.length} de ${guide.steps.length} pasos completados`,
                    )}
              </p>
            )}
            <ol className="mt-5 divide-y divide-line">
              {guide.steps.map((step, index) => (
                <li key={`${guide.id}-${index}`} className="py-4">
                  <p className="text-[13px] text-ink-muted">
                    {index + 1} · {step.minutes} {copy("minutes", "minutos")}
                  </p>
                  <p className="mt-1">{step.instruction}</p>
                  {step.suggested_artwork_ids.length > 0 && (
                    <div className="mt-3 text-[14px]">
                      <span className="text-ink-muted">
                        {copy("Optional works to look for", "Obras opcionales que buscar")}:{" "}
                      </span>
                      {step.suggested_artwork_ids.map((sourceId) => {
                        const artwork = publicArtwork(sourceId);
                        return artwork ? (
                          <Link
                            key={sourceId}
                            to="/artworks/$artworkId"
                            params={{ artworkId: artwork.id }}
                            className="mr-3 inline-block min-h-8 text-cobalt underline underline-offset-2"
                          >
                            {loc(artwork.title)}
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
                      aria-pressed={done.includes(index)}
                      onClick={() =>
                        setDone((current) =>
                          current.includes(index)
                            ? current.filter((n) => n !== index)
                            : [...current, index],
                        )
                      }
                    >
                      {done.includes(index) && <Check aria-hidden />}
                      {done.includes(index)
                        ? copy("Marked done — undo", "Completado — deshacer")
                        : copy("Mark step done", "Marcar paso completado")}
                    </Button>
                  )}
                </li>
              ))}
            </ol>
            <SourcesSheet
              sourceIds={guide.source_ids}
              trigger={
                <Button variant="outline" size="touch-sm">
                  {copy("Sources", "Fuentes")}
                </Button>
              }
            />
          </div>
        )}
      </section>

      <section className="mt-12" aria-labelledby="reina-exhibitions-title">
        <h2 id="reina-exhibitions-title" className="text-[26px]">
          {copy("Temporary exhibitions", "Exposiciones temporales")}
        </h2>
        <p className="mt-2 text-[14px] text-ink-muted">
          {copy(
            "Status follows your selected visit date, including closing days.",
            "El estado depende de la fecha elegida e incluye el día de cierre.",
          )}
        </p>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          {reinaData.exhibitions.map((exhibition) => (
            <article key={exhibition.id} className="border-t border-line pt-4">
              <p className="text-[13px] text-ink-muted">
                {status(exhibition.starts_on, exhibition.ends_on)} · {exhibition.starts_on} –{" "}
                {exhibition.ends_on}
              </p>
              <h3 className="mt-2 text-[21px]">{exhibition.title}</h3>
              <p className="mt-1 text-[14px] text-ink-muted">
                {exhibition.artist_name} · {exhibition.building}, {exhibition.location}
              </p>
              <p className="mt-3 text-[15px]">{exhibition.context}</p>
              {exhibition.access_note && (
                <p className="mt-2 text-[13px]">{exhibition.access_note}</p>
              )}
              <a
                href={exhibition.image.view_on_museum_url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex min-h-9 items-center gap-1 text-[14px] text-cobalt underline underline-offset-2"
              >
                {copy("Official exhibition", "Exposición oficial")}{" "}
                <ExternalLink aria-hidden className="size-3" />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12" aria-labelledby="reina-works-title">
        <h2 id="reina-works-title" className="text-[26px]">
          {copy("Collection records", "Registros de la colección")}
        </h2>
        <p className="mt-2 text-[14px] text-ink-muted">
          {copy(
            "15 source-attributed records · rooms are visit hints · display is not live-verified",
            "15 registros con fuentes · las salas son orientativas · exposición no verificada en tiempo real",
          )}
        </p>
        <ul className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2 md:grid-cols-3">
          {works.map((artwork) => {
            const row = reinaRecord(artwork);
            return (
              <li key={artwork.id}>
                {artwork.image && (
                  <Link
                    to="/artworks/$artworkId"
                    params={{ artworkId: artwork.id }}
                    className="block"
                  >
                    <ArtworkImage artwork={artwork} className="aspect-square" creditLinks={false} />
                  </Link>
                )}
                <h3 className="mt-3 text-[18px] leading-[1.25]">
                  <Link
                    to="/artworks/$artworkId"
                    params={{ artworkId: artwork.id }}
                    className="hover:text-cobalt"
                  >
                    {loc(artwork.title)}
                  </Link>
                </h3>
                <p className="mt-1 text-[14px] text-ink-muted">
                  {artwork.creator} · {artwork.dateLabel} · {artwork.registrationNumber}
                </p>
                <p className="mt-1 text-[13px]">
                  {artwork.catalogueOnly
                    ? copy(
                        "Catalogue only · not currently exhibited",
                        "Solo catálogo · no expuesta actualmente",
                      )
                    : artwork.roomLabel
                      ? copy(
                          `Room hint ${artwork.roomLabel} · Sabatini`,
                          `Sala orientativa ${artwork.roomLabel} · Sabatini`,
                        )
                      : copy("Check current display", "Consulta la exposición actual")}
                </p>
                {!artwork.image && artwork.viewOnMuseumUrl && (
                  <a
                    href={artwork.viewOnMuseumUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex min-h-9 items-center gap-1 text-[14px] text-cobalt underline underline-offset-2"
                  >
                    {artwork.registrationNumber === "DE00050"
                      ? copy(
                          "Explore Guernica in the official gigapixel viewer",
                          "Explora el Guernica en el visor gigapíxel oficial",
                        )
                      : copy("View at the museum", "Ver en el museo")}{" "}
                    <ExternalLink aria-hidden className="size-3" />
                  </a>
                )}
                {row?.display.reconciliation_note && (
                  <p className="mt-1 text-[12px] text-ink-muted">
                    {row.display.reconciliation_note}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <p className="mt-8 flex items-start gap-2 text-[13px] text-ink-muted">
        <Clock aria-hidden className="mt-0.5 size-4 shrink-0" />
        {copy(
          "Check current room openings, artwork locations, tickets and access with the museum before visiting.",
          "Comprueba salas abiertas, ubicación de obras, entradas y acceso con el museo antes de visitar.",
        )}
      </p>
    </Page>
  );
}
