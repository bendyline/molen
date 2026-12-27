import { createHash } from 'node:crypto';
import { matchesEvidenceText } from '../../worldgen/scripts/evidence-text-hash.mjs';

// Only retained previews belong in the portable inventory. The capture reports
// list individual views, including local shots that won't exist on a fresh checkout.
export function retainedPreviews(entries) {
  return entries
    .filter(
      (entry) =>
        entry.isFile() &&
        /^(?:[\w-]+-preview|preview|native-water-supplement)\.(?:png|webp|jpe?g)$/i.test(
          entry.name,
        ),
    )
    .map((entry) => entry.name)
    .sort();
}

export function supplementPath(path) {
  return path.replace(/^(medium-fi|shots)\//, '$1/supplement/');
}

// A supplement is a separate inspection of the current model. Keep the original
// approval and report intact, including the exact set of views they covered.
export function currentSupplement({
  supplement,
  reviewBytes,
  source,
  runtime,
  sidecar,
  inputHash,
}) {
  if (!supplement || !reviewBytes || !source || !runtime || !sidecar || !inputHash) return;
  const digest = (bytes) => `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
  if (
    supplement.format !== 'molen/structure-review-supplement@1' ||
    !matchesEvidenceText(reviewBytes, supplement.originalReviewHash) ||
    supplement.inputHash !== inputHash ||
    supplement.assetId !== sidecar.id ||
    supplement.sourceHash !== sidecar.sourceHash ||
    supplement.sourceHash !== digest(source) ||
    supplement.runtimeHash !== sidecar.hash ||
    supplement.runtimeHash !== digest(runtime) ||
    !supplement.reviewedBy?.trim() ||
    !supplement.reviewedOn
  )
    return;
  return supplement;
}

// Call only after verifying the report against the review's captureReportHash.
// Bulk captures are local scratch. A retained preview must still exist, and
// any image that is present must match the digest in the inspected report.
export async function reviewedFramesMatch(review, frames, readImage, allowMissingLocal = true) {
  const inspected = review?.inspectedFrames;
  if (
    review?.status !== 'passed' ||
    !Array.isArray(inspected) ||
    !inspected.length ||
    !Array.isArray(frames)
  )
    return false;
  for (const path of inspected) {
    if (typeof path !== 'string') return false;
    const local = /^(?:shots|medium-fi)\/(?:[\w-]+\/)*[\w.-]+\.png$/.test(path);
    if (!local && path !== 'preview.png' && path !== 'site-preview.png') return false;
    const matches = frames.filter((frame) => frame?.path === path);
    if (matches.length !== 1) return false;
    const expected = matches[0].hash;
    if (typeof expected !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(expected)) return false;
    const image = await readImage(path);
    if (image === undefined && local && allowMissingLocal) continue;
    if (!image || `sha256:${createHash('sha256').update(image).digest('hex')}` !== expected)
      return false;
  }
  return true;
}
