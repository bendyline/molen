// Metamorfosis tou Sotiros, Palaichori
import { churchRecipe } from '../../../../../structure-catalog/troodos-church-geometry.mjs';
import plan from '../church-plan.json' with { type: 'json' };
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

const shared = churchRecipe({
  ...plan,
  apses: plan.apses.map((apse) => ({ ...apse, slit: false })),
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
  };

export const { surfaces, buildSkyline, buildDistrict, buildStreet, buildCloseup, buildMaster } =
  outwardLevels(church, { ground: ['cut'] });
