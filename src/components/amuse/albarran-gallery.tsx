import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Check, ExternalLink } from "lucide-react";
import {
  albarranAddress,
  albarranData,
  albarranLeadPhoto,
  exhibitionPhotos,
  albarranVenue,
  AB_MAO_ID,
} from "@/data/albarran";
import { albarranVisit } from "@/domain/albarran-visit";
import { madridDateTime } from "@/domain/opera-visit";
import { useDemo } from "@/state/demo-store";
import { Page } from "./ui";
import { DataBadge } from "./app-shell";
import { SourcesSheet } from "./sources-sheet";
import { SourceImage } from "./source-image";
import { Button, buttonVariants } from "@/components/ui/button";

const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;
const DAY_ES: Record<string, string> = {
  monday: "Lunes",
  tuesday: "Martes",
  wednesday: "Miércoles",
  thursday: "Jueves",
  friday: "Viernes",
  saturday: "Sábado",
  sunday: "Domingo",
};

export function AlbarranGalleryPage({ venueId }: { venueId: string }) {
  const venue = albarranVenue(venueId)!;
  const { state, setDraft } = useDemo();
  const copy = (en: string, es: string) => (state.lang === "es" ? es : en);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const local = madridDateTime();
  const draft = state.draft;
  const date = draft.visitDate || local.date;
  const time = draft.visitDate ? draft.visitTime || null : local.time;
  const visit = albarranVisit(venueId, date, time, draft.minutes);
  const guide = visit.guide;
  const isMao = venueId === AB_MAO_ID;
  const photo = albarranLeadPhoto(venue);
  const areaOnly = !exhibitionPhotos["ab-madrid-comte-2026"]!.includes(photo);
  const weekly = venue.weekly_hours as Record<string, string[][]>;
  const reset = () => {
    setStarted(false);
    setDone([]);
  };
  const statusLabel = (s: string) =>
    s === "Upcoming"
      ? copy("Upcoming", "Próximamente")
      : s === "Past"
        ? copy("Past", "Pasada")
        : copy("On view", "En exposición");
  const confirmCopy = copy(
    "Confirm opening with the gallery before visiting.",
    "Confirma la apertura con la galería antes de visitar.",
  );
  const message = {
    invalid: copy(
      "Choose a valid date, time and number of minutes",
      "Elige una fecha, hora y minutos válidos",
    ),
    "confirm-date": copy(
      "This date may be a holiday or special closure. Confirm opening with the gallery before visiting.",
      "Esta fecha puede ser festiva o de cierre especial. Confirma la apertura con la galería antes de visitar.",
    ),
    closed: copy("The gallery is closed on this day", "La galería está cerrada este día"),
    "between-sessions": copy(
      "The gallery is closed at this time. Choose a time inside one opening session.",
      "La galería está cerrada a esta hora. Elige una hora dentro de un tramo de apertura.",
    ),
    "too-short": copy(
      "Not enough time for a 15-minute visit before this session closes",
      "No hay tiempo para una visita de 15 minutos antes de que cierre este tramo",
    ),
    fits: visit.dateOnly
      ? copy(
          "Fits the longest published session that day · check hours before visiting",
          "Encaja en el tramo publicado más largo de ese día · consulta el horario antes de visitar",
        )
      : copy(
          "Fits inside one published opening session · not live availability",
          "Encaja en un tramo de apertura publicado · disponibilidad no verificada en tiempo real",
        ),
  }[visit.reason];
  const current = visit.exhibitions.filter((e) => e.status !== "Past");
  const archive = visit.exhibitions.filter((e) => e.status === "Past");
  const features = [...albarranData.exhibition_features, ...albarranData.artworks];
  const artist = (id: string) => albarranData.artists.find((a) => a.id === id);

  return (
    <Page>
      <Link to="/" className="inline-flex min-h-11 items-center gap-1 text-[15px] text-ink-muted">
        <ArrowLeft aria-hidden className="size-4" />
        {copy("Discover", "Descubrir")}
      </Link>
      <div className="mt-5 grid gap-8 md:grid-cols-[1fr_1.1fr]">
        <div className="self-start">
          <SourceImage
            image={photo}
            alt={photo.alt ?? venue.name}
            className="aspect-[3/4] max-h-[70vh]"
            priority
          />
          <p className="px-5 text-[12px] text-ink-muted md:px-0">
            {copy(
              "Photo of the surrounding area, not the gallery.",
              "Foto de la zona, no de la galería.",
            )}
          </p>
        </div>
        <div>
          <div className="flex items-center gap-2 text-[13px] text-ink-muted">
            <span>
              {copy("Gallery", "Galería")} · {venue.city}
              {isMao ? ", Menorca" : ""}
            </span>
            <DataBadge status="unreviewed" />
          </div>
          <h1 className="mt-2 text-[32px] leading-[1.12] md:text-[44px]">{venue.name}</h1>
          <p className="mt-4">{venue.description}</p>
          <dl className="mt-6 border-t border-line text-[15px]">
            <div className="border-b border-line py-3">
              <dt className="text-[13px] font-bold">{copy("Address", "Dirección")}</dt>
              <dd>{albarranAddress(venue)}</dd>
              {"metro" in venue && venue.metro && (
                <dd className="text-[14px] text-ink-muted">
                  Metro:{" "}
                  {venue.metro.map((m) => `${m.station} (${m.lines.join(", ")})`).join(" · ")}
                </dd>
              )}
            </div>
            <div className="border-b border-line py-3">
              <dt className="text-[13px] font-bold">
                {copy("Published opening hours", "Horario publicado")}
              </dt>
              {DAYS.map((d) => (
                <dd key={d} className="grid grid-cols-[7rem_minmax(0,1fr)]">
                  <span>{copy(d[0]!.toUpperCase() + d.slice(1), DAY_ES[d]!)}</span>
                  <span>
                    {(weekly[d] ?? []).map((s) => s.join("–")).join(" · ") ||
                      copy("Closed", "Cerrado")}
                  </span>
                </dd>
              ))}
              <dd className="mt-2 text-[13px] text-ink-muted">{venue.hours_note}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={venue.directions_url}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline", size: "touch-sm" })}
            >
              {copy("Directions", "Cómo llegar")}
            </a>
            <a
              href={venue.programming_url}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline", size: "touch-sm" })}
            >
              {copy("Exhibitions on the gallery site", "Exposiciones en la web de la galería")}
            </a>
            <SourcesSheet
              trigger={
                <Button variant="outline" size="touch-sm">
                  {copy("Sources", "Fuentes")}
                </Button>
              }
              sourceIds={venue.source_ids}
            />
          </div>
          <p className="mt-3 text-[13px] text-ink-muted">
            {copy("Hours checked", "Horario consultado")}: {venue.hours_checked_on} ·{" "}
            {copy("No institutional partnership", "Sin colaboración institucional")}
          </p>
        </div>
      </div>

      {isMao && current.length === 0 && (
        <p role="note" className="mt-8 max-w-3xl border border-ink p-4 text-[16px] font-medium">
          {copy("Check what’s on with the gallery.", "Consulta con la galería qué hay expuesto.")}{" "}
          <span className="font-normal">{confirmCopy}</span>
        </p>
      )}

      <section className="mt-12 border-t border-line pt-6" aria-labelledby="ab-visit-title">
        <h2 id="ab-visit-title" className="text-[26px]">
          {copy("Your self-guided visit", "Tu visita autoguiada")}
        </h2>
        <p className="mt-2 text-[14px] text-ink-muted">
          {copy(
            "15- or 30-minute looking guides, offered only when they fit inside one opening session. Time inside the gallery only; travel is separate.",
            "Guías de 15 o 30 minutos, solo cuando caben en un tramo de apertura. Tiempo dentro de la galería; el desplazamiento es aparte.",
          )}
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <label htmlFor="ab-date" className="text-[15px]">
            {copy("Visit date", "Fecha de visita")}
            <input
              id="ab-date"
              type="date"
              value={date}
              onChange={(e) => {
                reset();
                setDraft({ visitDate: e.target.value, visitTime: null });
              }}
              className="mt-2 h-12 w-full min-w-0 rounded-[6px] border border-control-line bg-canvas px-3"
            />
          </label>
          <label htmlFor="ab-time" className="text-[15px]">
            {copy("Local time (optional)", "Hora local (opcional)")}
            <input
              id="ab-time"
              type="time"
              value={time ?? ""}
              onChange={(e) => {
                reset();
                setDraft({ visitDate: date, visitTime: e.target.value || null });
              }}
              className="mt-2 h-12 w-full min-w-0 rounded-[6px] border border-control-line bg-canvas px-3"
            />
          </label>
          <label htmlFor="ab-minutes" className="text-[15px]">
            {copy("Minutes inside", "Minutos dentro")}
            <input
              id="ab-minutes"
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
        {visit.session && (
          <p className="mt-1 text-[14px] text-ink-muted">
            {copy("Opening session", "Tramo de apertura")}: {visit.session.join("–")}
          </p>
        )}
        {guide && (
          <div className="mt-5 max-w-3xl border border-line p-5 sm:p-6">
            <p className="text-[13px] text-ink-muted">
              {copy("Quick gallery visit", "Visita breve a la galería")} · {guide.duration_minutes}{" "}
              {copy("minutes", "minutos")}
            </p>
            <h3 className="mt-1 text-[22px]">{guide.title}</h3>
            {isMao && <p className="mt-2 text-[14px] font-medium">{confirmCopy}</p>}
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
                  {step.feature_ids.length > 0 && (
                    <p className="mt-2 text-[14px] text-ink-muted">
                      {copy("Look for", "Busca")}:{" "}
                      {step.feature_ids
                        .map((id) => features.find((f) => f.id === id)?.title)
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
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
          </div>
        )}
      </section>

      {[
        {
          id: "ab-current",
          title: copy("Exhibitions", "Exposiciones"),
          list: current,
          empty: copy(
            "No current or upcoming exhibition is listed for this date. Check what’s on with the gallery.",
            "No hay exposición actual ni próxima para esta fecha. Consulta con la galería qué hay expuesto.",
          ),
        },
        { id: "ab-archive", title: copy("Archive", "Archivo"), list: archive, empty: null },
      ].map((sec) =>
        sec.list.length === 0 && !sec.empty ? null : (
          <section key={sec.id} className="mt-12" aria-labelledby={sec.id}>
            <h2 id={sec.id} className="text-[26px]">
              {sec.title}
            </h2>
            {sec.list.length === 0 && (
              <p className="mt-3 text-[15px] text-ink-muted">{sec.empty}</p>
            )}
            <div className="mt-6 grid gap-8 md:grid-cols-2">
              {sec.list.map((e) => (
                <article key={e.id} className="border-t border-line pt-5">
                  {exhibitionPhotos[e.id] && (
                    <ul className="mb-4 grid grid-cols-2 gap-2">
                      {exhibitionPhotos[e.id]!.map((ph, i) => (
                        <li key={ph.url} className={i === 0 ? "col-span-2" : ""}>
                          <SourceImage
                            image={ph}
                            alt={ph.alt ?? e.title}
                            className={i === 0 ? "aspect-[4/3]" : "aspect-[3/4]"}
                            showCredit={i === 0}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="text-[13px] text-ink-muted">
                    {statusLabel(e.status)} · {e.starts_on} – {e.ends_on}
                  </p>
                  <h3 className="mt-1 text-[22px] leading-[1.2]">{e.title}</h3>
                  <p className="mt-1 text-ink-muted">
                    {e.artist_ids.map((id) => artist(id)?.name).join(", ")}
                  </p>
                  <p className="mt-3 text-[15px]">{e.context}</p>
                  {e.notes && <p className="mt-2 text-[13px] text-ink-muted">{e.notes}</p>}
                  {features.filter((f) => f.exhibition_id === e.id).length > 0 && (
                    <ul className="mt-3 space-y-2 text-[14px]">
                      {features
                        .filter((f) => f.exhibition_id === e.id)
                        .map((f) => (
                          <li key={f.id}>
                            <span className="font-medium">{f.title}</span>
                            {f.medium ? ` · ${f.medium}` : ""} —{" "}
                            <span className="text-ink-muted">{f.looking_prompt}</span>
                          </li>
                        ))}
                    </ul>
                  )}
                  <div className="mt-4 flex flex-wrap gap-3">
                    <a
                      href={e.image.view_on_source_url}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonVariants({ variant: "outline", size: "touch-sm" })}
                    >
                      {copy("View at the gallery", "Ver en la galería")}{" "}
                      <ExternalLink aria-hidden />
                    </a>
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
        ),
      )}
      <p className="mt-8 text-[13px] text-ink-muted">
        {copy(
          "Exhibition pictures are not shown here; use View at the gallery. Text is in English and is not a full inventory or live display confirmation.",
          "Las imágenes de las exposiciones no se muestran aquí; usa Ver en la galería. Los textos están en inglés y no son un inventario completo ni una confirmación en tiempo real.",
        )}
      </p>
    </Page>
  );
}
