import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../gate-plan.json' with { type: 'json' };
import inscription from '../painted-inscriptions.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wash: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  core: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  dress: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.95 },
  tile: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.52 },
};
const ivory = [0.91, 0.873, 0.797],
  rear = [0.781, 0.744, 0.655],
  soffit = [0.547, 0.49, 0.411];
const mortar = [0.431, 0.348, 0.263],
  lower = [0.627, 0.538, 0.424];
const sand = [0.796, 0.626, 0.346],
  cream = [0.931, 0.813, 0.552],
  ochre = [0.709, 0.445, 0.153];
const ink = [0.073, 0.247, 0.145],
  glazeGreen = [0.177, 0.484, 0.277],
  plaque = [0.237, 0.187, 0.124];
const resize = (color, amt) => color.map((c) => c * amt);
const random = (seed) => ((353 * seed + 591 * (seed % 23) + 271) % 4093) / 4092;

const F = facade(site.center, site.faceOut);
const front = site.depth * 0.5,
  back = -front,
  extent = site.width * 0.5;
const main = 4.36,
  radius = 2.32,
  spring = 1.72,
  rise = 2.27,
  crownLine = 6.92;
const peaks = [
  [-main, 7.63],
  [-3.59, 7.03],
  [-3.04, 7.42],
  [-2.55, 7.0],
  [-1.95, 7.59],
  [-1.39, 7.0],
  [-1.0, 7.43],
  [-0.68, 7.0],
  [0.0, 7.71],
  [0.69, 7.0],
  [1.08, 7.43],
  [1.49, 7.0],
  [2.12, 7.6],
  [2.68, 7.01],
  [3.14, 7.45],
  [3.55, 7.03],
  [main, 7.6],
];
function surface(out, slot, frame, x0, y0, x1, y1, depth, c, flip = false) {
  const a = frame.P(x0, y0, depth),
    b = frame.P(x1, y0, depth),
    d = frame.P(x0, y1, depth),
    e = frame.P(x1, y1, depth);
  if (flip) quad4(out, slot, b, a, d, e, c);
  else quad4(out, slot, a, b, e, d, c);
}
function archBody(out, stage) {
  const n = [12, 20, 36, 56][stage],
    y0 = Math.min(...site.gateFooting) - 0.7;
  const a = F.P;
  fbox(out, 'wash', F, -main, -radius, y0, crownLine, back, front, ivory);
  fbox(out, 'wash', F, radius, main, y0, crownLine, back, front, ivory);
  const arch = Array.from({ length: n + 1 }, (_, i) => {
    const theta = Math.PI * (1 - i / n);
    return [-radius * Math.cos(Math.PI - theta), spring + rise * Math.sin(theta)];
  });
  for (let i = 0; i < n; i++) {
    const [x, y] = arch[i],
      [v, w] = arch[i + 1];
    quad4(
      out,
      'wash',
      a(x, y, front),
      a(v, w, front),
      a(v, crownLine, front),
      a(x, crownLine, front),
      ivory,
    );
    quad4(
      out,
      'wash',
      a(v, w, back),
      a(x, y, back),
      a(x, crownLine, back),
      a(v, crownLine, back),
      rear,
    );
    quad4(
      out,
      'wash',
      a(v, w, front),
      a(x, y, front),
      a(x, y, back),
      a(v, w, back),
      resize(soffit, 0.97 + 0.05 * random(i * 41)),
    );
  }
  const profile = peaks;
  for (let i = 0; i < profile.length - 1; i++) {
    const [x, y] = profile[i],
      [v, w] = profile[i + 1];
    quad4(
      out,
      'wash',
      a(x, crownLine, front),
      a(v, crownLine, front),
      a(v, w, front),
      a(x, y, front),
      ivory,
    );
    quad4(
      out,
      'wash',
      a(v, crownLine, back),
      a(x, crownLine, back),
      a(x, y, back),
      a(v, w, back),
      rear,
    );
    quad4(
      out,
      'dress',
      a(x, y, front),
      a(v, w, front),
      a(v, w, back),
      a(x, y, back),
      resize(rear, 0.91 + 0.1 * random(i * 41)),
    );
  }
}
function tilePanel(out, x0, x1, y0, y1, stage, seed) {
  const panelDepth = front + 0.022;
  surface(out, 'tile', F, x0, y0, x1, y1, panelDepth, resize(sand, 0.93 + 0.12 * random(seed)));
  if (stage === 0) return;
  const count = Math.ceil((x1 - x0) / (stage === 1 ? 0.43 : stage === 2 ? 0.29 : 0.218));
  const rows = Math.ceil((y1 - y0) / (stage === 1 ? 0.29 : stage === 2 ? 0.21 : 0.172));
  const dx = (x1 - x0) / count,
    dy = (y1 - y0) / rows;
  const polygon = (u, v, sx, sy, n, rotation, color, offset) => {
    const pts = Array.from({ length: n }, (_, i) => {
      const t = rotation + (i * 2 * Math.PI) / n;
      return F.P(u + sx * Math.cos(t), v + sy * Math.sin(t), panelDepth + offset);
    });
    const mid = F.P(u, v, panelDepth + offset);
    for (let i = 0; i < n; i++) tri(out, 'tile', mid, pts[i], pts[(i + 1) % n], color);
  };
  for (let i = 0; i < count; i++)
    for (let j = 0; j < rows; j++) {
      const key = seed + i * 137 + j * 93;
      if (stage >= 2 && random(key + 11) < 0.022) continue;
      const a = x0 + dx * i,
        b = y0 + dy * j;
      surface(
        out,
        'tile',
        F,
        a + 0.007,
        b + 0.006,
        a + dx - 0.007,
        b + dy - 0.006,
        panelDepth + 0.004,
        resize(cream, 0.84 + 0.15 * random(key)),
      );
      const u = a + dx * 0.5,
        v = b + dy * 0.5;
      polygon(u, v, dx * 0.33, dy * 0.41, 4, 0, ochre, 0.008);
      polygon(
        u,
        v,
        dx * 0.22,
        dy * 0.28,
        stage === 3 ? 8 : 4,
        Math.PI * 0.25,
        random(key + 47) < 0.33 ? glazeGreen : cream,
        0.013,
      );
      if (stage >= 2) {
        for (const h of [-1, 1])
          for (const k of [-1, 1])
            polygon(
              u + h * dx * 0.292,
              v + k * dy * 0.294,
              dx * 0.063,
              dy * 0.09,
              4,
              Math.PI * 0.25,
              glazeGreen,
              0.008,
            );
      }
    }
}
function paint(out, pattern, u0, u1, y0, y1, stage) {
  if (stage === 0) return;
  const { width, height, rows } = pattern,
    depth = front + 0.012;
  const rowStep = stage === 1 ? 3 : stage === 2 ? 2 : 1;
  for (const [y, segments] of rows) {
    if (y % rowStep !== 0) continue;
    const high = y1 - (y / height) * (y1 - y0);
    const low = y1 - (Math.min(height, y + rowStep) / height) * (y1 - y0);
    for (const [a, b] of segments) {
      surface(
        out,
        'wash',
        F,
        u0 + (a / width) * (u1 - u0),
        low,
        u0 + (b / width) * (u1 - u0),
        high,
        depth,
        ink,
      );
    }
  }
}
function furnishings(out, stage) {
  const ybase = 1.66;
  for (const [a, b] of [
    [-main, -radius],
    [radius, main],
  ]) {
    fbox(
      out,
      'dress',
      F,
      a - 0.033,
      b + 0.033,
      ybase - 0.13,
      ybase + 0.04,
      front - 0.03,
      front + 0.077,
      lower,
    );
    fbox(
      out,
      'dress',
      F,
      a - 0.015,
      b + 0.015,
      ybase + 0.043,
      ybase + 0.115,
      front - 0.03,
      front + 0.116,
      resize(lower, 1.06),
    );
    fbox(out, 'dress', F, a - 0.015, b + 0.015, 0.05, 0.145, front - 0.04, front + 0.059, lower);
    tilePanel(out, a + 0.009, b - 0.009, 0.16, ybase - 0.14, stage, a > 0 ? 1471 : 378);
  }
  tilePanel(out, -main + 0.018, main - 0.018, 6.01, 6.38, stage, 67);
  tilePanel(out, -main + 0.018, main - 0.018, 4.89, 5.23, stage, 83);
  tilePanel(out, -main + 0.018, -1.82, 5.53, 5.73, stage, 91);
  tilePanel(out, 1.88, main - 0.018, 5.53, 5.73, stage, 73);
  paint(out, inscription['bab-al-nasr'], -1.06, 1.04, 5.27, 5.99, stage);
  paint(out, inscription['side-calligraphy'], 2.12, 4.06, 3.39, 3.98, stage);
  fbox(out, 'dress', F, -0.425, 0.425, 4.38, 4.77, front - 0.01, front + 0.037, plaque);
  if (stage >= 2) {
    for (let row = 0; row < 2; row++) {
      const y = 4.47 + row * 0.12;
      for (let i = 0; i < 15; i++) {
        const u = -0.358 + 0.048 * i,
          key = i * 138 + row * 77;
        const w = 0.013 + 0.022 * random(key);
        surface(
          out,
          'dress',
          F,
          u,
          y,
          u + w,
          y + 0.019 + 0.044 * random(key + 3),
          front + 0.039,
          resize(lower, 0.64 + 0.21 * random(key + 29)),
        );
      }
    }
    const scuffs = [
      [-4.26, 5.76, -2.06, 5.91],
      [-4.33, 5.5, -3.57, 5.58],
      [-3.46, 2.07, -3.23, 2.33],
    ];
    for (const [a, y, b, z] of scuffs)
      surface(out, 'dress', F, a, y, b, z, front + 0.017, resize(lower, 0.88));
  }
}
function wings(out) {
  const a = F.P;
  const greenishIvory = resize(ivory, 0.94);
  for (const [x, v, side] of [
    [-extent, -main, -1],
    [main, extent, 1],
  ]) {
    const y0 = side > 0 ? -0.92 : -0.16,
      deck = side > 0 ? 3.02 : 3.35;
    fbox(out, 'wash', F, x, v, y0, deck, back, front - 0.03, greenishIvory);
    const height = side > 0 ? 0.43 : 0.52;
    const profile = [0.66, 0, 0.87, 0, 0.7];
    for (let i = 0; i < profile.length - 1; i++) {
      const p = x + ((v - x) * i) / (profile.length - 1),
        q = x + ((v - x) * (i + 1)) / (profile.length - 1);
      const y = deck + 0.038 + profile[i] * height,
        z = deck + 0.038 + profile[i + 1] * height;
      quad4(
        out,
        'wash',
        a(p, deck, front - 0.034),
        a(q, deck, front - 0.034),
        a(q, z, front - 0.034),
        a(p, y, front - 0.034),
        greenishIvory,
      );
      quad4(out, 'wash', a(q, deck, back), a(p, deck, back), a(p, y, back), a(q, z, back), rear);
      quad4(
        out,
        'dress',
        a(p, y, front - 0.034),
        a(q, z, front - 0.034),
        a(q, z, back),
        a(p, y, back),
        rear,
      );
    }
  }
}
function coursedWall(out, section, stage) {
  const [a, b] = section.points,
    len = section.length;
  const axis = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const segment = facade(a, axis),
    depth = 0.63,
    grades = section.grades;
  const height = section.height,
    outer = section.plus ? 1 : -1;
  const yAt = (u) => {
    const pos = Math.max(0, Math.min(6, (u / len) * 6));
    const i = Math.min(5, Math.floor(pos));
    return grades[i] + (grades[i + 1] - grades[i]) * (pos - i);
  };
  const p = (x, y, d) => segment.P(x, yAt(x) + y, d);
  const n = stage === 0 ? 3 : 6;
  const join = -0.94;
  for (let i = 0; i < n; i++) {
    const a = i === 0 ? join : (i * len) / n,
      b = ((i + 1) * len) / n,
      hi = height,
      lo = -0.74;
    quad4(out, 'core', p(a, lo, depth), p(b, lo, depth), p(b, hi, depth), p(a, hi, depth), mortar);
    quad4(
      out,
      'core',
      p(b, lo, -depth),
      p(a, lo, -depth),
      p(a, hi, -depth),
      p(b, hi, -depth),
      resize(mortar, 0.93),
    );
    quad4(
      out,
      'dress',
      p(a, hi, depth),
      p(b, hi, depth),
      p(b, hi, -depth),
      p(a, hi, -depth),
      resize(lower, 0.85),
    );
  }
  quad4(
    out,
    'core',
    p(len, -0.74, depth),
    p(len, -0.74, -depth),
    p(len, height, -depth),
    p(len, height, depth),
    mortar,
  );
  if (stage === 0) return;
  const step = [0, 0.64, 0.45, 0.31][stage],
    rows = Math.floor((height + 0.12) / step);
  for (let j = 0; j < rows; j++) {
    const row = step * j - 0.14;
    for (let u = -step * 0.6 * (j % 2), i = 0; u < len; i++) {
      const key = i * 177 + j * 83 + (section.plus ? 141 : 733);
      const width = step * (1.18 + 0.72 * random(key));
      const start = Math.max(0.025, u + 0.016),
        end = Math.min(len - 0.018, u + width - 0.014);
      if (end > start + 0.045) {
        const c = resize(lower, 0.65 + 0.44 * random(key + 7));
        const d = outer * (depth + 0.015 + 0.039 * random(key + 19));
        const y0 = row + 0.017,
          y1 = Math.min(height - 0.018, row + step - 0.015);
        const pts = [
          p(start, y0 + 0.046, d),
          p(start + 0.079 * (end - start), y0, d),
          p(end - 0.124 * (end - start), y0 + 0.027, d),
          p(end, y0 + 0.067, d),
          p(end - 0.035 * (end - start), y1 - 0.03, d),
          p(end - 0.159 * (end - start), y1, d),
          p(start + 0.067 * (end - start), y1 - 0.011, d),
          p(start, y1 - 0.083, d),
        ];
        const ordered = outer > 0 ? pts : pts.toReversed();
        const middle = p((start + end) * 0.5, (y0 + y1) * 0.5, d + outer * 0.018);
        for (let k = 0; k < ordered.length; k++)
          tri(
            out,
            'core',
            middle,
            ordered[k],
            ordered[(k + 1) % ordered.length],
            resize(c, 0.92 + 0.12 * random(key + k * 29)),
          );
      }
      u += width;
    }
  }
}
function build(out, stage) {
  archBody(out, stage);
  wings(out);
  furnishings(out, stage);
  for (const section of site.sections) coursedWall(out, section, stage);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
