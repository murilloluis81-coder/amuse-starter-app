const maxEdge = 840;

function createCanvas(width: number, height: number) {
  if (Math.min(width, height) < 64) throw new Error("Image is too small");
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true, alpha: false });
  if (!context) throw new Error("Canvas is unavailable");
  return { canvas, context };
}

export function captureCamera(video: HTMLVideoElement) {
  const scale = Math.max(
    video.clientWidth / video.videoWidth,
    video.clientHeight / video.videoHeight,
  );
  const width = Math.min(video.videoWidth, video.clientWidth / scale);
  const height = Math.min(video.videoHeight, video.clientHeight / scale);
  const { canvas, context } = createCanvas(width, height);
  context.drawImage(
    video,
    (video.videoWidth - width) / 2,
    (video.videoHeight - height) / 2,
    width,
    height,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  return canvas;
}

export async function decodePhoto(file: Blob) {
  if (!file.size || file.size > 24 * 1024 * 1024) throw new Error("Image size is out of range");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { canvas, context } = createCanvas(image.naturalWidth, image.naturalHeight);
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}
