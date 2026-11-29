import {
  courtyardFrame,
  courtyardRoof,
  footprint,
} from '../../../../../../../../packages/worldgen/scripts/place-courtyard-roof.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  wall: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
};

const roof = rgb('696d68'),
  plaster = rgb('aa9e8e'),
  stone = rgb('aaa79b'),
  wall = rgb('897c70');
const wood = rgb('784d43'),
  shadow = rgb('4d443d'),
  red = rgb('8f5046'),
  green = rgb('6e7666');
const xy = ([x, , z]) => [x, z];

function gate(out, mesh, p, a, b, y, h, level) {
  const w = Math.min(5.4, a * 0.43),
    eave = y + h * 0.69;
  for (const sign of [-1, 1]) {
    const left = Math.min(sign * 1.45, sign * a * 0.93);
    const right = Math.max(sign * 1.45, sign * a * 0.93);
    extrude(
      mesh,
      'wall',
      footprint(p, left, right, -b * 0.79, b * 0.73),
      y - 0.83,
      eave - 0.59,
      wood,
    );
  }
  const f = wallFace(xy(p(-w, 0, b * 0.81)), xy(p(w, 0, b * 0.81)));
  fbox(out, 'trim', f, 0, f.length, eave - 0.65, eave, -0.43, 0.14, green);
  for (const u of [0, f.length * 0.34, f.length * 0.66, f.length]) {
    fbox(out, 'stone', f, u - 0.43, u + 0.43, y - 0.7, y + 0.66, -0.43, 0.44, stone);
    fbox(out, 'wood', f, u - 0.28, u + 0.28, y + 0.64, eave - 0.44, -0.28, 0.3, red);
    if (level >= 2)
      fbox(out, 'trim', f, u - 0.4, u + 0.4, eave - 0.87, eave - 0.46, -0.39, 0.37, green);
  }
  courtyardRoof(out, mesh, p, a * 0.99, b, eave - 0.72, h * 0.23, roof, level);
  courtyardRoof(out, mesh, p, w * 1.05, b * 1.055, eave + 0.61, h * 0.31 - 0.61, roof, level);
  extrude(
    mesh,
    'wood',
    footprint(p, -w * 0.92, w * 0.92, -b * 0.65, b * 0.65),
    eave - 0.79,
    eave + 0.64,
    shadow,
  );
}

function house(out, mesh, row, level) {
  const { width, depth, kind, grade: y, height: h } = row;
  const p = courtyardFrame(row),
    tall = kind === 'hall';
  const a = width / 2,
    b = depth / 2;
  if (kind === 'gate' && level >= 1) {
    gate(out, mesh, p, a, b, y, h, level);
    return;
  }
  const body = footprint(p, -a * 0.95, a * 0.95, -b * 0.87, b * 0.87);
  const eave = y + h * 0.62;
  extrude(mesh, tall ? 'wood' : 'wall', body, y - 1.05, eave, tall ? wood : plaster);
  if (level >= 1) extrude(mesh, 'stone', body, y - 0.92, y + 0.55, stone);
  const ridge = width >= depth ? p : (u, at, v) => p(-v, at, u);
  courtyardRoof(out, mesh, ridge, Math.max(a, b), Math.min(a, b), eave, h * 0.38, roof, level);
  if (level < 2 || kind === 'wing') return;
  const f = wallFace(xy(p(-a * 0.95, 0, b * 0.88)), xy(p(a * 0.95, 0, b * 0.88)));
  const count = tall ? 7 : 5,
    span = f.length / count;
  for (let i = 0; i < count; i++) {
    const center = (i + 0.5) * span;
    fbox(
      out,
      'wood',
      f,
      center - 0.28 * span,
      center + 0.28 * span,
      y + 0.58,
      eave - 0.57,
      -0.055,
      0.1,
      shadow,
    );
    fbox(out, 'trim', f, i * span + 0.14, i * span + 0.38, y + 0.5, eave - 0.15, 0.11, 0.28, red);
    if (level === 3)
      for (const offset of [-0.16, 0.16]) {
        const u = center + offset * span;
        fbox(out, 'trim', f, u - 0.06, u + 0.06, y + 0.63, eave - 0.62, 0.1, 0.14, wood);
      }
  }
  fbox(out, 'trim', f, 0, f.length, eave - 0.51, eave - 0.21, 0.08, 0.24, green);
}

function enclosure(out) {
  const row = site.wallGrades;
  for (const [i, [x, z, y]] of row.entries()) {
    const [a, b, h] = row[(i + 1) % row.length];
    const f = wallFace([x, z], [a, b]),
      l = f.length;
    const spans =
      i === 2
        ? [
            [0, l * 0.44],
            [l * 0.64, l],
          ]
        : [[0, l]];
    const grade = (u) => y + (h - y) * (u / l);
    for (const [lo, hi] of spans) {
      const p = grade(lo),
        q = grade(hi);
      const base = Math.min(p, q) - 1.2;
      quad4(
        out,
        'wall',
        f.P(lo, base, 0.38),
        f.P(hi, base, 0.38),
        f.P(hi, q + 2.8, 0.38),
        f.P(lo, p + 2.8, 0.38),
        wall,
      );
      quad4(
        out,
        'wall',
        f.P(hi, base, -0.38),
        f.P(lo, base, -0.38),
        f.P(lo, p + 2.8, -0.38),
        f.P(hi, q + 2.8, -0.38),
        wall,
      );
      quad4(
        out,
        'roof',
        f.P(lo, p + 2.8, 0.44),
        f.P(hi, q + 2.8, 0.44),
        f.P(hi, q + 2.8, -0.44),
        f.P(lo, p + 2.8, -0.44),
        roof,
      );
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  for (const row of site.roofs) house(out, mesh, row, level);
  enclosure(out);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
