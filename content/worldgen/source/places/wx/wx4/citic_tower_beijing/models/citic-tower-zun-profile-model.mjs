import {
  beam,
  beamPath,
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.31, metallic: 0.14 },
  lobby: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    roughness: 0.24,
    metallic: 0.06,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.49],
    doubleSided: true,
  },
  rib: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.69, metallic: 0.21 },
  seam: { slot: 'trim', graph: 'metal_painted', roughness: 0.74, metallic: 0.14 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  pavement: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
};

const g = site.grade;
const F = facade(site.origin, site.axis);
const glazes = ['597687', '667e8b', '617d90', '597586', '6b8291'].map(rgb);
const mechanical = rgb('465966');
const crown = rgb('7795a1');
const frame = rgb('b7bcc0');
const inner = rgb('b6b5a9');
const shade = rgb('414b55');
const pane = rgb('7d9da7');
const stone = rgb('9b9e9a');
const weathered = rgb('848c90');
const tau = Math.PI * 2;
const blend = (a, b, t) => a + (b - a) * t;
const range = (count) => Array.from({ length: count }, (_, i) => i);
const subtract = (a, b) => a.map((value, i) => value - b[i]);
const unit = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / 7);

function widthAt(y) {
  const profile = site.profile;
  const i = profile.findIndex(([h]) => h >= y);
  if (i <= 0) return profile[i < 0 ? profile.length - 1 : 0][1];
  const [[a, w], [b, W]] = profile.slice(i - 1, i + 1);
  return blend(w, W, (y - a) / (b - a));
}

function roundSquare(a, h, width) {
  const r = width * 0.5;
  return F.P(r * unit(Math.cos(a)), g + h, r * unit(Math.sin(a)));
}

function ring(n, h, width) {
  return range(n).map((i) => roundSquare((tau * i) / n, h, width));
}

function side(out, slot, lower, upper, color, levels = null) {
  for (let i = 0; i < lower.length; i++) {
    const j = (i + 1) % lower.length;
    const points = [lower[i], upper[i], upper[j], lower[j]];
    const tint = Array.isArray(color[0]) ? color[i % color.length] : color;
    if (levels) {
      const normal = normalize(
        cross(subtract(points[1], points[0]), subtract(points[2], points[0])),
      );
      const a = roundSquare((tau * i) / lower.length, 0, 68);
      const b = roundSquare((tau * j) / lower.length, 0, 68);
      const count = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[2] - b[2]) / 3.33));
      out.addQuad(
        slot,
        'metric:uv',
        points,
        normal,
        [
          [0, levels[0]],
          [0, levels[1]],
          [count, levels[1]],
          [count, levels[0]],
        ],
        tint,
      );
    } else {
      quad4(out, slot, ...points, tint);
    }
  }
}

function tower(out, count, level) {
  const top = site.architecturalHeight;
  const technical = [113, 197, 285, 364, 437, 486];
  const bands = level >= 2 ? technical : [197, 364, 437];
  const set = new Set(
    level ? site.profile.slice(1, -1).map(([y]) => y) : [23, 42, 106, 206, 304, 385, 443, 495],
  );
  const heights = [...set, ...bands.flatMap((y) => [y, y + 4.3]), 501.9, 518.9, top - 3].sort(
    (a, b) => a - b,
  );
  let lower = ring(count, heights[0], widthAt(heights[0]));
  for (let i = 1; i < heights.length; i++) {
    const y = heights[i - 1],
      Y = heights[i];
    const upper = ring(count, Y, widthAt(Y));
    const color = bands.includes(y) ? mechanical : y > 501 ? crown : glazes;
    side(out, 'glass', lower, upper, color, [y / 4.32, Y / 4.32]);
    lower = upper;
  }
  const topRing = range(count).map((i) => {
    const a = (tau * i) / count;
    const h = top - (1 + Math.cos(a * 4)) * 0.93;
    return roundSquare(a, h, widthAt(top));
  });
  side(out, 'glass', lower, topRing, crown, [(top - 3) / 4.32, top / 4.32]);
  const roof = ring(count, top - 4.15, widthAt(top) - 2.4);
  const inside = topRing.map((p, i) => roof[i].map((v, j) => (j === 1 ? p[1] - 0.22 : v)));
  side(out, 'seam', topRing, inside, shade);
  side(out, 'rib', inside, roof, frame);
  const [x, z] = site.origin;
  const center = [x, g + top - 4.15, z];
  for (let i = 0; i < count; i++) {
    tri(out, 'roof', roof[(i + 1) % count], roof[i], center, weathered);
  }
  if (!level) return;
  const columns = level === 1 ? 8 : level === 2 ? 20 : 56;
  const h = site.profile.slice(1, -1).map(([y]) => y);
  for (const i of range(columns)) {
    const a = (tau * (Math.floor((i * count) / columns) + 0.04)) / count;
    const points = h.map((y) => roundSquare(a, y, widthAt(y) + 0.13));
    const Y = top - (1 + Math.cos(a * 4)) * 0.93;
    points.push(roundSquare(a, Y - 0.16, widthAt(top) + 0.15));
    beamPath(out, 'rib', points, level === 1 ? 0.23 : 0.39, 0.2, frame);
  }
}

function lobby(out, count, level) {
  const c = site.canopy;
  const top = site.profile[1][0];
  const outer = (i) => {
    const a = (tau * i) / count;
    return c.low + c.rise * (0.5 + 0.5 * Math.cos(a * 4));
  };
  const scallop = (i, t) =>
    roundSquare((tau * i) / count, blend(outer(i), top, t), blend(c.width, widthAt(top), t * t));
  const lip = range(count).map((i) => scallop(i, 0));
  const rows = level >= 2 ? [0.23, 0.46, 0.73, 1] : [0.43, 1];
  let below = lip;
  let previous = top / 4.32 - 4.7;
  for (const r of rows) {
    const above = range(count).map((i) => scallop(i, r));
    const v = top / 4.32 - (1 - r) * 4.7;
    side(out, 'glass', below, above, glazes, [previous, v]);
    below = above;
    previous = v;
  }
  const topSoffit = range(count).map((i) =>
    roundSquare((tau * i) / count, outer(i) - 0.73, c.width - 0.13),
  );
  side(out, 'rib', topSoffit, lip, frame);
  const knee = range(count).map((i) =>
    roundSquare((tau * i) / count, outer(i) - 0.8 + c.reverseRise * 0.38, c.width - 7.8),
  );
  const middle = range(count).map((i) =>
    roundSquare((tau * i) / count, outer(i) - 0.7 + c.reverseRise * 0.76, c.width - 12.5),
  );
  const wall = range(count).map((i) =>
    roundSquare((tau * i) / count, outer(i) + c.reverseRise, c.innerWidth),
  );
  side(out, 'rib', knee, topSoffit, inner);
  side(out, 'rib', middle, knee, inner);
  side(out, 'rib', wall, middle, inner);
  const base = ring(count, 0.2, c.innerWidth - 3.2);
  side(out, 'lobby', base, wall, pane);
  if (!level) return;
  const innerCount = level === 1 ? 12 : 24;
  const core = [
    ring(innerCount, 0.18, 25),
    ring(innerCount, 6.8, 25.9),
    ring(innerCount, 14.78, 29.1),
  ];
  side(out, 'rib', core[0], core[1], inner);
  side(out, 'rib', core[1], core[2], inner);
  const ceiling = ring(count, 22.5, 63);
  const [x, z] = site.origin;
  for (let i = 0; i < count; i++)
    tri(out, 'rib', ceiling[i], ceiling[(i + 1) % count], [x, g + 22.5, z], inner);
  for (let i = 0; i < count; i += level === 1 ? 4 : 2) {
    beamPath(out, 'rib', [wall[i], middle[i], knee[i], topSoffit[i]], 0.26, 0.28, frame);
    beam(out, 'seam', base[i], wall[i], 0.12, 0.12, shade);
    if (level >= 2) {
      beamPath(out, 'rib', [lip[i], ...rows.map((t) => scallop(i, t))], 0.47, 0.21, frame);
    }
  }
  for (const i of range(4)) portal(out, i, level);
}

function portal(out, index, level) {
  const a = (Math.PI * index) / 2;
  const width = site.canopy.innerWidth - 0.98;
  const [x, , z] = roundSquare(a, 0, width);
  const normal = [
    F.along[0] * Math.cos(a) + F.normal[0] * Math.sin(a),
    F.along[1] * Math.cos(a) + F.normal[1] * Math.sin(a),
  ];
  const entry = facade([x, z], [normal[1], -normal[0]]);
  const opening = [
    [-7.61, 0.2],
    [-6.74, 3.48],
    [-5.58, 4.47],
    [5.58, 4.47],
    [6.74, 3.48],
    [7.61, 0.2],
  ];
  beamPath(
    out,
    'seam',
    opening.map(([u, h]) => entry.P(u, g + h, 0.02)),
    0.61,
    0.73,
    shade,
  );
  fbox(out, 'lobby', entry, -6.34, 6.34, g + 0.22, g + 3.58, -0.14, -0.085, pane);
  if (level < 2) return;
  for (let i = -5; i <= 5; i++) {
    const u = i * 1.15;
    fbox(out, 'seam', entry, u - 0.046, u + 0.046, g + 0.24, g + 3.64, -0.088, 0.065, shade);
  }
  fbox(out, 'rib', entry, -6.39, 6.39, g + 0.21, g + 0.32, -0.33, 0.3, frame);
  fbox(out, 'rib', entry, -6.39, 6.39, g + 3.59, g + 3.7, -0.26, 0.22, frame);
}

function build(out, level) {
  const count = [16, 24, 40, 64][level];
  extrude(withFootprintCaps(out), 'pavement', site.outline, site.foundation, g + 0.17, stone);
  tower(out, count, level);
  lobby(out, count, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
