import runtimeUrl from "@techstark/opencv-js/dist/opencv.js?url";

export type ScanMatch =
  { status: "matched" | "possible"; ids: string[] } | { status: "unmatched" | "error" };

export function askScanner(worker: Worker, canvas: HTMLCanvasElement, signal: AbortSignal) {
  const { width, height } = canvas;
  const pixels = canvas.getContext("2d")?.getImageData(0, 0, width, height);
  if (!pixels) throw new Error("Image pixels are unavailable");
  return new Promise<ScanMatch>((resolve, reject) => {
    const timeout = window.setTimeout(() => finish(), 35_000);
    const onMessage = (event: MessageEvent<ScanMatch>) => finish(event.data);
    const onFailure = () => finish();
    function finish(result?: ScanMatch) {
      window.clearTimeout(timeout);
      signal.removeEventListener("abort", onFailure);
      worker.removeEventListener("message", onMessage);
      worker.removeEventListener("error", onFailure);
      worker.removeEventListener("messageerror", onFailure);
      if (result && result.status !== "error") resolve(result);
      else reject(new Error("Scan interrupted"));
    }
    if (signal.aborted) {
      finish();
      return;
    }
    signal.addEventListener("abort", onFailure, { once: true });
    worker.addEventListener("message", onMessage);
    worker.addEventListener("error", onFailure);
    worker.addEventListener("messageerror", onFailure);
    try {
      const rgba = pixels.data.buffer;
      worker.postMessage(
        {
          rgba,
          width,
          height,
          runtimeUrl: new URL(runtimeUrl, window.location.href).href,
          indexUrl: new URL("/art-scanner-index.json", window.location.href).href,
        },
        [rgba],
      );
    } catch {
      finish();
    }
  });
}
