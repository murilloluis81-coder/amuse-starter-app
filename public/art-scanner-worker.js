/* global importScripts, self */
"use strict";

const descriptorBytes = 32;
let engine;

function decode(base64) {
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
}

async function loadEngine(runtimeUrl, indexUrl) {
  const request = fetch(indexUrl).then(async (response) => {
    if (!response.ok) throw new Error("Unable to load references");
    const index = await response.json();
    if (index.version !== 1 || !index.references?.length)
      throw new Error("Unsupported reference index");
    return index.references;
  });
  const initialise = new Promise((resolve, reject) => {
    try {
      importScripts(runtimeUrl);
      // OpenCV exposes a thenable that returns itself. Wrap the loaded value.
      self.cv.then((cv) => resolve({ cv }));
    } catch (error) {
      reject(error);
    }
  });
  const [{ cv }, rows] = await Promise.all([initialise, request]);
  const references = rows.map(([id, width, height, pointData, descriptorData]) => {
    const bytes = decode(descriptorData);
    const encodedPoints = decode(pointData);
    const view = new DataView(encodedPoints.buffer);
    const points = Array.from({ length: encodedPoints.length / 2 }, (_, i) =>
      view.getUint16(i * 2, true),
    );
    const count = bytes.length / descriptorBytes;
    if (!Number.isInteger(count) || count * 2 !== points.length || count < 2) {
      throw new Error("Invalid reference features");
    }
    const descriptors = new cv.Mat(count, descriptorBytes, cv.CV_8U);
    descriptors.data.set(bytes);
    return { id, width, height, points, descriptors };
  });
  return { cv, references };
}

function areaFraction(points, width, height) {
  const xs = points.filter((_, i) => i % 2 === 0);
  const ys = points.filter((_, i) => i % 2 !== 0);
  return (
    ((Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys))) / (width * height)
  );
}

function geometricMatch(cv, matcher, reference, photo) {
  const pairs = new cv.DMatchVectorVector();
  const bestByReferencePoint = new Map();
  try {
    matcher.knnMatch(photo.descriptors, reference.descriptors, pairs, 2);
    for (let i = 0; i < pairs.size(); i += 1) {
      const pair = pairs.get(i);
      try {
        if (pair.size() < 2) continue;
        const best = pair.get(0);
        const next = pair.get(1);
        if (best.distance > 68 || best.distance >= 0.79 * next.distance) continue;
        const prior = bestByReferencePoint.get(best.trainIdx);
        if (!prior || best.distance < prior.distance) bestByReferencePoint.set(best.trainIdx, best);
      } finally {
        pair.delete();
      }
    }
  } finally {
    pairs.delete();
  }
  if (bestByReferencePoint.size < 10) return null;

  const from = [];
  const to = [];
  for (const { trainIdx, queryIdx } of bestByReferencePoint.values()) {
    from.push(reference.points[trainIdx * 2], reference.points[trainIdx * 2 + 1]);
    const point = photo.keypoints.get(queryIdx).pt;
    to.push(point.x, point.y);
  }
  const src = cv.matFromArray(from.length / 2, 1, cv.CV_32FC2, from);
  const dest = cv.matFromArray(to.length / 2, 1, cv.CV_32FC2, to);
  const mask = new cv.Mat();
  try {
    const transform = cv.findHomography(src, dest, cv.RANSAC, 4, mask, 1200, 0.995);
    const hasTransform = !transform.empty();
    transform.delete();
    if (!hasTransform) return null;

    const refInliers = [];
    const photoInliers = [];
    mask.data.forEach((value, i) => {
      if (!value) return;
      refInliers.push(from[i * 2], from[i * 2 + 1]);
      photoInliers.push(to[i * 2], to[i * 2 + 1]);
    });
    const inliers = refInliers.length / 2;
    const agreement = inliers / bestByReferencePoint.size;
    if (inliers < 10 || agreement < 0.32) return null;

    const refArea = areaFraction(refInliers, reference.width, reference.height);
    const photoArea = areaFraction(photoInliers, photo.width, photo.height);
    if (refArea < 0.018 || photoArea < 0.009) return null;
    return {
      id: reference.id,
      score: inliers * Math.sqrt(agreement),
      strong: inliers >= 21 && agreement >= 0.44 && refArea >= 0.055 && photoArea >= 0.025,
    };
  } finally {
    src.delete();
    dest.delete();
    mask.delete();
  }
}

function matchImage({ cv, references }, image) {
  const width = image.cols;
  const height = image.rows;
  const normalised = new cv.Mat();
  const mask = new cv.Mat();
  const descriptors = new cv.Mat();
  const keypoints = new cv.KeyPointVector();
  const orb = new cv.ORB(1600);
  const matcher = new cv.BFMatcher(cv.NORM_HAMMING, false);
  try {
    cv.equalizeHist(image, normalised);
    orb.detectAndCompute(normalised, mask, keypoints, descriptors);
    if (descriptors.rows < 10) return { status: "unmatched" };
    const ranked = references
      .map((reference) =>
        geometricMatch(cv, matcher, reference, { descriptors, keypoints, width, height }),
      )
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);
    const [best, second] = ranked;
    if (!best) return { status: "unmatched" };
    if (
      best.strong &&
      (!second || (best.score >= second.score * 1.55 && best.score - second.score >= 7))
    ) {
      return { status: "matched", ids: [best.id] };
    }
    return { status: "possible", ids: ranked.slice(0, 3).map((match) => match.id) };
  } finally {
    [normalised, mask, descriptors, keypoints, orb, matcher].forEach((object) => object.delete());
  }
}

function identify(loaded, { rgba, width, height }) {
  const { cv } = loaded;
  const pixels = new cv.Mat(height, width, cv.CV_8UC4);
  const grey = new cv.Mat();
  try {
    pixels.data.set(new Uint8ClampedArray(rgba));
    cv.cvtColor(pixels, grey, cv.COLOR_RGBA2GRAY);
    const result = matchImage(loaded, grey);
    if (result.status !== "unmatched" || Math.min(width, height) < 160) return result;

    // Retry near the framing guides when wall or frame edges dominated the full photo.
    const x = Math.round(width * 0.115);
    const y = Math.round(height * 0.115);
    const centre = grey.roi(new cv.Rect(x, y, width - x * 2, height - y * 2));
    const zoomed = new cv.Mat();
    try {
      cv.resize(centre, zoomed, new cv.Size(width, height), 0, 0, cv.INTER_LINEAR);
      return matchImage(loaded, zoomed);
    } finally {
      centre.delete();
      zoomed.delete();
    }
  } finally {
    pixels.delete();
    grey.delete();
  }
}

self.onmessage = async ({ data }) => {
  try {
    engine ??= loadEngine(data.runtimeUrl, data.indexUrl);
    const loaded = await engine;
    self.postMessage(identify(loaded, data));
  } catch {
    self.postMessage({ status: "error" });
  }
};
