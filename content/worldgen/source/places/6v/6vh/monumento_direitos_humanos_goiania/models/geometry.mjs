import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outline } from './plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  enamel: { slot: 'wall', graph: 'concrete_plain', roughness: 0.91 },
  interior: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.97 },
  coping: { slot: 'trim', graph: 'metal_painted', roughness: 0.93 },
};
const shades = Object.fromEntries(
  Object.entries({
    red: 'b53635',
    sun: 'c5403d',
    deep: 'a42c31',
    shadow: '813a38',
    edge: 'ad4140',
    soffit: '822928',
  }).map(([n, c]) => [n, rgb(c)]),
);
const edgeTints = [shades.sun, shades.red, shades.deep];
const eave = 5.44;
const floor = -0.39;
const apex = [outline[0][0] + 0.65, 36, outline[0][1] + 0.52];
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const planCenter = outline.reduce(
  ([x, z], [a, b]) => [x + a / outline.length, z + b / outline.length],
  [0, 0],
);
function triangle(out, slot, points, toward, tint) {
  const n = normalFor(...points);
  const aligned = n.reduce((sum, v, i) => sum + v * toward[i], 0) >= 0;
  const q = aligned ? points : [points[0], points[2], points[1]];
  out.addTriangle(
    slot,
    'palette:#ffffff',
    q,
    normalFor(...q),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    tint,
  );
}
function plane(out, slot, points, toward, tint) {
  const n = normalFor(points[0], points[1], points[2]);
  const aligned = n.reduce((sum, v, i) => sum + v * toward[i], 0) >= 0;
  quad(out, slot, points, aligned ? n : n.map((v) => -v), tint);
}
function drawSide(out, a, b, index, tier) {
  const outwards = [(a[0] + b[0]) / 2 - planCenter[0], 0, (a[1] + b[1]) / 2 - planCenter[1]];
  const inward = outwards.map((v) => -v);
  const outer = (t, y) => {
    const [x, z] = mix(a, b, t);
    const h = Math.max(0, y) / apex[1];
    return [lerp(x, apex[0], h), y, lerp(z, apex[2], h)];
  };
  const inner = (t, y) => {
    const [x, _, z] = outer(t, y);
    const f = Math.min(0.16, Math.max(0.003, (1 - y / 36) * 0.0125));
    return [lerp(x, planCenter[0], f), y - 0.043, lerp(z, planCenter[1], f)];
  };
  const open = index === 1;
  const lower = open
    ? [
        [0, 0.17],
        [0.83, 1],
      ]
    : [[0, 1]];
  for (const [s, t] of lower) {
    plane(
      out,
      'enamel',
      [outer(s, floor), outer(t, floor), outer(t, eave), outer(s, eave)],
      outwards,
      edgeTints[index],
    );
    plane(
      out,
      'interior',
      [inner(s, floor), inner(t, floor), inner(t, eave), inner(s, eave)],
      inward,
      shades.shadow,
    );
  }
  const levels = tier >= 2 ? [eave, 12, 24, 35.7] : tier === 1 ? [eave, 19, 35.7] : [eave];
  for (let i = 1; i < levels.length; i++) {
    const y0 = levels[i - 1],
      y1 = levels[i];
    plane(
      out,
      'enamel',
      [outer(0, y0), outer(1, y0), outer(1, y1), outer(0, y1)],
      outwards,
      edgeTints[index],
    );
    plane(
      out,
      'interior',
      [inner(0, y0), inner(1, y0), inner(1, y1), inner(0, y1)],
      inward,
      shades.shadow,
    );
  }
  const last = levels.at(-1);
  triangle(out, 'enamel', [outer(0, last), outer(1, last), apex], outwards, edgeTints[index]);
  triangle(
    out,
    'interior',
    [inner(0, last), inner(1, last), [apex[0], apex[1] - 0.19, apex[2]]],
    inward,
    shades.shadow,
  );
  if (open) {
    plane(
      out,
      'interior',
      [outer(0.17, eave), outer(0.83, eave), inner(0.83, eave), inner(0.17, eave)],
      [0, -1, 0],
      shades.soffit,
    );
    for (const [t, k] of [
      [0.17, -1],
      [0.83, 1],
    ]) {
      const side = [(a[0] - b[0]) * k, 0, (a[1] - b[1]) * k];
      plane(
        out,
        'interior',
        [outer(t, floor), inner(t, floor), inner(t, eave), outer(t, eave)],
        side,
        shades.edge,
      );
    }
    if (tier >= 1) {
      const at = (t, y) => outer(t, y).map((v, i) => v + (i === 1 ? 0 : outwards[i] * 0.00024));
      plane(
        out,
        'coping',
        [at(0.17, eave), at(0.83, eave), at(0.83, eave + 0.085), at(0.17, eave + 0.085)],
        outwards,
        shades.edge,
      );
    }
  }
  if (tier >= 3) {
    for (const h of [13, 25]) {
      const at = (t, y) => outer(t, y).map((v, i) => v + (i === 1 ? 0 : outwards[i] * 0.0002));
      plane(
        out,
        'enamel',
        [at(0.015, h), at(0.985, h), at(0.985, h + 0.019), at(0.015, h + 0.019)],
        outwards,
        edgeTints[index],
      );
    }
  }
}
function draw(out, tier) {
  for (const [i, a] of outline.entries())
    drawSide(out, a, outline[(i + 1) % outline.length], i, tier);
}
export const buildSkyline = outward((out) => draw(out, 0));
export const buildDistrict = outward((out) => draw(out, 1));
export const buildStreet = outward((out) => draw(out, 2));
export const buildCloseup = outward((out) => draw(out, 3));
