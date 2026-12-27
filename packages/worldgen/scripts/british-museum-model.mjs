/** 'british_museum': British Museum wings, Ionic colonnade and Great Court lattice. */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { cross, normalFor } from './authored-structure-mesh.mjs';
import { buildBritishMuseum } from './british-museum-geometry.mjs';
import { layered } from './layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['roof'];

const source = new URL(
    '../../../content/worldgen/source/places/gc/gcp/british_museum/',
    import.meta.url,
  ),
  read = (n) => JSON.parse(readFileSync(new URL(n, source), 'utf8')),
  frame = read('map-frame.json'),
  r = frame.reconstruction,
  scope = read('review-scope.json'),
  means = read('surface-means.json');
const linear = (hex) =>
    hex.match(/../g).map((s) => {
      const v = parseInt(s, 16) / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }),
  palette = {
    stone: linear('ddd6c6'),
    paving: linear('c8c3b7'),
    brick: linear('b1a68d'),
    modern: linear('c5c9c7'),
    metal: linear('ccd3cf'),
    roof: linear('aeb7b4'),
    slate: linear('687477'),
    dome: linear('b3c7b3'),
    glass: [1, 1, 1],
    clearGlass: linear('a5c1bc'),
    dark: linear('52616a'),
  };

function build(out, detail) {
  const emit = (role, points, target) => {
    // At skyline detail the simplified west wing's brick wall extends to
    // the footing. Its long outer face already covers this paving skirt.
    if (
      detail === 0 &&
      role === 'paving' &&
      target[1] === 0 &&
      [
        [-102.39, -43.86],
        [-64.86, -68.2],
      ].every(([x, z]) => points.some(([px, , pz]) => Math.hypot(px - x, pz - z) < 0.1))
    )
      return;
    let ps = points.map((p) => p.map(Math.fround));
    const first = ps
      .slice(2)
      .map((p, i) => normalFor(ps[0], ps[i + 1], p))
      .find((n) => Math.hypot(...n) > 0.5);
    if (!first) return;
    if (first.reduce((n, v, k) => n + v * target[k], 0) < 0) ps = ps.toReversed();
    const tint = palette[role],
      color = detail === 0 ? tint.map((v, k) => v * (means[role]?.[k] ?? 1)) : tint;
    for (let i = 1; i < ps.length - 1; i++) {
      const t = [ps[0], ps[i], ps[i + 1]];
      if (
        Math.hypot(
          ...cross(
            t[1].map((v, k) => v - t[0][k]),
            t[2].map((v, k) => v - t[0][k]),
          ),
        ) < 1e-7
      )
        continue;
      out.addTriangle(
        role,
        'palette:#ffffff',
        t,
        normalFor(...t),
        t.map((p) =>
          Math.abs(target[1]) > 0.5
            ? [p[0], p[2]]
            : Math.abs(target[0]) > Math.abs(target[2])
              ? [p[2], p[1]]
              : [p[0], p[1]],
        ),
        color,
      );
    }
  };
  buildBritishMuseum(emit, detail, r);
}
export const buildBritishSkyline = layered((o) => build(o, 0), { over: LAYERS }),
  buildBritishDistrict = layered((o) => build(o, 1), { over: LAYERS }),
  buildBritishStreet = layered((o) => build(o, 2), { over: LAYERS }),
  buildBritishCloseup = layered((o) => build(o, 3), { over: LAYERS });
export const britishStudy = {
  id: 'british_museum',
  key: 'british_museum',
  title: 'British Museum',
  category: 'museum',
  wikidataId: 'Q6373',
  generationCommand: 'node packages/worldgen/scripts/generate-additional-landmarks.mjs',
  mapFrame: 'map-frame.json',
  fidelityTarget: 'medium-fi',
  build: buildBritishCloseup,
  surfaceOverrides: scope.surfaceOverrides,
  brief: r.scope,
  reconstruction: r,
  sourceFacts: { horizontalBasis: r.identityBasis, architecturalHeights: r.heightBasis },
  scaleBasis: r.heightBasis,
  refs: [
    ...new Set(read('reference-metadata.json').currentRoundInspection.pictures.map((p) => p.page)),
  ],
  nativeAxes: frame.nativeAxes,
  sourceDocuments: scope.sourceDocuments,
  sourceLicense:
    'Original geometry under repository license; map evidence ©OpenStreetMap contributors, ODbL-1.0. Ordinary photographs viewed only; no copied pixels, event artwork or inscriptions.',
  geometrySource: r.scope,
  sourceNotice: r.scope,
  importReason: r.scope,
  previewGround: scope.previewGround,
  mediumFiContext: scope.mediumFiContext,
  geographic: () => scope.geographic,
  geographicNote: r.terrainBasis,
  limitations: [r.scope, r.identityBasis, r.heightBasis, r.terrainBasis],
  camera: scope.camera,
  qaCameras: [],
};
