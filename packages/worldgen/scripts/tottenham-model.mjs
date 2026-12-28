/** tottenham_hotspur_stadium: Tottenham Hotspur Stadium with silver shell, supported roof and distinctive south bank/tree atrium. */
import { layered } from './layered-faces.mjs';
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { cross, normalFor } from './authored-structure-mesh.mjs';
import { buildTottenhamStadium } from './tottenham-stadium-model.mjs';

const source = new URL(
    '../../../content/worldgen/source/places/gc/gcp/tottenham_hotspur_stadium/',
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
    wall: linear('d1cec4'),
    metal: linear('e4e2d8'),
    seatNavy: linear('4c5b70'),
    seatPale: linear('c9cbd0'),
    mark: linear('ece9d8'),
    display: linear('495660'),
    turf: linear('8da575'),
    glass: [1, 1, 1],
    clearGlass: linear('d9e4e8'),
    panel: linear('b8bfc4'),
    panelLight: linear('d4d7d6'),
    roof: linear('c6c9ca'),
    gold: linear('baa37a'),
  };

function build(out, detail) {
  const emit = (role, points, target) => {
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
        t.map((p) => [p[0], p[2]]),
        color,
      );
    }
  };
  buildTottenhamStadium(emit, detail, r);
}
export const buildTottenhamSkyline = (o) => build(o, 0),
  buildTottenhamDistrict = layered((o) => build(o, 1)),
  buildTottenhamStreet = layered((o) => build(o, 2)),
  buildTottenhamCloseup = layered((o) => build(o, 3));
export const tottenhamStudy = {
  id: 'tottenham_hotspur_stadium',
  key: 'tottenham_hotspur_stadium',
  title: 'Tottenham Hotspur Stadium',
  category: 'stadium',
  wikidataId: 'Q55074091',
  generationCommand: 'node packages/worldgen/scripts/generate-additional-landmarks.mjs',
  mapFrame: 'map-frame.json',
  fidelityTarget: 'medium-fi',
  build: (o) => build(o, 3),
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
