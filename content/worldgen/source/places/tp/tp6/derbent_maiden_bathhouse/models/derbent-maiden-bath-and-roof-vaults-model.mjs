import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  rgb,
  ribbon,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  coping: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'gravel', roughness: 1 },
  vault: { slot: 'roof', graph: 'stone_ashlar', roughness: 0.97 },
};
const stone = rgb('a6967b');
const vault = rgb('a9a69c');
const ventShadow = rgb('4a453f');

function vaultedRoof(out, dome, grade, detail) {
  const { center, radius, rise } = dome;
  const steps = [4, 6, 10, 15][detail];
  const sides = [12, 18, 30, 40][detail];
  const layers = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const r = radius * (1 - t) + 0.24 * t;
    const h = rise * Math.sqrt(1 - Math.pow(r / (radius + 0.023), 2));
    return [grade + h - 0.2, r, r];
  });
  const crown = grade + rise;
  lathe(out, 'vault', center, layers, sides, vault, { capTop: false });
  lathe(
    out,
    'coping',
    center,
    [
      [crown - 0.22, 0.355, 0.355],
      [crown - 0.074, 0.355, 0.355],
      [crown, 0.271, 0.271],
      [crown, 0.165, 0.165],
      [crown - 0.19, 0.154, 0.154],
    ],
    sides,
    stone,
    { capTop: false },
  );
  lathe(
    out,
    'vault',
    center,
    [
      [crown - 0.318, 0.18, 0.18],
      [crown - 0.303, 0.18, 0.18],
    ],
    sides,
    ventShadow,
  );
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  const roof = site.grade + site.roof;
  extrude(out, 'limestone', site.outline, site.foundation, roof, stone, {
    topSlot: 'roof',
    topColor: rgb('a29978'),
  });
  ribbon(out, 'coping', site.outline, roof - 0.16, roof, rgb('b2a78e'), { offset: 0.03, inset: 0 });
  for (const dome of site.domes) vaultedRoof(out, dome, roof, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
