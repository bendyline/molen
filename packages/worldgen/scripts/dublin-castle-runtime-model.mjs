/** Detail levels of Dublin Castle for the viewer. The geometry itself is in dublin-castle-model.mjs. */
import './install-deterministic-math.mjs';
import { buildDublinRuntime } from './dublin-castle-model.mjs';

/** Mean colour of the shared surfaces: the far level has no textures and carries it in its vertices. */
const MEANS = {
  limestone: [0.7539, 0.71024, 0.61624],
  brick: [0.62034, 0.54982, 0.50496],
  plaster: [0.85601, 0.82773, 0.72764],
  slate: [0.59493, 0.63279, 0.65375],
  patina: [0.63576, 0.68037, 0.61747],
};
export const buildDublinReviewedSkyline = (o) =>
  buildDublinRuntime(
    {
      addTriangle: (s, r, p, n, uv, c) =>
        o.addTriangle(s, r, p, n, uv, MEANS[s] ? c.map((v, i) => v * MEANS[s][i]) : c),
    },
    'skyline',
  );
export const buildDublinReviewedDistrict = (o) => buildDublinRuntime(o, 'district');
export const buildDublinReviewedStreet = (o) => buildDublinRuntime(o, 'street');
export const buildDublinReviewedCloseup = (o) => buildDublinRuntime(o, 'closeup');
export const buildDublinReviewedMaster = buildDublinReviewedCloseup;
