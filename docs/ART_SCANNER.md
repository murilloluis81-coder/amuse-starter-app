# Art Scanner for amuse

The **Scan** tab opens a live view with framing guides and a shutter. The visitor can also choose a photo or try the included Las Meninas sample. The sample uses the same matcher as a camera capture.

## Add it to the existing Lovable project

1. Unzip the update and merge its `src/`, `public/` and `scripts/` folders into the corresponding folders in the existing amuse project. The update includes the 54 reference images and the Madrid image manifest from the previous package.
2. Merge `package.json` and `bun.lock` with the project. This update adds the pinned `@techstark/opencv-js` dependency. If the project has changed since the 8 December export, merge the changes into the current files. TanStack regenerates `src/routeTree.gen.ts` at build time.
3. Apply the files to the repository connected to your Lovable project, then open its preview. Use **Scan → Try a sample photo** to test image recognition and the result without a camera. On a phone, open the HTTPS preview in its own tab and tap **Enable camera**. A preview embedded in an iframe can restrict camera access.
4. To check the upload path, choose a photo of a supported artwork. Uncertain matches need confirmation. The catalogue search can open any of the 88 Madrid records regardless of image coverage.

[Lovable’s GitHub sync documentation](https://docs.lovable.dev/integrations/github)

## Artwork guides

Las Meninas includes the Spanish Baroque label, the story from the brief, the mirror, painter and princess details, three answered companion prompts, and sources. The other results use the matched artwork’s catalogue information and looking prompts.

All 54 scanner references have two dedicated narrations, one in English and one in Spanish. The app’s **EN** and **ES** controls select the matching track and transcript. The recordings are bundled in `public/audioguides/` and their artwork IDs, transcripts and measured durations are in `src/data/madrid/audioguides.json`. The app uses the visitor’s reading pace preference for playback. Catalogue results outside the 54 works use the original browser-narrated description. Some catalogue descriptions are in English, and the Spanish result identifies them.

The narrations were synthesized with Piper using LibriTTS-R for English and the Spanish Harvard Corpus for Spanish. [English model card and attribution](https://huggingface.co/rhasspy/piper-voices/raw/main/en/en_US/libritts_r/medium/MODEL_CARD) · [Spanish model card and attribution](https://huggingface.co/rhasspy/piper-voices/raw/main/es/es_ES/sharvard/medium/MODEL_CARD)

The companion uses the app’s existing guide configuration for free-form questions. Matching works without an API key. Frames and uploaded photos are processed in the browser and are discarded when the scan leaves the screen.

## Update the reference set

Reference records live in `src/data/madrid/artwork-images.json`. Add a local photo and its credit, licence, pixel dimensions and artwork ID for each new usable reference. After changing the ready set or a photo, regenerate the index and commit it with the image and manifest.

```sh
python3 -m pip install opencv-python-headless
python3 scripts/build_art_scan_index.py
```

The matcher uses local visual features and checks that corresponding points agree geometrically. Photos of objects or site views can require confirmation. Clear gallery photos and multiple viewing angles remain important for field testing.
