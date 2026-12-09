import { Link } from "@tanstack/react-router";
import { Globe, Heart, Lock, Users } from "lucide-react";
import { useState } from "react";

import type { Post } from "@/domain/types";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";
import { catalogueService } from "@/services";
import { useDemo } from "@/state/demo-store";
import { ArtworkImage } from "./artwork-image";

export interface FeedPostData {
  id: string;
  author: string;
  /** Sample person ID; links the author name to their profile. */
  authorId?: string;
  initials: string;
  date: string;
  audience: Post["audience"];
  title: string;
  museum: string;
  coverArtworkId: string | null;
  /** A visitor photo used as the cover instead of an artwork. */
  coverPhoto?: string | null;
  stats: { value: string; label: string }[];
  caption: string;
  artworkIds: string[];
  sample?: boolean;
}

/** A post is a visit: identity, title, media, a small stats row, caption (DESIGN_SYSTEM §9). */
export function FeedPost({
  post,
  interactive = true,
}: {
  post: FeedPostData;
  interactive?: boolean;
}) {
  const { t, loc, lang } = useT();
  const { state, toggleAppreciate } = useDemo();
  const [expanded, setExpanded] = useState(false);
  const cover = post.coverArtworkId ? catalogueService.getArtwork(post.coverArtworkId) : undefined;
  const appreciated = state.appreciated.includes(post.id);
  const long = post.caption.length > 140;
  const AudienceIcon =
    post.audience === "public" ? Globe : post.audience === "followers" ? Users : Lock;
  const audienceLabel =
    post.audience === "public"
      ? t("post.public")
      : post.audience === "followers"
        ? t("post.followers")
        : t("post.onlyMe");
  const date = new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", {
    day: "numeric",
    month: "short",
  }).format(new Date(post.date));

  return (
    <article className="border-b border-line pb-6">
      <header className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-10 items-center justify-center rounded-full bg-ink text-[14px] font-bold text-surface"
        >
          {post.initials}
        </span>
        <div className="min-w-0 flex-1">
          {post.authorId ? (
            <Link to="/people/$personId" params={{ personId: post.authorId }} className="text-[15px] font-bold hover:text-cobalt">
              {post.author}
            </Link>
          ) : (
            <p className="text-[15px] font-bold">{post.author}</p>
          )}
          <p className="flex items-center gap-1 text-[13px] text-ink-muted">
            {date} · <AudienceIcon aria-hidden className="size-3.5" /> {audienceLabel}
          </p>
        </div>
        {post.sample && (
          <span className="rounded-[4px] border border-ink px-1.5 py-px text-[12px] font-medium">
            {t("feed.sample")}
          </span>
        )}
      </header>

      <h3 className="mt-4 text-[20px] leading-[1.25] md:text-[24px]">{post.title}</h3>
      <p className="text-[14px] text-ink-muted">{post.museum}</p>

      {post.coverPhoto ? (
        <img src={post.coverPhoto} alt="" className="mt-4 aspect-[4/3] w-full object-cover" />
      ) : (
        cover && <ArtworkImage artwork={cover} size="card" className="mt-4 aspect-[4/3]" />
      )}

      {post.stats.length > 0 && (
        <dl className="mt-4 flex gap-10">
          {post.stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="text-[13px] text-ink-muted">{s.label}</dt>
              <dd className="text-[24px] font-bold leading-[1.1] tracking-[-0.03em] tabular-nums">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {post.caption && (
        <p className="mt-4 text-[16px]">
          {long && !expanded ? `${post.caption.slice(0, 140).trimEnd()}…` : post.caption}
          {long && !expanded && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="ml-1 font-medium text-cobalt underline underline-offset-2"
            >
              {t("feed.readMore")}
            </button>
          )}
        </p>
      )}

      {post.artworkIds.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-ink-muted">
          {post.artworkIds.map((id) => {
            const a = catalogueService.getArtwork(id);
            return a ? <li key={id}>{loc(a.title)}</li> : null;
          })}
        </ul>
      )}

      {interactive && (
        <div className="mt-3">
          <button
            type="button"
            aria-pressed={appreciated}
            onClick={() => toggleAppreciate(post.id)}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 pr-2 text-[15px]",
              appreciated ? "font-bold text-magenta" : "text-ink",
            )}
          >
            <Heart aria-hidden className={cn("size-5", appreciated && "fill-current")} />
            {appreciated ? t("feed.appreciated") : t("feed.appreciate")}
          </button>
        </div>
      )}
    </article>
  );
}
