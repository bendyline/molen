import {
  facade,
  fbox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  buildMappedCastle,
  castleSurfaces,
} from '../../../../../structure-catalog/mapped-castle-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = castleSurfaces;
const stone = rgb('b0a593'),
  trim = rgb('c1b49e');

function portcullis(out, detail) {
  const direction = site.gateAxis;
  const F = facade(site.gate, [-direction[1], direction[0]]);
  const g = site.gateGrade;
  const depth = 0.91;
  const r = 1.21,
    spring = g + 1.74,
    top = g + 3.92;
  for (const [a, b] of [
    [-2.94, -r],
    [r, 2.94],
  ])
    fbox(out, 'ashlar', F, a, b, g - 0.81, top, -depth, depth, stone);
  const panel = (slot, a, b, c, d, paint) => {
    tri(out, slot, a, b, c, paint);
    tri(out, slot, a, c, d, paint);
  };
  const segments = detail === 0 ? 7 : detail === 1 ? 11 : 14;
  const arch = (a, v, offset = 0) =>
    F.P((r + offset) * Math.cos(a), spring + (r + offset) * Math.sin(a), v);
  const cap = (p) => [p[0], top, p[2]];
  for (let i = 0; i < segments; i++) {
    const a = (i * Math.PI) / segments,
      b = ((i + 1) * Math.PI) / segments;
    const A = arch(a, depth),
      B = arch(b, depth),
      C = arch(a, -depth),
      D = arch(b, -depth);
    panel('ashlar', B, A, cap(A), cap(B), stone);
    panel('ashlar', C, D, cap(D), cap(C), stone);
    panel('trim', C, A, B, D, trim);
    if (detail)
      panel(
        'trim',
        arch(b, depth + 0.025),
        arch(a, depth + 0.025),
        arch(a, depth + 0.025, 0.25),
        arch(b, depth + 0.025, 0.25),
        trim,
      );
  }
  fbox(out, 'trim', F, -2.97, 2.97, top - 0.13, top + 0.17, -depth - 0.061, depth + 0.061, trim);
}

function build(output, detail) {
  const slate = rgb('6b7068');
  const out = {
    ...output,
    addTriangle(slot, ref, points, normal, uv, color) {
      output.addTriangle(slot, ref, points, normal, uv, slot === 'roof' ? slate : color);
    },
    addQuad(slot, ref, points, normal, uv, color) {
      output.addQuad(slot, ref, points, normal, uv, slot === 'roof' ? slate : color);
    },
  };
  buildMappedCastle(out, site, detail);
  portcullis(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -12, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -12 });
export const buildStreet = outward((out) => build(out, 2), { grade: -12 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -12 });
export const buildMaster = buildCloseup;
