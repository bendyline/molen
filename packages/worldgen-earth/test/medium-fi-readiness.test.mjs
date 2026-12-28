import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { EARTH_EXPOSURE, EARTH_TONE_MAPPING } from '../../earth/src/client/look.ts';
import { hashEvidenceText } from '../../worldgen/scripts/evidence-text-hash.mjs';
import { reviewedMediumFi } from '../scripts/medium-fi-readiness.mjs';
import {
  currentSupplement,
  retainedPreviews,
  reviewedFramesMatch,
  supplementPath,
} from '../scripts/reviewed-frames.mjs';

const image = Buffer.from('fixture pixels');
const imageHash = `sha256:${createHash('sha256').update(image).digest('hex')}`;

it('keeps the preview inventory stable across local capture runs', () => {
  const file = (name) => ({ name, isFile: () => true });
  const saved = ['native-water-supplement.jpg', 'preview.png', 'site-preview.webp'];
  const entries = saved.map(file);
  expect(retainedPreviews(entries)).toEqual(saved);
  expect(
    retainedPreviews([
      { name: 'shots', isFile: () => false },
      file('terrain-review.height.png'),
      file('angle-0.png'),
      ...entries.reverse(),
    ]),
  ).toEqual(saved);
  expect(supplementPath('shots/shared/angle.png')).toBe('shots/supplement/shared/angle.png');
  expect(supplementPath('medium-fi/view.png')).toBe('medium-fi/supplement/view.png');
  expect(supplementPath('preview.png')).toBe('preview.png');
});

it('binds a supplemental inspection to the original review and the actual current asset', () => {
  const reviewBytes = Buffer.from('{"visualReview":{"status":"passed"}}\n');
  const supplement = {
    format: 'molen/structure-review-supplement@1',
    originalReviewHash: hashEvidenceText(reviewBytes),
    reviewedBy: 'reviewer',
    reviewedOn: '2026-12-26',
    assetId: 'model',
    inputHash: 'input',
    runtimeHash: imageHash,
    sourceHash: imageHash,
  };
  const input = {
    supplement,
    reviewBytes,
    source: image,
    runtime: image,
    inputHash: 'input',
    sidecar: { id: 'model', sourceHash: imageHash, hash: imageHash },
  };
  expect(currentSupplement(input)).toBe(supplement);
  for (const change of [
    { reviewBytes: Buffer.from('{}') },
    { source: Buffer.from('changed') },
    { runtime: Buffer.from('changed') },
    { inputHash: 'new' },
    { sidecar: { ...input.sidecar, id: 'different' } },
    { supplement: { ...supplement, reviewedBy: '' } },
  ])
    expect(currentSupplement({ ...input, ...change })).toBeUndefined();
});

it('requires the complete checklist even for an independently signed supplement', async () => {
  const original = fixture();
  original.qa.mediumFiReview.inspectedFrames.length = 1;
  expect(await reviewedMediumFi(original)).toBe(false);
  const extra = fixture();
  expect(await reviewedMediumFi(extra)).toBe(true);
  expect(original.qa.mediumFiReview.inspectedFrames).toHaveLength(1);
  extra.qa.mediumFiReview.inspectedFrames.pop();
  expect(await reviewedMediumFi(extra)).toBe(false);
});

it('retains signed-off local captures only with a matching report and complete digests', async () => {
  const readImage = async () => undefined;
  const input = { ...fixture(), readImage };
  expect(await reviewedMediumFi(input)).toBe(true);
  expect(await reviewedMediumFi({ ...input, reportBytes: undefined })).toBe(false);
  const altered = fixture((r) => {
    r.frames[0].hash = `sha256:${'a'.repeat(64)}`;
  });
  expect(await reviewedMediumFi({ ...input, reportBytes: altered.reportBytes })).toBe(false);
  for (const change of [
    (r) => {
      delete r.frames[0].hash;
    },
    (r) => {
      r.frames[0].hash = 'sha256:bad';
    },
    (r) => r.frames.push(r.frames[0]),
  ])
    expect(await reviewedMediumFi({ ...fixture(change), readImage })).toBe(false);
});

it('requires retained previews and checks local shots whenever present', async () => {
  const path = 'shots/shared/placement.png';
  const review = { status: 'passed', inspectedFrames: ['preview.png', path] };
  const frames = review.inspectedFrames.map((p) => ({ path: p, hash: imageHash }));
  const previewOnly = async (p) => (p === 'preview.png' ? image : undefined);
  expect(await reviewedFramesMatch(review, frames, previewOnly)).toBe(true);
  const site = 'site-preview.png';
  const siteReview = { ...review, inspectedFrames: [site] };
  const siteFrames = [{ path: site, hash: imageHash }];
  expect(await reviewedFramesMatch(siteReview, siteFrames, async () => image)).toBe(true);
  expect(await reviewedFramesMatch(siteReview, siteFrames, previewOnly)).toBe(false);
  expect(await reviewedFramesMatch(review, frames, async () => undefined)).toBe(false);
  expect(
    await reviewedFramesMatch(review, frames, async (p) =>
      p === path ? Buffer.from('changed') : image,
    ),
  ).toBe(false);
  expect(await reviewedFramesMatch({ ...review, status: 'pending' }, frames, previewOnly)).toBe(
    false,
  );
  expect(await reviewedFramesMatch(review, frames.slice(0, 1), previewOnly)).toBe(false);
  const escaped = 'shots/../missing.png';
  expect(
    await reviewedFramesMatch(
      { ...review, inspectedFrames: [escaped] },
      [{ path: escaped, hash: imageHash }],
      previewOnly,
    ),
  ).toBe(false);
});
function fixture(edit = () => {}) {
  const levels = ['skyline', 'district', 'street', 'closeup'].map((name) => ({
    name,
    hash: name,
    triangles: 500,
    drawCalls: 4,
  }));
  const frames = [];
  for (const distance of ['street', 'block', 'skyline'])
    for (const time of ['noon', 'late'])
      for (const mode of ['economy', 'high'])
        frames.push({
          path: `medium-fi/${distance}-${time}-${mode}.png`,
          hash: imageHash,
          state: { distance, time, mode },
        });
  for (const name of ['silhouette', ...levels.map((l) => `transition-${l.name}`)])
    frames.push({ path: `medium-fi/${name}.png`, hash: imageHash });
  const report = {
    assetId: 'model',
    sourceHash: 'source',
    runtimeHash: 'runtime',
    rig: { toneMapping: 'neutral', exposure: 1 },
    errors: [],
    runtimeLods: levels,
    frames,
  };
  edit(report);
  const reportBytes = Buffer.from(JSON.stringify(report));
  return {
    qa: {
      sourceHash: 'source',
      mediumFiReview: {
        status: 'passed',
        captureReportHash: hashEvidenceText(reportBytes),
        inspectedFrames: report.frames.map((f) => f.path),
      },
    },
    reportBytes,
    sidecar: { id: 'model', hash: 'runtime', runtimeLods: { levels } },
    readImage: async () => image,
  };
}
it('accepts inspected, current medium-fi evidence', async () => {
  expect(await reviewedMediumFi(fixture())).toBe(true);
  expect(
    await reviewedMediumFi(
      fixture((r) => {
        r.rig = { toneMapping: 'aces', exposure: 1.05 };
      }),
    ),
  ).toBe(true);
});
it('accepts the current Earth rig and rejects a mismatched exposure', async () => {
  const current = (report) => {
    report.rig = { toneMapping: EARTH_TONE_MAPPING, exposure: EARTH_EXPOSURE };
  };
  expect(await reviewedMediumFi(fixture(current))).toBe(true);
  expect(
    await reviewedMediumFi(
      fixture((report) => {
        current(report);
        report.rig.exposure += 0.1;
      }),
    ),
  ).toBe(false);
});
it('requires per-frame asset and byte identity for version 2 captures', async () => {
  const v2 = (r) => {
    r.captureVersion = 2;
    r.renderedAsset = { assetId: 'model', runtimeHash: 'runtime' };
    for (const f of r.frames)
      f.state = {
        ...f.state,
        assetId: 'model',
        runtimeHash: 'runtime',
        level: 'street',
        lodHash: 'street',
      };
  };
  expect(await reviewedMediumFi(fixture(v2))).toBe(true);
  for (const change of [
    (r) => {
      r.frames[0].state.assetId = 'other';
    },
    (r) => {
      r.frames[0].state.runtimeHash = 'stale';
    },
    (r) => {
      r.frames[0].state.lodHash = 'stale';
    },
    (r) => {
      delete r.frames[0].state;
    },
    (r) => {
      r.renderedAsset.assetId = 'other';
    },
    (r) => {
      r.captureVersion = 3;
    },
  ])
    expect(
      await reviewedMediumFi(
        fixture((r) => {
          v2(r);
          change(r);
        }),
      ),
    ).toBe(false);
});
it('rejects stale shipped LODs and changed image bytes', async () => {
  const input = fixture();
  input.sidecar.runtimeLods.levels = structuredClone(input.sidecar.runtimeLods.levels);
  input.sidecar.runtimeLods.levels[1].hash = 'changed';
  expect(await reviewedMediumFi(input)).toBe(false);
  expect(
    await reviewedMediumFi({ ...fixture(), readImage: async () => Buffer.from('changed pixels') }),
  ).toBe(false);
});
it('rejects missing mode coverage, over-budget levels and wrong tone mapping', async () => {
  for (const edit of [
    (r) => r.frames.shift(),
    (r) => {
      r.runtimeLods[0].triangles = 1001;
    },
    (r) => {
      r.rig.toneMapping = 'aces';
    },
  ])
    expect(await reviewedMediumFi(fixture(edit))).toBe(false);
});
it('rejects unreviewed reports and traversal paths', async () => {
  const input = fixture();
  input.qa.mediumFiReview.status = 'pending';
  expect(await reviewedMediumFi(input)).toBe(false);
  expect(
    await reviewedMediumFi(
      fixture((r) => r.frames.push({ path: '../outside.png', hash: imageHash })),
    ),
  ).toBe(false);
});
