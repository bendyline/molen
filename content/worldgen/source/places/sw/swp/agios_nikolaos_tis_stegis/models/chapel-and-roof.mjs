// Agios Nikolaos tis Stegis
import { churchRecipe } from '../../../../../structure-catalog/troodos-church-geometry.mjs';
import plan from '../church-plan.json' with { type: 'json' };
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { facade, opening, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const [a, b] = plan.axis;
const at = (u, v) => [u * a - v * b, u * b + v * a];

/** The apse's narrow window. Its frame starts inside the curve of the wall, so it stands on it. */
function apseWindow(out, { position: [u, v], depth, eave, side }, level) {
  const face =
    side === 'north'
      ? facade(at(u, v - depth + 0.02), [-a, -b])
      : facade(at(u + depth - 0.02, v), [b, -a]);
  opening(out, face, 0, eave - 1.19, 0.25, 0.64, {
    head: 'round',
    glassSlot: 'shadow',
    glass: rgb('4b423a'),
    frameSlot: 'cut',
    frame: rgb(plan.colors.trim),
    frameWidth: level > 1 ? 0.074 : 0,
    frameDepth: 0.126,
    sill: false,
    d: 0.035,
  });
}

/** The tie beams across the two gables, cut where they reach the slopes of the roof. */
function tieBeams(out, row) {
  const {
    ends,
    profiles: [v, mid, V],
    heights: [lo, peak, hi],
    gableSpan = [v, V],
    inset,
    tieBeam: y,
  } = row;
  const fall = peak - y - 0.22;
  const from = Math.max(gableSpan[0], mid - ((mid - v) * fall) / (peak - lo)),
    to = Math.min(gableSpan[1], mid + ((V - mid) * fall) / (peak - hi));
  for (const u of [ends[0] + inset - 0.055, ends[1] - inset + 0.055]) {
    const [p, q] = [at(u, from), at(u, to)];
    beam(out, 'timber', [p[0], y, p[1]], [q[0], y, q[1]], 0.18, 0.18, rgb(plan.colors.timber));
  }
}

const shared = churchRecipe({
  ...plan,
  apses: plan.apses.map((apse) => ({ ...apse, slit: false })),
  roofs: plan.roofs.map((roof) => ({ ...roof, tieBeam: undefined })),
  // The wide window on the south front, lowered so that its arch stays under the eaves.
  openings: plan.openings.map((row, i) => (i === 0 ? row.with(3, 2.63) : row)),
});
const church = { ...shared };
for (const [name, level] of [
  ['buildDistrict', 1],
  ['buildStreet', 2],
  ['buildCloseup', 3],
  ['buildMaster', 3],
])
  church[name] = (out) => {
    shared[name](out);
    for (const apse of plan.apses) apseWindow(out, apse, level);
    for (const roof of plan.roofs) tieBeams(out, roof);
  };

export const { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels(church, { ground: ['cut'] });
