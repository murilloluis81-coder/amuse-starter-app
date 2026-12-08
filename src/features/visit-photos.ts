/**
 * Photos the visitor adds when finishing a visit. Downscaled on the device (max 1080px JPEG)
 * and kept in this browser tab's session storage, so they survive moving from the review to
 * the post composer (and a reload) without ever being uploaded.
 */
const KEY = (visitId: string) => `amuse-photos-v1:${visitId}`;
export const MAX_PHOTOS = 6;

export function loadPhotos(visitId: string): string[] {
  try {
    const raw = sessionStorage.getItem(KEY(visitId));
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function savePhotos(visitId: string, photos: string[]): boolean {
  try {
    sessionStorage.setItem(KEY(visitId), JSON.stringify(photos.slice(0, MAX_PHOTOS)));
    return true;
  } catch {
    return false; // storage full or blocked: photos still work for this page
  }
}

/** Resize a picked file to a JPEG data URL (longest side 1080px). */
export function downscale(file: File, maxSide = 1080, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("no canvas"));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable image"));
    };
    img.src = url;
  });
}
