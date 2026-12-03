import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  red: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  slate: { slot: 'roof', graph: 'tile_flat', roughness: 0.92 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.76 },
  clock: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.9 },
};
const wall = rgb('b29e86');
const rosy = rgb('a98d79');
const warm = rgb('b69780');
const brick = rgb('ab816e');
const band = rgb('bbab94');
const detail = rgb('aa977c');
const sky = rgb('5e6564');
const slate = rgb('6e7373');
const copper = rgb('78827b');
const charcoal = rgb('63594b');
const gold = rgb('c2ab76');
const h = (y) => site.floor + y;
const xyz = ([x, z], y) => [x, h(y), z];
const front = wallFace(...site.front);

function simplify(ring, tolerance) {
  const r = ring.slice();
  for (let pass = 0; pass < 2; pass++)
    for (let i = r.length - 1; i >= 0 && r.length > 4; i--) {
      const a = r[(i + r.length - 1) % r.length],
        b = r[i],
        c = r[(i + 1) % r.length];
      const X = c[0] - a[0],
        Z = c[1] - a[1],
        x = b[0] - a[0],
        z = b[1] - a[1];
      const len = Math.hypot(X, Z);
      if (
        Math.hypot(x, z) < tolerance * 0.48 ||
        (len > 0 &&
          x * X + z * Z >= 0 &&
          x * X + z * Z <= len * len &&
          Math.abs(x * Z - z * X) / len < tolerance)
      )
        r.splice(i, 1);
    }
  return r;
}

function splitAtRidge(ring, across) {
  return [-1, 1].map((side) =>
    ring.flatMap((a, i) => {
      const b = ring[(i + 1) % ring.length],
        l = across(a),
        r = across(b);
      const out = l * side >= 0 ? [a] : [];
      if (l * r < 0) {
        const t = l / (l - r);
        out.push(a.map((q, j) => q + (b[j] - q) * t));
      }
      return out;
    }),
  );
}

function roof(out, mesh, row, ring, eave, level) {
  const use = row.finish === 'copper' ? 'copper' : 'slate',
    tint = use === 'copper' ? copper : slate;
  const r = outwardRing(ring);
  if (row.shape === 'dome') {
    const q = row.width * 0.47;
    const curve =
      level === 0
        ? [
            [0, 1],
            [0.62, 0.89],
            [1, 0],
          ]
        : [
            [0, 0.82],
            [0.2, 1],
            [0.45, 0.94],
            [0.67, 0.67],
            [0.86, 0.36],
            [1, 0],
          ];
    lathe(
      out,
      use,
      row.center,
      curve.map(([y, k]) => [h(eave + row.rise * y), q * k, q * k]),
      [8, 12, 16, 24][level],
      tint,
    );
    return;
  }
  if (row.shape === 'pyramidal') {
    const apex = xyz(row.center, row.height);
    for (const [i, p] of r.entries())
      tri(out, use, xyz(p, eave), xyz(r[(i + 1) % r.length], eave), apex, tint);
    return;
  }
  const [X, Z] = row.axis;
  const across = ([x, z]) => -Z * (x - row.center[0]) + X * (z - row.center[1]);
  const roofHeight = (q) =>
    eave +
    row.rise *
      Math.max(
        0,
        row.shape === 'skillion'
          ? 0.5 + across(q) / row.width
          : 1 - Math.abs(across(q)) / (row.width / 2),
      );
  for (const section of splitAtRidge(r, across)) {
    if (section.length < 3) continue;
    mesh.addCap(
      use,
      'palette:#ffffff',
      section,
      [],
      (q) => h(roofHeight(q)),
      [0, 1, 0],
      (q) => q,
      tint,
    );
    for (const [i, a] of section.entries()) {
      const b = section[(i + 1) % section.length];
      if (Math.abs(across(a)) < 0.0001 && Math.abs(across(b)) < 0.0001) continue;
      const u = roofHeight(a),
        v = roofHeight(b);
      if (u - eave > 0.007 && v - eave > 0.007)
        quad4(out, 'wall', xyz(a, eave), xyz(b, eave), xyz(b, v), xyz(a, u), warm);
      else if (u - eave > 0.007) tri(out, 'wall', xyz(a, eave), xyz(b, eave), xyz(a, u), warm);
      else if (v - eave > 0.007) tri(out, 'wall', xyz(a, eave), xyz(b, eave), xyz(b, v), warm);
    }
  }
}

function arch(
  out,
  F,
  u,
  y,
  w,
  high,
  level,
  { shade = sky, surround = detail, depth = 0.05, wide = false } = {},
) {
  if ((level === 1 || (level === 2 && w < 1.28)) && !wide) {
    const p = (a, b) => F.P(u + a, h(y + b), depth);
    const curve = roundArch(w / 2, 6)
      .reverse()
      .map(([a, b]) => p(a, high - w / 2 + b));
    fan(out, 'glass', [p(-w / 2, 0), p(w / 2, 0), ...curve], shade);
    return;
  }
  opening(out, F, u, h(y), w, high, {
    head: 'round',
    glassSlot: 'glass',
    frameSlot: 'stone',
    glass: shade,
    frame: surround,
    frameWidth: wide ? 0.32 : 0.155,
    frameDepth: wide ? 0.28 : 0.13,
    d: depth,
    mullions: level >= 3 && w > 1.4 && !wide ? 1 : 0,
    sill: !wide,
  });
}

function bellStage(out, ring, row, eave, level) {
  if (row.ring.length !== 4) return;
  const tall = row.height > 52,
    tops = tall ? [eave - 4.54] : [eave - 10.1, eave - 4.59];
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    for (const y of tops) {
      const width = Math.min(tall ? 1.12 : 1.75, F.length * 0.23);
      for (const t of [0.34, 0.66]) arch(out, F, F.length * t, y, width, tall ? 3.85 : 3.16, level);
    }
    if (level >= 2) {
      for (const y of [14.1, 26.9, eave - 1.18])
        fbox(out, 'stone', F, 0.024, F.length - 0.024, h(y), h(y + 0.32), 0.015, 0.19, band);
      if (!tall)
        for (const u of [0.45, F.length - 0.45])
          fbox(out, 'red', F, u - 0.23, u + 0.23, h(16.8), h(eave - 0.3), 0.02, 0.16, brick);
    }
  }
}

function elevations(out, ring, row, eave, level) {
  if (level === 0 || row.base > 38) return;
  if ([882798270, 882798271, 882816236, 882816237].includes(row.id)) {
    bellStage(out, ring, row, eave, level);
    return;
  }
  if ([882870543, 882870540, 882870541, 882923584].includes(row.id)) return;
  const minY = row.base || 13.2;
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    if (F.length < 1.49) continue;
    const high =
      row.use === 'nave' && F.length > 12
        ? 5.95
        : Math.max(1.35, Math.min(4.35, (eave - minY) * 0.33));
    const n = Math.max(1, Math.round(F.length / (row.use === 'nave' ? 8.1 : 4.3)));
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * F.length) / n,
        w = Math.min(F.length * 0.49, row.use === 'nave' ? 1.7 : 0.94);
      const y = Math.min(eave - high - 0.7, Math.max(minY + 1, eave - high - 2.4));
      arch(out, F, u, y, w, high, level);
    }
  }
  if (level >= 2)
    ribbon(out, 'stone', ring, eave + site.floor - 0.73, eave + site.floor - 0.43, band, {
      offset: 0.12,
      inset: 0.02,
      minLength: 0.46,
    });
}

function mass(out, mesh, level) {
  const core = simplify(site.outline, [0.77, 0.27, 0.17, 0.105][level]);
  extrude(mesh, 'wall', core, site.foundation, h(15.6), wall);
  for (const row of site.parts) {
    if (level === 0 && [882923584, 882870540, 882870541].includes(row.id)) continue;
    const ring = outwardRing(simplify(row.ring, level === 0 ? 0.32 : 0.045));
    const eave = row.height - row.rise;
    if (eave > row.base + 0.02) {
      const footing = row.base > 0 ? h(row.base) : site.foundation + 0.04;
      const face =
        row.id === 882798268 || row.id === 882798269 ? warm : row.use === 'east' ? rosy : wall;
      extrude(mesh, 'wall', ring, footing, h(eave), face, { top: false });
    }
    if (row.rise >= 0.01) roof(out, mesh, row, ring, eave, level);
    elevations(out, ring, row, eave, level);
  }
}

function westFront(out, level) {
  if (level === 0) return;
  const w = front.length;
  for (const side of [0.211, 0.789]) {
    const u = w * side;
    arch(out, front, u, 0.17, 2.1, 4.9, level, { shade: charcoal, depth: 0.17, wide: true });
    const P = (a, b) => front.P(u + a, h(b), 0.138);
    const curve = roundArch(3.57, level === 1 ? 6 : 12);
    for (const [i, [a, b]] of curve.slice(0, -1).entries()) {
      const [c, d] = curve[i + 1];
      quad4(
        out,
        i % 2 ? 'stone' : 'red',
        P(a, 5.9 + b),
        P(c, 5.9 + d),
        P(c * 1.074, 5.9 + d * 1.074 + 0.08),
        P(a * 1.074, 5.9 + b * 1.074 + 0.08),
        i % 2 ? band : brick,
      );
    }
    for (const y of [11.87, 16.05])
      for (const k of [-1, 0, 1, 2])
        arch(out, front, u + (k - 0.5) * 1.76, y, 1.25, 3.23, level, { depth: 0.14 });
  }
  for (const y of [1.03, 10.48, 15.66, 19.71, 24.12])
    fbox(out, 'stone', front, 0.025, w - 0.025, h(y), h(y + 0.21), 0.018, 0.19, band);
  if (level === 1) return;
  for (const u of [w * 0.07, w * 0.139, w * 0.342, w * 0.657, w * 0.861, w * 0.93])
    fbox(out, 'stone', front, u - 0.13, u + 0.13, h(0.08), h(10.46), 0.025, 0.27, detail);
  const tower = site.parts.find((row) => row.id === 882798271);
  const ring = outwardRing(tower.ring);
  const faces = ring.map((point, i) => wallFace(point, ring[(i + 1) % ring.length]));
  const F = faces.reduce((a, b) => (a.normal[0] < b.normal[0] ? a : b));
  const at = (x, z) => F.P(F.length / 2 + x, h(33.73 + z), 0.19);
  const center = at(0, 0);
  for (let i = 0; i < 12; i++) {
    const theta = (i * Math.PI) / 6,
      x = Math.cos(theta),
      z = Math.sin(theta);
    beam(out, 'clock', at(x * 1.43, z * 1.43), at(x * 1.72, z * 1.72), 0.1, 0.1, gold);
  }
  beam(out, 'clock', center, at(-0.42, 0.91), 0.105, 0.105, gold);
  beam(out, 'clock', center, at(0.95, 0.27), 0.12, 0.118, gold);
}

function cathedral(out, level) {
  const mesh = withFootprintCaps(out);
  mass(out, mesh, level);
  westFront(out, level);
  for (const item of site.parts.filter((row) => row.height === 64 || row.id === 882870542)) {
    const [x, z] = item.center,
      y = h(item.height);
    beam(out, 'clock', [x, y - 0.15, z], [x, y + 1.26, z], 0.14, 0.14, gold);
    if (level >= 1)
      beam(out, 'clock', [x - 0.47, y + 0.81, z], [x + 0.47, y + 0.81, z], 0.112, 0.104, gold);
  }
}

export const buildSkyline = (out) => cathedral(out, 0);
export const buildDistrict = (out) => cathedral(out, 1);
export const buildStreet = (out) => cathedral(out, 2);
export const buildCloseup = (out) => cathedral(out, 3);
export const buildMaster = buildCloseup;
