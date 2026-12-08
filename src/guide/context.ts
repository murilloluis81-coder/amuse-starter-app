/**
 * Guide retrieval (docs/AI_AND_RAG.md). For a question about one work, fetch that work's
 * approved context first by ID, then its museum, then other works by the same artist there.
 * Every passage keeps the source IDs it came from, so answers can only cite what was retrieved.
 * Pure module: runs on the server for model calls and in tests.
 */
import { allArtworks, getCollection } from "@/data/catalogue";
import { OPERA_ID, operaData } from "@/data/opera";
import { REINA_ID, reinaData, reinaRecord } from "@/data/reina";
import { LAS_MENINAS_ID, lasMeninas, lasMeninasSource, valenciennesSource } from "@/data/madrid/las-meninas";
import type { Artwork, Lang } from "@/domain/types";

export interface Passage {
  /** Stable passage ID the model must cite, e.g. "P1". */
  id: string;
  kind: "record" | "description" | "prompt" | "museum" | "related" | "editorial" | "historical";
  text: string;
  sourceIds: string[];
}

export interface GuideContext {
  artwork: Artwork;
  museumName: string;
  passages: Passage[];
}

export function buildContext(artworkId: string): GuideContext | null {
  const artwork = allArtworks.find((a) => a.id === artworkId);
  if (!artwork) return null;
  const museum = getCollection(artwork.collectionId);
  const museumName = museum?.title.en ?? "the museum";
  const passages: Passage[] = [];
  const add = (kind: Passage["kind"], text: string, sourceIds: string[]) => {
    if (text.trim()) passages.push({ id: `P${passages.length + 1}`, kind, text: text.trim(), sourceIds });
  };

  const facts = [
    `Title: ${artwork.title.en}`,
    `Artist: ${artwork.creator ?? "unknown"}`,
    artwork.dateLabel ? `Date: ${artwork.dateLabel}` : "Date: not recorded",
    artwork.medium ? `Medium: ${artwork.medium}` : null,
    artwork.genre ? `Genre (editorial classification): ${artwork.genre}` : null,
    artwork.roomLabel ? `Room listed: ${artwork.roomLabel} at ${museumName}` : `Room: not listed`,
  ].filter(Boolean);
  add("record", facts.join("\n"), artwork.sourceIds);
  add("description", artwork.summary.en, artwork.sourceIds);
  if (artwork.notice) add("prompt", `Suggested observation prompt: ${artwork.notice.en}`, artwork.sourceIds);
  // Scanner edition (written from the Prado catalogue essay): the model may use it; the
  // quote-only fallback skips it because it is our own interpretive writing.
  if (artwork.id === LAS_MENINAS_ID) {
    const src = [lasMeninasSource.id];
    add("editorial", `${lasMeninas.story.en} ${lasMeninas.closing.en}`, src);
    for (const d of lasMeninas.details) add("editorial", `${d.title.en}: ${d.text.en}`, src);
    for (const q of lasMeninas.questions) add("editorial", `${q.label.en} ${q.answer.en}`, src);
  }
  if (museum) add("museum", `${museumName}: ${museum.description.en}`, museum.sourceIds);

  if (artwork.creator) {
    for (const other of allArtworks) {
      if (other.id !== artwork.id && other.creator === artwork.creator && other.collectionId === artwork.collectionId) {
        add("related", `Also by ${artwork.creator} here: ${other.title.en}. ${other.summary.en}`, other.sourceIds);
      }
    }
  }
  // Research packs (Opera, Reina Sofía): artist context and perspective; Opera material guide.
  const pack =
    artwork.collectionId === OPERA_ID
      ? { row: operaData.artworks.find((r) => r.id === artwork.id), artists: operaData.artists }
      : artwork.collectionId === REINA_ID
        ? { row: reinaRecord(artwork), artists: reinaData.artists }
        : null;
  const artist = pack?.row && pack.artists.find((r) => r.id === pack.row!.artist_id);
  if (artist) {
    add("related", `About ${artist.name}: ${artist.context}`, artist.source_ids);
    if (artist.perspective?.text) {
      add(
        "related",
        `${artist.name}'s general practice (not specific to this work): ${artist.perspective.text}`,
        artist.perspective.source_ids,
      );
    }
  }
  if (artwork.collectionId === OPERA_ID) {
    const row = operaData.artworks.find((r) => r.id === artwork.id);
    const material = row && operaData.material_guides.find((m) => m.id === row.material_guide_id);
    if (material) add("related", `${material.title}: ${material.text}`, row?.source_ids ?? []);
  }
  if (artwork.id === LAS_MENINAS_ID) {
    add(
      "historical",
      "On 16 July 1656, Spanish troops lifted the French siege of Valenciennes, a military victory during the reign of Philip IV, the king reflected in the mirror of Las Meninas. The Rijksmuseum holds a contemporary print mapping the siege and relief.",
      [valenciennesSource.id],
    );
  }
  return { artwork, museumName, passages };
}

const STOP = new Set(
  "the a an and or of in on at to is are was were be this that it its what why how who when where which does do did can could would should with for from about as by into than then there their they you your me my i we our more tell explain please look work painting picture art artist el la los las de del y en que es por para un una".split(
    " ",
  ),
);

export function keywords(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOP.has(w));
}

/**
 * No-model fallback: return the retrieved passage that best overlaps the question. Says so
 * plainly when nothing overlaps instead of guessing. Used when no model key is configured.
 */
export function extractiveAnswer(ctx: GuideContext, question: string, lang: Lang = "en") {
  const asksForOverview =
    /^(?:what are )?(?:the )?(?:most important|key|main) (?:aspects|details|features)(?: of (?:it|this|(?:this|the) (?:artwork|painting|work)))?[?.!]*$/i.test(
      question.trim(),
    ) ||
    /^¿?cu[aá]les son los (?:aspectos|detalles) (?:m[aá]s importantes|principales)(?: de (?:esta obra|este cuadro|la obra|el cuadro))?[?.!]*$/i.test(
      question.trim(),
    );
  if (asksForOverview) {
    const description = ctx.passages.find((p) => p.kind === "description");
    if (description) return { passage: description, text: ctx.artwork.summary[lang] || description.text };
  }
  // "What should I look at / notice first?" → the work's observation prompt, if any.
  if (/\b(first|notice|look|mirar|primero|fijarme)\b/i.test(question)) {
    const prompt = ctx.passages.find((p) => p.kind === "prompt");
    if (prompt) {
      return {
        passage: prompt,
        text: prompt.text.replace(/^Suggested observation prompt:\s*/, ""),
      };
    }
  }
  const q = new Set(keywords(question));
  let best: Passage | null = null;
  let bestScore = 0;
  for (const p of ctx.passages) {
    if (p.kind === "museum" || p.kind === "editorial" || p.kind === "historical") continue;
    const score = keywords(p.text).filter((w) => q.has(w)).length;
    if (score > bestScore) {
      best = p;
      bestScore = score;
    }
  }
  if (!best) return null;
  return {
    passage: best,
    text: best.kind === "record" ? best.text.replace(/\n/g, " · ") : best.text,
  };
}
