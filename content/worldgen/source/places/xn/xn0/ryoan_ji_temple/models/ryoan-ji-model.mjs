import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.94 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  bark: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.97 },
  earth: { slot: 'wall', graph: 'earth_rammed', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  gravel: { slot: 'foundation', graph: 'gravel', roughness: 0.97 },
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const C = {
  beam: rgb('6d5b4f'),
  shadow: rgb('66564d'),
  veranda: rgb('887362'),
  white: rgb('ded8ca'),
  screen: rgb('c5bfae'),
  tile: rgb('666a6b'),
  ridge: rgb('666965'),
  bark: rgb('635e55'),
  earth: rgb('a48763'),
  earthDark: rgb('95795e'),
  base: rgb('a19b85'),
  rock: rgb('8e9184'),
  rockLight: rgb('a0a08e'),
  gravel: rgb('d9d5c6'),
  rake: rgb('cbc8b6'),
  moss: rgb('7c8058'),
  mossEdge: rgb('868967'),
};
const F = facade(site.frame.origin, site.frame.axis);
const P = (u, y, v) => F.P(u, y, v);
const xz = ([x, , z]) => [x, z];
const xyz = ([x, z], y) => [x, y, z];
const ground = site.gardenGrade;
const px = (u, v) => xz(P(u, 0, v));
const dot = ([x, z], [a, b]) => x * a + z * b;
const project = (p) => {
  const d = p.map((v, i) => v - F.origin[i]);
  return [dot(d, F.along), dot(d, F.normal)];
};
const box = (out, slot, l, r, y, h, a, b, color) => fbox(out, slot, F, l, r, y, h, a, b, color);
const faces = (ring) => outwardRing(ring).map((p, i, r) => wallFace(p, r[(i + 1) % r.length]));
const ring = (l, r, a, b) =>
  [
    [l, a],
    [r, a],
    [r, b],
    [l, b],
  ].map(([u, v]) => px(u, v));
const band = (out, slot, A, a, b, y, h, d, c) => fbox(out, slot, A, a, b, y, h, -0.048, d, c);

function body(out, b, level) {
  const corridor = b.kind === 'passage';
  const baseT = level === 0 && b.kind === 'hip' ? 0.01 : 0.24;
  if (baseT > 0.02)
    extrude(out, 'stone', b.outline, b.foundation, b.grade + baseT, C.base, { top: false });
  const tint = b.id === site.kuri ? C.white : corridor ? C.shadow : C.screen;
  const base = baseT > 0.02 ? b.grade + baseT : b.foundation;
  extrude(out, corridor ? 'timber' : 'plaster', b.body, base, b.eave - 0.12, tint, { top: false });
  if (level === 0 || corridor || (level === 1 && b.id !== site.hojo && b.id !== site.kuri)) return;
  for (const A of faces(b.body)) {
    if (A.length < 1.45) continue;
    band(out, 'timber', A, 0, A.length, b.grade + 0.45, b.grade + 0.66, 0.105, C.beam);
    band(out, 'timber', A, 0, A.length, b.eave - 0.48, b.eave - 0.22, 0.12, C.shadow);
    if (level === 1 && b.id !== site.kuri) continue;
    const n = Math.max(1, Math.round(A.length / (b.id === site.kuri ? 2.25 : 2.84)));
    const w = A.length / n;
    for (let i = 0; i < n; i++) {
      const s = i * w;
      fbox(out, 'timber', A, s - 0.08, s + 0.08, b.grade + 0.5, b.eave - 0.23, -0.04, 0.11, C.beam);
      if (level >= 2 && A.length > 4 && b.id !== site.gate) {
        const u = s + w * 0.5,
          y = b.grade + 0.98,
          h = Math.min(1.41, b.eave - y - 0.54);
        const k = w * 0.33,
          points = [
            A.P(u - k, y, 0.053),
            A.P(u + k, y, 0.053),
            A.P(u + k, y + h, 0.053),
            A.P(u - k, y + h, 0.053),
          ];
        quad4(out, 'accent', ...points, b.id === site.hojo ? C.screen : C.shadow);
        if (level >= 3) {
          for (const d of [-0.61, 0, 0.61])
            fbox(
              out,
              'timber',
              A,
              u + d * k - 0.028,
              u + d * k + 0.028,
              y,
              y + h,
              0.047,
              0.082,
              C.beam,
            );
        }
      }
    }
    fbox(
      out,
      'timber',
      A,
      A.length - 0.078,
      A.length + 0.008,
      b.grade + 0.53,
      b.eave - 0.24,
      -0.04,
      0.126,
      C.beam,
    );
  }
}

function hippedRoof(out, b, level) {
  const [l, r, a, d] = b.bounds;
  const u = (l + r) * 0.5,
    v = (a + d) * 0.5;
  const over = b.id === site.hojo ? 0.91 : b.kind === 'passage' ? 0.19 : 0.33;
  const width = (r - l) * 0.5 + over,
    depth = (d - a) * 0.5 + over,
    rise = b.ridge - b.eave;
  const mainU = width >= depth || b.id === site.hojo;
  const detailed = level >= 2 && b.kind !== 'passage',
    main = b.id === site.hojo;
  const loop = ([horizontal, vertical, y, up]) => {
    const x = width * (mainU ? horizontal : vertical),
      z = depth * (mainU ? vertical : horizontal);
    return [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ].map(([i, j]) => P(u + i * x, b.eave + rise * y + up, v + j * z));
  };
  const profile =
    level === 0 || !detailed
      ? [[1, 1, 0, 0.04]]
      : [
          [1, 1, 0, 0.045],
          [0.97, 0.83, 0.17, 0],
          [0.91, 0.61, 0.4, 0],
        ];
  const roofs = [...profile, main ? [0.71, 0.004, 1, 0] : [0.57, 0.004, 1, 0]].map(loop);
  for (let k = 1; k < roofs.length; k++)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        A = roofs[k - 1],
        B = roofs[k];
      quad4(out, 'tile', A[i], A[j], B[j], B[i], C.tile);
    }
  const eaves = roofs[0];
  if (main) quad4(out, 'timber', ...eaves.map(([x, y, z]) => [x, y - 0.16, z]).reverse(), C.shadow);
  quad4(out, 'tile', ...roofs.at(-1), C.ridge);
  if (level >= 1 && (main || detailed)) {
    for (let i = 0; i < 4; i++) {
      const a = eaves[i],
        b = eaves[(i + 1) % 4];
      const A = wallFace(xz(a), xz(b));
      const y = a[1] - 0.16;
      fbox(out, 'timber', A, 0, A.length, y, a[1], -0.045, 0.085, C.beam);
      if (main && level >= 2) {
        const n = Math.max(1, Math.round(A.length / (level === 2 ? 0.9 : 0.62)));
        for (let j = 0; j < n; j++) {
          const s = ((j + 0.5) * A.length) / n;
          fbox(out, 'timber', A, s - 0.045, s + 0.045, y - 0.14, y, -0.23, 0.074, C.veranda);
        }
      }
    }
    const r = Math.max(0.42, (mainU ? width : depth) * (main ? 0.71 : 0.57));
    const ends = mainU
      ? [P(u - r, b.ridge + 0.08, v), P(u + r, b.ridge + 0.08, v)]
      : [P(u, b.ridge + 0.08, v - r), P(u, b.ridge + 0.08, v + r)];
    beam(out, 'tile', ends[0], ends[1], 0.19, 0.22, C.ridge);
  }
}

function deck(out, slot, outline, y, color) {
  if (
    !out.addCap(
      slot,
      'palette:#ffffff',
      outline,
      [],
      () => y,
      [0, 1, 0],
      (p) => p,
      color,
    )
  )
    throw Error('Ryōan-ji floor did not triangulate');
}
function veranda(out, b, level) {
  const [lo, hi] = b.bounds;
  const y = b.grade + 0.72;
  box(out, 'timber', lo + 0.12, hi - 0.16, y - 0.24, y, -1.96, 0.045, C.veranda);
  if (level >= 2) {
    for (let x = lo + 0.14; x < hi - 0.24; x += 1.64)
      box(out, 'stone', x - 0.11, x + 0.11, b.grade - 0.06, y - 0.23, -0.32, -0.06, C.base);
    const n = level === 3 ? 9 : 6;
    for (let i = 1; i < n; i++) {
      const v = -1.96 + (i * 2.005) / n;
      box(out, 'timber', lo + 0.14, hi - 0.18, y + 0.001, y + 0.01, v - 0.008, v + 0.008, C.beam);
    }
    const nBays = 9,
      d = (hi - lo - 0.72) / nBays;
    for (let i = 0; i < nBays; i++) {
      const l = lo + 0.32 + i * d,
        u = l + d - 0.21;
      const A = facade(px(0, -1.83), F.along);
      fbox(out, 'accent', A, l, u, y + 0.14, y + 1.96, 0.022, 0.039, C.screen);
      fbox(out, 'timber', A, l, u, y + 0.13, y + 0.22, 0.039, 0.096, C.beam);
      fbox(out, 'timber', A, l, u, y + 1.92, y + 2.02, 0.038, 0.093, C.beam);
      for (let j = 1; j < (level === 3 ? 4 : 2); j++) {
        const u0 = l + ((u - l) * j) / (level === 3 ? 4 : 2);
        fbox(out, 'timber', A, u0 - 0.024, u0 + 0.024, y + 0.23, y + 1.92, 0.04, 0.071, C.beam);
      }
    }
  }
}

function plasterGable(out, b, level) {
  const [l, r, a, d] = b.bounds;
  const center = (l + r) * 0.5,
    w = (r - l) * 0.5;
  const y = (u) =>
    b.eave + (b.ridge - b.eave) * Math.max(0, 1 - Math.pow(Math.abs(u - center) / w, 1.21));
  const n = level >= 2 ? 8 : 4,
    over = 0.47;
  const low = b.eave - 0.13;
  for (let i = 0; i < n; i++) {
    const u = l + (i * (r - l)) / n,
      s = l + ((i + 1) * (r - l)) / n,
      Y = y(u),
      H = y(s);
    quad4(
      out,
      'tile',
      P(u, Y, a - over),
      P(u, Y, d + over),
      P(s, H, d + over),
      P(s, H, a - over),
      C.tile,
    );
    quad4(
      out,
      'plaster',
      P(u, low, d - 0.073),
      P(s, low, d - 0.073),
      P(s, H, d - 0.073),
      P(u, Y, d - 0.073),
      C.white,
    );
    quad4(
      out,
      'plaster',
      P(s, low, a + 0.045),
      P(u, low, a + 0.045),
      P(u, Y, a + 0.045),
      P(s, H, a + 0.045),
      C.screen,
    );
    if (level >= 1)
      beam(out, 'timber', P(u, Y - 0.08, d + 0.44), P(s, H - 0.08, d + 0.44), 0.166, 0.19, C.beam);
  }
  if (level === 0) return;
  for (const y0 of [low - 0.08, low + 1.35, low + 2.85, low + 4.3]) {
    const half =
      w * (1 - Math.min(0.995, Math.pow(Math.max(0, (y0 - low) / (b.ridge - low)), 0.76)));
    box(
      out,
      'timber',
      center - half,
      center + half,
      y0 - 0.078,
      y0 + 0.078,
      d - 0.12,
      d + 0.09,
      C.beam,
    );
  }
  for (const s of [-0.63, -0.34, 0, 0.34, 0.63]) {
    const u = center + w * s;
    box(out, 'timber', u - 0.09, u + 0.09, low - 0.19, y(u) - 0.14, d - 0.12, d + 0.114, C.beam);
  }
  beam(
    out,
    'tile',
    P(center, b.ridge + 0.065, a - over),
    P(center, b.ridge + 0.065, d + over),
    0.223,
    0.264,
    C.ridge,
  );
  stair(out, center - 2, center + 1.48, d - 0.15, d + 3.25, b.grade + 0.7, b.grade - 1.29, level);
  if (level >= 2) {
    const door = facade(px(center, d - 0.025), F.along);
    fbox(out, 'timber', door, -1.68, 1.57, b.grade + 0.61, b.grade + 3.72, -0.08, 0.18, C.shadow);
    for (let u = -1.57; u < 1.5; u += 0.27)
      fbox(
        out,
        'timber',
        door,
        u - 0.03,
        u + 0.03,
        b.grade + 0.66,
        b.grade + 3.64,
        0.18,
        0.24,
        C.veranda,
      );
    const porch = {
      id: 0,
      kind: 'porch',
      bounds: [center - 2.37, center + 1.86, d - 0.28, d + 1.58],
      eave: b.grade + 3.47,
      ridge: b.grade + 4.42,
    };
    hippedRoof(out, porch, level);
    for (const u of [center - 2.03, center + 1.53]) {
      box(
        out,
        'stone',
        u - 0.177,
        u + 0.177,
        b.grade + 0.33,
        b.grade + 0.74,
        d + 1.02,
        d + 1.38,
        C.base,
      );
      box(
        out,
        'timber',
        u - 0.102,
        u + 0.102,
        b.grade + 0.67,
        porch.eave - 0.04,
        d + 1.11,
        d + 1.31,
        C.beam,
      );
    }
  }
}

function stair(out, l, r, a, b, hi, lo, level) {
  const n = level === 1 ? 4 : 7;
  for (let i = 0; i < n; i++) {
    const x = a + ((b - a) * i) / n,
      z = a + ((b - a) * (i + 1)) / n;
    const y = hi + ((lo - hi) * i) / n;
    box(out, 'stone', l, r, y - 0.33, y, x - 0.013, z + 0.005, C.base);
  }
}

function karahafu(out, b, level) {
  const [l, r, a, d] = b.bounds;
  const center = (l + r) * 0.5,
    radius = (r - l) * 0.5 + 0.46;
  const n = level <= 1 ? 6 : 12;
  const path = (s) => {
    const u = center + radius * s,
      y = b.eave + 0.1 + 0.7 * Math.max(0, Math.cos(Math.PI * s)) + 0.13 * s * s;
    return { u, y };
  };
  const front = d + 0.58,
    back = a - 0.31,
    mid = (front + back) * 0.5;
  for (let i = 0; i < n; i++) {
    const L = path(-1 + (2 * i) / n),
      R = path(-1 + (2 * (i + 1)) / n);
    const E = b.ridge - (Math.abs(L.u - center) / radius) * 0.65,
      H = b.ridge - (Math.abs(R.u - center) / radius) * 0.65;
    quad4(
      out,
      'bark',
      P(L.u, E, mid),
      P(L.u, L.y, front),
      P(R.u, R.y, front),
      P(R.u, H, mid),
      C.bark,
    );
    quad4(
      out,
      'bark',
      P(L.u, L.y, back),
      P(L.u, E, mid),
      P(R.u, H, mid),
      P(R.u, R.y, back),
      C.bark,
    );
    // Fascia follows the curved gable, with the timber face beneath it.
    quad4(
      out,
      'timber',
      P(L.u, b.eave - 0.04, front - 0.17),
      P(R.u, b.eave - 0.04, front - 0.17),
      P(R.u, R.y + 0.02, front - 0.17),
      P(L.u, L.y + 0.02, front - 0.17),
      C.shadow,
    );
    if (level >= 2)
      beam(
        out,
        'timber',
        P(L.u, L.y - 0.04, front),
        P(R.u, R.y - 0.04, front),
        0.098,
        0.113,
        C.veranda,
      );
  }
  if (level >= 1) {
    const A = facade(px(center, d), F.along),
      y = b.grade + 0.48;
    fbox(out, 'timber', A, -1.64, 1.64, y, y + 2.64, -0.12, 0.16, C.beam);
    for (const s of [-1, 1])
      fbox(
        out,
        'timber',
        A,
        s * 0.85 - 0.73,
        s * 0.85 + 0.73,
        y + 0.035,
        y + 2.53,
        0.16,
        0.224,
        C.veranda,
      );
    fbox(out, 'timber', A, -0.048, 0.048, y + 0.07, y + 2.57, 0.22, 0.265, C.shadow);
    stair(out, center - 1.93, center + 1.93, d - 0.07, d + 3.18, y + 0.024, b.grade - 1.45, level);
  }
}

function wall(out, row, level) {
  for (let i = 1; i < row.points.length; i++) {
    const a = row.points[i - 1],
      b = row.points[i],
      A = wallFace(a.at, b.at),
      L = A.length;
    if (L < 0.16) continue;
    const y = a.top,
      low = Math.min(ground - 0.55, a.y - 0.41, b.y - 0.41);
    const trim = ground + 0.12;
    band(out, 'stone', A, -0.08, L + 0.08, low, trim, 0.234, C.base);
    fbox(out, 'earth', A, -0.08, L + 0.08, trim - 0.08, y - 0.06, -0.173, 0.202, C.earth);
    for (const s of [-1, 1]) {
      const p = [
        A.P(-0.12, y + 0.23, 0),
        A.P(-0.12, y - 0.1, s * 0.49),
        A.P(L + 0.12, y - 0.1, s * 0.49),
        A.P(L + 0.12, y + 0.23, 0),
      ];
      if (s < 0) p.reverse();
      quad4(out, 'tile', ...p, C.tile);
    }
    if (level >= 1) band(out, 'tile', A, -0.13, L + 0.13, y + 0.18, y + 0.28, 0.087, C.ridge);
    if (level >= 2) {
      for (const h of [trim + 0.15, trim + 0.51, trim + 0.98])
        fbox(out, 'earth', A, 0, L, h, h + 0.043, 0.196, 0.209, C.earthDark);
    }
  }
}

function ellipse(out, slot, u, v, rx, rz, y, n, outerColor, innerColor) {
  const p = (i, r) =>
    P(
      u + rx * r * Math.cos((i * 2 * Math.PI) / n),
      y,
      v + rz * r * Math.sin((i * 2 * Math.PI) / n),
    );
  for (let i = 0; i < n; i++) {
    quad4(out, slot, p(i, 0.82), p(i + 1, 0.82), p(i + 1, 1), p(i, 1), outerColor);
    tri(out, slot, P(u, y, v), p(i + 1, 0.82), p(i, 0.82), innerColor);
  }
}

function rock(out, r, group, level) {
  const n = [4, 5, 7, 9][level];
  const yaw = r.yaw;
  const limits = group
    .filter((other) => other !== r)
    .map((other) => {
      const delta = other.at.map((p, i) => p - r.at[i]);
      const distance = Math.hypot(...delta);
      return {
        normal: delta.map((d) => d / distance),
        offset: (distance * 0.97 * (r.rx + r.rz)) / (r.rx + r.rz + other.rx + other.rz),
      };
    });
  // Keep each stone centered at its mapped point while keeping adjacent stones visibly distinct.
  const fit = ([x, y, z]) => {
    const delta = [x - r.at[0], z - r.at[1]];
    let scale = 1;
    for (const { normal, offset } of limits) {
      const projected = dot(delta, normal);
      if (projected > offset) scale = Math.min(scale, offset / projected);
    }
    return [r.at[0] + delta[0] * scale, y, r.at[1] + delta[1] * scale];
  };
  const irregular = [1, 0.82, 1.09, 0.94, 1.07, 0.85, 0.9, 1.11, 0.92];
  const y0 = ground + 0.019;
  const peak = r.profile === 'peak',
    ledge = r.profile === 'ledge';
  const tip = xyz([r.at[0] + r.rx * (peak ? 0.29 : -0.16), r.at[1] - r.rz * 0.17], y0 + r.height);
  const circle = (k, i, radius) => {
    const theta = yaw + (i * Math.PI * 2) / n;
    const f = irregular[(i + r.id) % irregular.length];
    const x = r.at[0] + r.rx * radius * f * Math.cos(theta) + (k ? tip[0] - r.at[0] : 0) * k * 0.52;
    const z = r.at[1] + r.rz * radius * f * Math.sin(theta) + (k ? tip[2] - r.at[1] : 0) * k * 0.52;
    const h = k * (ledge ? 0.89 : peak ? 0.52 : 0.63) * r.height;
    return fit([x, y0 + h, z]);
  };
  if (level === 0) {
    for (let i = 0; i < n; i++)
      tri(out, 'stone', circle(0, i + 1, 1), circle(0, i, 1), fit(tip), C.rock);
    return;
  }
  for (let i = 0; i < n; i++) {
    const a = circle(0, i, 1),
      b = circle(0, i + 1, 1),
      A = circle(1, i, ledge ? 0.78 : 0.62),
      B = circle(1, i + 1, ledge ? 0.78 : 0.62);
    const tint = (i + r.id) % 4 === 0 ? C.rockLight : C.rock;
    quad4(out, 'stone', b, a, A, B, tint);
    tri(out, 'stone', B, A, fit(tip), tint);
  }
}

function groove(out, from, to, v, y) {
  if (to - from < 0.04) return;
  quad4(
    out,
    'gravel',
    P(from, y, v - 0.01),
    P(from, y, v + 0.01),
    P(to, y, v + 0.01),
    P(to, y, v - 0.01),
    C.rake,
  );
}
function raking(out, level) {
  const stride = level === 3 ? 0.235 : 0.36,
    y = ground + 0.011;
  for (let v = 0.23; v < 9.94; v += stride) {
    let at = -4.0;
    const overlaps = site.stones.flatMap(({ center: [x, z], radius: [a, b] }) => {
      const A = a + 0.52,
        B = b + 0.51,
        t = (v - z) / B;
      if (Math.abs(t) >= 1) return [];
      const c = A * Math.sqrt(1 - t * t);
      return [[x - c, x + c]];
    });
    for (const [a, b] of overlaps.sort((a, b) => a[0] - b[0])) {
      groove(out, at, a, v, y);
      at = Math.max(at, b);
    }
    groove(out, at, 19.37, v, y);
  }
  for (const {
    center: [u, v],
    radius: [a, b],
  } of site.stones) {
    const n = level === 3 ? 28 : 18;
    for (const ext of [0.17, 0.37]) {
      const p = (i, off) =>
        P(
          u + (a + ext + off) * Math.cos((i * 2 * Math.PI) / n),
          y,
          v + (b + ext + off) * Math.sin((i * 2 * Math.PI) / n),
        );
      for (let i = 0; i < n; i++)
        quad4(out, 'gravel', p(i, 0), p(i + 1, 0), p(i + 1, 0.018), p(i, 0.018), C.rake);
    }
  }
}

function garden(out, level) {
  extrude(out, 'stone', site.garden, -2.93, ground, C.base, {
    topSlot: 'gravel',
    topColor: C.gravel,
  });
  for (const g of site.stones) {
    const [u, v] = g.center,
      [a, b] = g.radius;
    if (level === 0) deck(out, 'accent', ring(u - a, u + a, v - b, v + b), ground + 0.013, C.moss);
    else
      ellipse(out, 'accent', u, v, a, b, ground + 0.014, level === 1 ? 8 : 16, C.mossEdge, C.moss);
    for (const r of g.rocks) rock(out, r, g.rocks, level);
  }
  if (level >= 2) raking(out, level);
}

function stoneFixtures(out, level) {
  if (level < 2) return;
  const { at, y } = site.basin;
  lathe(
    out,
    'stone',
    at,
    [
      [y, 0.43, 0.39],
      [y + 0.14, 0.49, 0.42],
      [y + 0.28, 0.45, 0.37],
      [y + 0.48, 0.42, 0.36],
    ],
    11,
    C.rock,
    { capTop: false },
  );
  const opening = [
    [-0.14, -0.104],
    [0.14, -0.104],
    [0.14, 0.132],
    [-0.14, 0.132],
  ].map(([u, v]) => [at[0] + u, at[1] + v]);
  const lip = Array.from({ length: 11 }, (_, i) => {
    const a = (i * Math.PI * 2) / 11;
    return [at[0] + Math.cos(a) * 0.42, at[1] + Math.sin(a) * 0.36];
  });
  if (
    !out.addCap(
      'stone',
      'palette:#ffffff',
      lip,
      [opening],
      () => y + 0.481,
      [0, 1, 0],
      (p) => p,
      C.rockLight,
    )
  )
    throw Error('Stone basin opening failed');
  deck(out, 'accent', opening, y + 0.4, C.shadow);
  for (const { at, y } of site.lamps) {
    lathe(
      out,
      'stone',
      at,
      [
        [y, 0.4, 0.4],
        [y + 0.16, 0.4, 0.4],
        [y + 0.19, 0.21, 0.21],
        [y + 0.7, 0.14, 0.14],
        [y + 0.78, 0.26, 0.26],
        [y + 1.11, 0.25, 0.25],
        [y + 1.16, 0.41, 0.41],
        [y + 1.32, 0.23, 0.23],
        [y + 1.48, 0.028, 0.028],
      ],
      6,
      C.base,
      { capTop: true },
    );
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  garden(mesh, level);
  for (const b of site.buildings) {
    body(mesh, b, level);
    if (b.kind === 'gable') plasterGable(mesh, b, level);
    else if (b.kind === 'karahafu') karahafu(mesh, b, level);
    else hippedRoof(mesh, b, level);
    if (b.id === site.hojo) veranda(mesh, b, level);
  }
  for (const row of site.walls) wall(mesh, row, level);
  stoneFixtures(mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
