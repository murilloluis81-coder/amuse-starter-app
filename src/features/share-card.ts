/**
 * Share card image (DESIGN_SYSTEM §10, "Photo journal" template, 1080 × 1350 portrait):
 * cover picture on top, white panel with title, museum, chosen stats and the small wordmark.
 * Rendered on the device with <canvas>; hidden stats never appear on the card.
 */
export interface CardInput {
  coverSrc: string | null;
  /** Visitor photos fill the frame; artworks are shown whole (never cropped). */
  coverKind: "photo" | "artwork" | null;
  title: string;
  museum: string;
  stats: { value: string; label: string }[];
}

const W = 1080;
const H = 1350;
const PAD = 64;
const IMG_H = 860;
const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`image failed: ${src.slice(0, 60)}`));
    img.src = src;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && words.join(" ") !== lines.join(" ")) {
    lines[maxLines - 1] = `${lines[maxLines - 1]!.replace(/\s+\S*$/, "")}…`;
  }
  return lines;
}

export async function renderShareCard(input: CardInput): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#F6F5F2";
  ctx.fillRect(0, 0, W, IMG_H);

  if (input.coverSrc) {
    try {
      const img = await loadImage(input.coverSrc);
      const r = img.naturalWidth / img.naturalHeight;
      if (input.coverKind === "photo") {
        // cover: fill the frame, centred crop
        const scale = Math.max(W / img.naturalWidth, IMG_H / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, (W - dw) / 2, (IMG_H - dh) / 2, dw, dh);
      } else {
        // contain: the whole artwork, quiet surround
        const box = { w: W - PAD * 2, h: IMG_H - PAD * 2 };
        const dw = r > box.w / box.h ? box.w : box.h * r;
        const dh = r > box.w / box.h ? box.w / r : box.h;
        ctx.drawImage(img, (W - dw) / 2, (IMG_H - dh) / 2, dw, dh);
      }
    } catch {
      // keep the quiet background if the picture can't be drawn
    }
  }

  let y = IMG_H + PAD;
  ctx.fillStyle = "#111111";
  ctx.font = `700 60px ${FONT}`;
  ctx.textBaseline = "top";
  for (const l of wrap(ctx, input.title, W - PAD * 2, 2)) {
    ctx.fillText(l, PAD, y);
    y += 68;
  }
  ctx.fillStyle = "#666666";
  ctx.font = `400 32px ${FONT}`;
  ctx.fillText(input.museum, PAD, y + 8);

  if (input.stats.length) {
    let x = PAD;
    const sy = H - PAD - 96;
    for (const s of input.stats.slice(0, 3)) {
      ctx.fillStyle = "#111111";
      ctx.font = `700 52px ${FONT}`;
      ctx.fillText(s.value, x, sy);
      ctx.fillStyle = "#666666";
      ctx.font = `400 26px ${FONT}`;
      ctx.fillText(s.label, x, sy + 60);
      x += Math.max(ctx.measureText(s.label).width, 160) + 72;
    }
  }

  try {
    const logo = await loadImage("/brand/amuse-logo.png");
    const lw = 200;
    const lh = (logo.naturalHeight / logo.naturalWidth) * lw;
    ctx.drawImage(logo, W - PAD - lw, H - PAD - lh, lw, lh);
  } catch {
    // wordmark optional on the card
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("export failed"))), "image/png"),
  );
}

/** Device share sheet when it can take files (Instagram etc.); otherwise a download. */
export async function shareOrSave(blob: Blob, filename: string, title: string) {
  const file = new File([blob], filename, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title });
      return "shared" as const;
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return "cancelled" as const;
    }
  }
  saveBlob(blob, filename);
  return "saved" as const;
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
