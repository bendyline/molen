import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { reviewedNativeWater } from '../scripts/reviewed-native-water.mjs';

const hash = (bytes) => `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
const fixture = () => {
  const anchor = [1, 2];
  const lakeIds = [80, 81];
  const mapBytes = JSON.stringify({
    anchor,
    rockslide: { id: 100 },
    lakes: lakeIds.map((id, i) => ({
      id,
      stageMeters: 12 - i,
      rings: [
        [
          [
            [0, 0],
            [1, 0],
            [1, 1],
          ],
        ],
      ],
    })),
  });
  const waterFeatures = [
    { id: 80, split: { anchor, heading: 0, negativeZ: 12, positiveZ: 11 } },
    { id: 81, elevation: 11 },
    {
      id: 82,
      exclude: [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
    },
    { id: -1, join: 80 },
    { id: -2, join: 81 },
  ];
  const probes = [80, 80, 80, 81, 81, 81].map((featureId) => ({ surface: 'water', featureId }));
  probes.push({ surface: 'landform' }, { surface: 'landform' });
  const previewBytes = Buffer.from('native terrain');
  const views = Object.fromEntries(
    ['overview', 'west', 'east', 'dam', 'away', 'return'].map((name) => [
      name,
      {
        failedTiles: 0,
        maxLevel: 15,
        waterMeshes: name === 'away' ? 0 : 2,
        ground: probes.map(() => 14),
        waterHits: probes.map((p) =>
          name === 'away' || p.surface !== 'water' ? [] : [p.featureId === 80 ? 12 : 11],
        ),
      },
    ]),
  );
  const hashes = (features) =>
    Object.fromEntries(features.map((f) => [f.id, hash(JSON.stringify(f))]));
  const qa = {
    inputHash: 'input',
    nativeWaterReview: {
      status: 'passed',
      inputHash: 'input',
      viewer: 'mountEarthView',
      featureArchive: 'map',
      mapGeometryHash: hash(mapBytes),
      previewHash: hash(previewBytes),
      probes,
      views,
      waterFeatureHashes: hashes(waterFeatures.slice(0, 2)),
      shorelineFeatureHashes: hashes(waterFeatures.slice(2)),
      generalizedFeatureId: 82,
      splitFeatureId: 80,
      splitStages: { negativeZ: 12, positiveZ: 11 },
    },
  };
  const spec = {
    sourceFacts: { rockslideMapId: 100 },
    geographicProposal: {
      source: 'map',
      status: 'native-terrain-and-hydrology',
      anchor,
      heading: 0,
      lakeIds,
    },
  };
  return { qa, spec, anchor, waterFeatures, previewBytes, mapBytes };
};
it('validates both basin stages from a split feature with mounted views', () => {
  const f = fixture();
  expect(reviewedNativeWater(f)?.lakes.map((x) => x.elevationMeters)).toEqual([12, 11]);
  f.qa.nativeWaterReview.splitStages.positiveZ = 12;
  expect(reviewedNativeWater(f)).toBeUndefined();
});
it('rejects stale split hashes, swapped hits, inundated rock and stale water after unload', () => {
  for (const change of [
    (f) => {
      f.waterFeatures[0].split.heading = 0.5;
    },
    (f) => {
      f.qa.nativeWaterReview.views.west.waterHits[4] = [12];
    },
    (f) => {
      f.qa.nativeWaterReview.views.dam.waterHits[7] = [11];
    },
    (f) => {
      f.qa.nativeWaterReview.views.away.waterHits[0] = [12];
    },
    (f) => {
      f.qa.nativeWaterReview.views.east.maxLevel = 13;
    },
  ]) {
    const f = fixture();
    change(f);
    expect(reviewedNativeWater(f)).toBeUndefined();
  }
});
