import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageSwitch } from "@/components/amuse/language-switch";
import { getAudioguide } from "@/data/madrid/audioguides";
import { madridArtworkReferences } from "@/data/madrid/artwork-references";
import { Route as ArtworkRoute } from "@/routes/artworks/$artworkId";
import { Route } from "@/routes/scan";
import { captureCamera } from "@/scanner/scan-image";
import { askScanner } from "@/scanner/scan-worker";
import { guideService } from "@/services";
import { DemoProvider } from "@/state/demo-store";

vi.mock("@/scanner/scan-worker", () => ({ askScanner: vi.fn() }));
vi.mock("@/scanner/scan-image", () => ({
  captureCamera: vi.fn(() => ({ toDataURL: () => "data:image/jpeg;base64,AA==" })),
  decodePhoto: vi.fn(() => ({ toDataURL: () => "data:image/jpeg;base64,AA==" })),
}));

const terminate = vi.fn();
const stopTrack = vi.fn();
const requestCamera = vi.fn();

// The scanner reads ?artworkId= and can open visit stops, so it renders inside a memory router.
function renderScanner(initialPath = "/scan") {
  const root = createRootRoute({
    component: () => (
      <DemoProvider>
        <LanguageSwitch />
        <Outlet />
      </DemoProvider>
    ),
  });
  const scan = createRoute({
    getParentRoute: () => root,
    path: "/scan",
    validateSearch: Route.options.validateSearch!,
    component: Route.options.component!,
  });
  const artwork = createRoute({
    getParentRoute: () => root,
    path: "/artworks/$artworkId",
    component: ArtworkRoute.options.component!,
  });
  const router = createRouter({
    routeTree: root.addChildren([scan, artwork]),
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  });
  return render(<RouterProvider router={router} />);
}

async function startCamera(view: ReturnType<typeof renderScanner>) {
  fireEvent.click(await screen.findByRole("button", { name: "Enable camera" }));
  const capture = await screen.findByRole("button", { name: "Scan artwork" });
  fireEvent.loadedData(view.container.querySelector("video")!);
  await waitFor(() => expect(capture).toBeEnabled());
  return capture;
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.stubGlobal(
    "Worker",
    class {
      terminate = terminate;
    },
  );
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const track = { stop: stopTrack, addEventListener: vi.fn() };
  requestCamera.mockResolvedValue({
    getTracks: () => [track],
    getVideoTracks: () => [track],
  });
  const original = Object.getOwnPropertyDescriptor(navigator, "mediaDevices");
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia: requestCamera },
  });
  return () =>
    original
      ? Object.defineProperty(navigator, "mediaDevices", original)
      : Reflect.deleteProperty(navigator, "mediaDevices");
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Art Scanner", () => {
  it("offers the same companion on a catalogue artwork outside Opera Gallery", async () => {
    renderScanner("/artworks/mad-5349304%3Aguernica");
    expect(await screen.findByRole("heading", { name: "Guernica" })).toBeVisible();
    expect(screen.getByRole("textbox", { name: "Ask a question" })).toBeVisible();
  });

  it("uses the rear camera, releases the stream on capture, and opens the matched guide", async () => {
    vi.mocked(askScanner).mockResolvedValue({ status: "matched", ids: ["mad-2058:las-meninas"] });
    vi.spyOn(guideService, "ask").mockRejectedValueOnce(new Error("Guide unavailable"));
    const view = renderScanner();
    fireEvent.click(await startCamera(view));
    expect(requestCamera).toHaveBeenCalledWith(
      expect.objectContaining({
        audio: false,
        video: expect.objectContaining({ facingMode: { ideal: "environment" } }),
      }),
    );
    expect(captureCamera).toHaveBeenCalled();
    expect(stopTrack).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole("heading", { name: "Las Meninas" })).toBeVisible();
    expect(screen.getByText("Artwork identified")).toBeVisible();
    expect(terminate).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "The mirror" }));
    expect(screen.getByText(/Find the two pale faces/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Why is the mirror so important?" }));
    expect(await screen.findByText(/It brings Philip IV and Mariana/)).toBeVisible();
    expect(screen.getByText("Your personalised audioguide · 2 min")).toBeVisible();
    expect(view.container.querySelector("audio")).toHaveAttribute("src", "/audioguides/las-meninas-en.mp3");
  });

  it("sends scanner suggestions and typed follow-ups to the live guide for the matched artwork", async () => {
    vi.mocked(askScanner).mockResolvedValue({ status: "matched", ids: ["mad-2058:las-meninas"] });
    const ask = vi.spyOn(guideService, "ask").mockResolvedValue({
      status: "answered",
      answerText: "The mirror shows the royal couple.",
      sourceIds: [],
      sample: false,
      mode: "web",
      webResearch: {
        sources: [{ title: "Museum catalogue", url: "https://museum.example/las-meninas" }],
        suggestions: [
          {
            title: "Las Meninas mirror",
            url: "https://www.google.com/search?q=Las+Meninas+mirror",
          },
        ],
      },
    });
    const view = renderScanner();
    fireEvent.click(await startCamera(view));
    const label = "Why is the mirror so important?";
    fireEvent.click(await screen.findByRole("button", { name: label }));
    const answer = await screen.findByText("The mirror shows the royal couple.");
    expect(answer).toBeVisible();
    expect(screen.getByText("Researched with Google Search")).toBeVisible();
    expect(screen.getByRole("link", { name: "Museum catalogue" })).toHaveAttribute(
      "href",
      "https://museum.example/las-meninas",
    );
    expect(screen.getByRole("link", { name: "Las Meninas mirror" })).toHaveAttribute(
      "href",
      "https://www.google.com/search?q=Las+Meninas+mirror",
    );
    expect(ask).toHaveBeenLastCalledWith(
      expect.objectContaining({ artworkId: "mad-2058:las-meninas", question: { text: label } }),
    );

    const followUp = "Who is in it?";
    fireEvent.change(screen.getByRole("textbox"), { target: { value: followUp } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() =>
      expect(ask).toHaveBeenLastCalledWith(
        expect.objectContaining({
          artworkId: "mad-2058:las-meninas",
          question: { text: followUp },
          history: [{ question: label, answer: answer.textContent }],
        }),
      ),
    );
  });

  it("uses the recording and matching transcript in both languages for another artwork", async () => {
    vi.mocked(askScanner).mockResolvedValue({
      status: "matched",
      ids: ["mad-2053:witches-sabbath"],
    });
    const view = renderScanner();
    fireEvent.click(await startCamera(view));
    const play = await screen.findByRole("button", { name: "Listen to the story" });
    const english = view.container.querySelector("audio")!;
    expect(english).toHaveAttribute("src", "/audioguides/witches-sabbath-en.mp3");
    fireEvent.click(play);
    expect(HTMLMediaElement.prototype.play).toHaveBeenLastCalledWith();
    fireEvent.playing(english);
    expect(screen.getByRole("button", { name: "Pause" })).toBeVisible();

    vi.spyOn(english, "paused", "get").mockReturnValue(false);
    const pause = vi.spyOn(english, "pause").mockImplementation(() => {});
    fireEvent.click(screen.getByRole("button", { name: "Español" }));
    await screen.findByRole("button", { name: "Escucha la historia" });
    expect(pause).toHaveBeenCalledOnce();
    expect(view.container.querySelector("audio")).toHaveAttribute("src", "/audioguides/witches-sabbath-es.mp3");
    fireEvent.click(screen.getByText("Leer la transcripción", { exact: true }));
    expect(screen.getByText(/Deja que tus ojos se acostumbren/)).toBeVisible();
  });

  it("provides a full-length recording and transcript in each language for all scan references", () => {
    const ready = Object.entries(madridArtworkReferences).filter(([, reference]) => reference?.status === "ready");
    expect(ready).toHaveLength(54);
    for (const [id] of ready) {
      for (const lang of ["en", "es"] as const) {
        const track = getAudioguide(id, lang)!;
        expect(track.url.endsWith(`-${lang}.mp3`)).toBe(true);
        expect(track.seconds).toBeGreaterThanOrEqual(60);
        expect(track.seconds).toBeLessThanOrEqual(120);
        expect(track.paragraphs.join(" ").split(/\s+/).length).toBeGreaterThan(110);
      }
    }
  });

  it("requires confirmation for an uncertain score and can restart from the result", async () => {
    vi.mocked(askScanner).mockResolvedValue({ status: "possible", ids: ["mad-2099:grand-canal"] });
    const view = renderScanner();
    fireEvent.click(await startCamera(view));
    expect(await screen.findByRole("heading", { name: "Does this look like your artwork?" })).toBeVisible();
    expect(screen.queryByText("Artwork identified")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /The Grand Canal/ }));
    expect(await screen.findByText("Match confirmed")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Scan another artwork" }));
    expect(await screen.findByRole("button", { name: "Enable camera" })).toBeEnabled();
  });

  it("supports catalogue search after a failed scan without claiming recognition", async () => {
    vi.mocked(askScanner).mockResolvedValue({ status: "unmatched" });
    const view = renderScanner();
    fireEvent.click(await startCamera(view));
    expect(await screen.findByRole("heading", { name: "No confident match" })).toBeVisible();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search the catalogue" }), {
      target: { value: "guernica" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Guernica Pablo Picasso/ }));
    expect(await screen.findByRole("heading", { name: "Guernica" })).toBeVisible();
    expect(screen.getByText("From the catalogue")).toBeVisible();
    expect(screen.queryByText("Artwork identified")).not.toBeInTheDocument();
  });
});
