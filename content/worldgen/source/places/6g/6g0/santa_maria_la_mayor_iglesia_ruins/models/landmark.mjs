import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fan,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  moss: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.96 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.95 },
};
const { axis, front, grade, church, designOrigin } = site;
// Generic church plan (site.church): u runs across the church along `axis`, v runs from the
// facade line (v = 0) toward the chancel along `front`. designOrigin is the plan point that sits
// on the mapped church node.
const P = (u, y, v) => {
  const a = u - designOrigin[0],
    b = v - designOrigin[1];
  return [a * axis[0] + b * front[0], y, a * axis[1] + b * front[1]];
};
const xz = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(xz(a), xz(b));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((q, i) => lerp(q, b[i], t));
const q = (i) => ((i * 29 + 13 + (i % 7) * 21) % 71) / 70;
const stone = rgb('837765'),
  lime = rgb('a19278'),
  wet = rgb('625e51');
const green = rgb('7c8057'),
  fern = rgb('5f6547'),
  rust = rgb('7e6554');
const frame = rgb('806954'),
  wood = rgb('665947');
const { length: L, width: W, wall: T, bay, chancel } = church;
const side = W / 2 - T / 2,
  row = W / 4,
  chancelLine = L - chancel;
// The photographed standing wall (with its conservation brace) is put on the east side wall over
// the first two bays behind the facade; the photographed detached pier on the east nave row.
const standingWall = [
  [side, bay],
  [side, 3 * bay],
];
const detachedPier = [row - 0.43, 2 * bay];

function ground(u, v) {
  const x = (u - grade.origin[0]) / grade.spacing,
    z = (v - grade.origin[1]) / grade.spacing;
  const i = Math.floor(x),
    j = Math.floor(z);
  return lerp(
    lerp(grade.values[j][i], grade.values[j][i + 1], x - i),
    lerp(grade.values[j + 1][i], grade.values[j + 1][i + 1], x - i),
    z - j,
  );
}

function slice(out, f, x0, x1, y0, y1, top0, top1, width, color, capStart, capEnd) {
  const d = width * 0.5;
  const a = f.P(x0, y0, d),
    b = f.P(x1, y1, d),
    c = f.P(x1, top1, d),
    d1 = f.P(x0, top0, d);
  const e = f.P(x0, y0, -d),
    g = f.P(x1, y1, -d),
    h = f.P(x1, top1, -d),
    j = f.P(x0, top0, -d);
  quad4(out, 'wall', a, b, c, d1, color);
  quad4(out, 'wall', g, e, j, h, mix(color, wet, 0.13));
  quad4(out, 'moss', d1, c, h, j, mix(color, green, 0.49));
  if (capStart) quad4(out, 'wall', e, a, d1, j, color);
  if (capEnd) quad4(out, 'wall', b, g, h, c, color);
}

function ruin(out, a, b, h, width, level, seed) {
  const f = F(a, b);
  const measure = (t) => ground(lerp(a[0], b[0], t), lerp(a[1], b[1], t));
  const height = (t) => lerp(h[0], h[1], t) + Math.sin(t * Math.PI) * (q(seed) - 0.4) * 0.55;
  const div = level === 0 ? 2 : level === 1 ? 4 : 8;
  for (let i = 1; i <= div; i++) {
    const t = (i - 1) / div,
      k = i / div;
    const broken = (i) =>
      i === 0 || i === div ? 0 : (q(seed + i * 3) - 0.49) * Math.min(0.6, Math.min(...h) * 0.33);
    const y0 = measure(t),
      y1 = measure(k);
    const c = mix(wet, stone, 0.58 + q(i + seed) * 0.34);
    slice(
      out,
      f,
      t * f.length,
      k * f.length,
      y0 - 0.46,
      y1 - 0.46,
      y0 + height(t) + broken(i - 1),
      y1 + height(k) + broken(i),
      width,
      c,
      i === 1,
      i === div,
    );
  }
  if (!level) return;
  // Keep the mass continuous behind weathered masonry courses and moss.
  const d = width * 0.5;
  const rows = level === 1 ? 3 : Math.round(Math.min(...h) / 0.31) + 1;
  const step = level === 1 ? 1.47 : level === 2 ? 0.96 : 0.69;
  for (const face of [-1, 1]) {
    for (let row = 0; row < rows; row++) {
      for (let u = 0.047 + (row % 2) * 0.26, i = 0; u < f.length - 0.06; u += step, i++) {
        const tone = q(i + row * 13 + seed + face * 7 + 17);
        if (tone < 0.23) continue;
        const fraction = (row + 0.08) / rows;
        const t = u / f.length;
        const y = measure(t) + height(t) * fraction;
        const end = Math.min(f.length - 0.027, u + step * (0.56 + 0.39 * tone));
        const a = face * (d - 0.021),
          b = face * (d + 0.024 + 0.026 * tone);
        const z = 0.11 + tone * 0.17;
        if (level > 1 && tone > 0.54)
          fbox(
            out,
            'stone',
            f,
            u,
            end,
            y,
            y + z,
            Math.min(a, b),
            Math.max(a, b),
            mix(tone > 0.81 ? fern : rust, tone > 0.64 ? green : stone, 0.45 + tone * 0.38),
          );
        else {
          const body = [
            f.P(u, y, b),
            f.P(end, y + 0.018, b),
            f.P(end, y + z, b),
            f.P(u + 0.012, y + z - 0.027, b),
          ];
          quad4(
            out,
            'stone',
            ...(face > 0 ? body : body.toReversed()),
            mix(tone > 0.83 ? fern : wet, tone > 0.59 ? green : lime, 0.31 + tone * 0.47),
          );
        }
      }
    }
  }
}

function pier(out, level) {
  const [a, v] = detachedPier,
    u = a + 0.43,
    y = ground(u, v);
  const f = F([u + 0.55, v], [u - 0.55, v]);
  fbox(
    out,
    'wall',
    f,
    level === 0 ? 0.015 : 0.203,
    level === 0 ? 1.083 : 0.89,
    y - 0.28,
    y + 3.58,
    level === 0 ? -0.46 : -0.413,
    level === 0 ? 0.46 : 0.411,
    rust,
  );
  if (!level) return;
  const n = level === 1 ? 5 : 11;
  for (let i = 0; i < n; i++) {
    const k = q(i * 7 + 1),
      h = 3.76 / n;
    const w = 0.504 - 0.11 * (i / n),
      center = 0.54 + (k - 0.47) * 0.054;
    const a = y - 0.13 + i * h;
    fbox(
      out,
      'stone',
      f,
      center - w,
      center + w,
      a - 0.018,
      a + h - 0.006,
      -0.518 + 0.043 * k,
      0.54 - 0.058 * k,
      mix(i % 4 === 3 ? fern : wet, i % 3 === 2 ? lime : stone, 0.47 + k * 0.37),
    );
  }
  const cap = 0.74;
  fbox(
    out,
    'wall',
    f,
    0.55 - cap * 0.5,
    0.55 + cap * 0.5,
    y + 3.59,
    y + 3.92,
    -0.38,
    0.34,
    mix(wet, green, 0.62),
  );
}

function brace(out, level) {
  if (!level) return;
  const [a, b] = standingWall;
  const t = 0.81,
    u = lerp(a[0], b[0], t),
    v = lerp(a[1], b[1], t);
  const y = ground(u, v);
  const d = 1.66;
  for (const n of level === 1 ? [0] : [-0.68, 0.68]) {
    const x = u - d,
      z = v + n;
    beam(out, 'wood', P(x, ground(x, z) - 0.07, z), P(u - 0.48, y + 2.69, z), 0.11, 0.16, frame);
    if (level > 1)
      beam(
        out,
        'wood',
        P(u - 0.74, ground(u - 0.74, z) - 0.06, z),
        P(u - 0.48, y + 2.69, z),
        0.11,
        0.14,
        wood,
      );
  }
  if (level > 1)
    for (const t of [0.33, 0.59, 0.81]) {
      const hh = y + t * 2.68,
        state = lerp(u - d, u - 0.48, t);
      beam(out, 'wood', P(state, hh, v - 0.76), P(state, hh, v + 0.76), 0.12, 0.11, frame);
    }
  if (level > 2) {
    beam(
      out,
      'wood',
      P(u - d, y + 0.03, v - 0.65),
      P(u - 0.51, y + 2.66, v + 0.66),
      0.09,
      0.09,
      wood,
    );
    beam(
      out,
      'wood',
      P(u - d, y + 0.03, v + 0.65),
      P(u - 0.51, y + 2.66, v - 0.66),
      0.09,
      0.09,
      wood,
    );
  }
}

function fallen(out, level) {
  if (!level) return;
  const n = level === 1 ? 14 : level === 2 ? 30 : 46;
  for (let i = 0; i < n; i++) {
    const lane = [-side + 1.2, -row, row, side - 1.2][i % 4];
    const [u, v] = [lane + (q(i * 8 + 17) - 0.5) * 2.4, 1 + q(i * 11 + 3) * (L - 2)];
    const d = 0.21 + q(i + 13) * 0.47,
      y = ground(u, v);
    const h = 0.2 + q(i * 3 + 7) * 0.42;
    const base = Array.from({ length: 6 }, (_, j) => {
      const phase = (j / 6) * Math.PI * 2 + q(i) * 0.91,
        m = d * (0.74 + q(i + j * 7) * 0.28);
      return [u + m * Math.cos(phase), v + m * Math.sin(phase)];
    });
    const p = base.map(([u, v]) => P(u, y - 0.11, v)),
      w = base.map(([x, z]) => P(lerp(u, x, 0.91), y + h, lerp(v, z, 0.88)));
    for (let j = 0; j < base.length; j++) {
      const k = (j + 1) % base.length;
      quad4(out, 'wall', p[j], w[j], w[k], p[k], mix(wet, stone, 0.36 + q(i + j) * 0.49));
    }
    fan(out, 'moss', w.toReversed(), mix(q(i) > 0.8 ? lime : stone, green, 0.38 + q(i) * 0.59));
  }
}

// Outer walls and partitions as broken runs: each ~bay-long stretch survives or not by a fixed hash.
function brokenRuns(out, level) {
  const stretch = (p0, p1, seed, low = 0.4) => {
    const alongU = p0[1] === p1[1];
    const span = alongU ? p1[0] - p0[0] : p1[1] - p0[1];
    const n = Math.max(1, Math.round(Math.abs(span) / (bay * 0.75)));
    for (let i = 0; i < n; i++) {
      if (q(seed * 5 + i * 3) < 0.36) continue;
      const s0 = (i + 0.06) / n,
        s1 = (i + 0.94) / n;
      const a = alongU ? [p0[0] + span * s0, p0[1]] : [p0[0], p0[1] + span * s0];
      const b = alongU ? [p0[0] + span * s1, p0[1]] : [p0[0], p0[1] + span * s1];
      const top = low + q(seed + i * 7) * 0.7;
      ruin(out, a, b, [top, top * 0.72], T * 0.85, level, seed * 11 + i);
    }
  };
  stretch([-side, T / 2 + 0.4], [-side, L - T / 2], 2);
  stretch([side, 3 * bay + 0.3], [side, L - T / 2], 3);
  stretch([-side + T / 2, L - T / 2], [side - T / 2, L - T / 2], 4);
  stretch([2, T / 2], [side + T / 2, T / 2], 5, 0.3);
  // Pillar bases on both nave rows, one per bay from the facade to the chancel.
  for (const [r, u] of [-row, row].entries())
    for (let v = bay, i = 0; v < chancelLine - 1; v += bay, i++) {
      if (u === row && v === 2 * bay) continue; // the detached pier
      if (q(r * 23 + i * 5 + 2) < 0.3) continue;
      const h = 0.25 + q(r * 7 + i * 11) * 0.45;
      ruin(out, [u - 0.5, v], [u + 0.5, v], [h, h * 0.9], 1, level, 70 + r * 13 + i);
    }
}

function build(out, level) {
  const [a, b] = standingWall;
  const height = [3.64, 3.27, 3.15, 2.06];
  for (let i = 0; i < 3; i++) {
    const from = i / 3,
      to = (i + 1) / 3;
    ruin(
      out,
      a.map((v, j) => lerp(v, b[j], from)),
      a.map((v, j) => lerp(v, b[j], to)),
      height.slice(i, i + 2),
      1.1,
      level,
      18 + i * 7,
    );
  }
  // Photographed lower returns and interior courses, set as the sacristy and side-chapel
  // partitions at the chancel line; the photographed footing as the facade footing.
  const mid = (row + side) / 2;
  ruin(out, [side - T / 2, chancelLine], [mid, chancelLine], [2.88, 1.68], 0.92, level, 24);
  ruin(out, [mid, chancelLine], [row, chancelLine], [1.37, 0.62], 0.95, level, 34);
  ruin(out, [-side + T / 2, chancelLine], [-mid, chancelLine], [1.56, 1.08], 1.12, level, 49);
  ruin(out, [-mid, chancelLine], [-row, chancelLine], [0.94, 0.46], 0.91, level, 59);
  ruin(out, [-side - T / 2 + 0.3, T / 2], [-2, T / 2], [0.55, 0.4], 0.94, level, 64);
  ruin(out, [-row + 0.6, chancelLine], [row - 0.6, chancelLine], [0.4, 0.35], 0.9, level, 66);
  brokenRuns(out, level);
  pier(out, level);
  brace(out, level);
  fallen(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
