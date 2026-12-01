import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  pale: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  shingle: { slot: 'roof', graph: 'shingle_asphalt', roughness: 0.86 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.91 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.86 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.68 },
};
const C = {
  brick: rgb('8b584d'),
  spandrel: rgb('995f4e'),
  shaded: rgb('755043'),
  brickTrim: rgb('966557'),
  mortar: rgb('aa8271'),
  white: rgb('e6e4d9'),
  lowerWhite: rgb('d8d4c6'),
  soffit: rgb('c7c1ae'),
  floor: rgb('a59c87'),
  stone: rgb('b7b0a1'),
  step: rgb('857e70'),
  shingle: rgb('626878'),
  mainRoof: rgb('727682'),
  tin: rgb('777c87'),
  glass: rgb('51606c'),
  fanGlass: rgb('47535b'),
  wood: rgb('303d31'),
  panels: rgb('30332f'),
};
const { u, v } = site.axes;
const orient = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const wrap = (buffer) => ({
  addQuad(s, m, p, n, uv, c) {
    buffer.addQuad(s, m, p.map(orient), orient(n), uv, c);
  },
  addTriangle(s, m, p, n, uv, c) {
    buffer.addTriangle(s, m, p.map(orient), orient(n), uv, c);
  },
});
const box = (out, slot, x0, x1, y0, y1, z0, z1, c, bottom = false) =>
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], c, { bottom });
const west = (x) => facade([x, 0], [0, 1]),
  east = (x) => facade([x, 0], [0, -1]);
const north = (z) => facade([0, z], [-1, 0]),
  south = (z) => facade([0, z], [1, 0]);
function face(out, F, slot, a, b, y0, y1, c, d = 0) {
  if (b - a > 0.001 && y1 - y0 > 0.001)
    quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), c);
}
function displayGlass(out, F, a, b, y0, y1, d) {
  // Select one field from the shared sliding-window glass and let the modeled rails frame it.
  out.addQuad(
    'glass',
    'metric:uv',
    [F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d)],
    [F.normal[0], 0, F.normal[1]],
    [
      [0.164, 0.19],
      [0.337, 0.19],
      [0.337, 0.81],
      [0.164, 0.81],
    ],
    C.fanGlass,
  );
}
function windowOrDoor(out, F, [u, low, width, height, kind], lod) {
  const a = u - width / 2,
    b = u + width / 2,
    end = low + height,
    d = lod >= 2 ? -0.098 : -0.062;
  const door = kind === 'door' || kind === 'display',
    display = kind === 'display',
    cellar = kind === 'cellar',
    shutters = kind === 'shutters';
  face(out, F, door ? 'wood' : 'glass', a, b, low, end, door ? C.wood : C.glass, d);
  quad4(out, 'brick', F.P(a, end, d), F.P(b, end, d), F.P(b, end, 0), F.P(a, end, 0), C.shaded);
  quad4(out, 'brick', F.P(a, low, 0), F.P(b, low, 0), F.P(b, low, d), F.P(a, low, d), C.shaded);
  if (lod >= 2) {
    quad4(out, 'brick', F.P(a, low, 0), F.P(a, end, 0), F.P(a, end, d), F.P(a, low, d), C.shaded);
    quad4(out, 'brick', F.P(b, low, d), F.P(b, end, d), F.P(b, end, 0), F.P(b, low, 0), C.shaded);
  }
  for (const [x, z] of [
    [a - 0.075, a + 0.031],
    [b - 0.031, b + 0.075],
  ])
    fbox(out, 'pale', F, x, z, low, end, -0.028, 0.061, C.white);
  fbox(out, 'pale', F, a - 0.075, b + 0.075, end - 0.035, end + 0.081, -0.031, 0.067, C.white);
  if (display) {
    if (lod >= 2) {
      const g = 0.085;
      displayGlass(out, F, a + g, b - g, low + 0.15, end - 0.13, d + 0.019);
      fbox(out, 'wood', F, a + g, b - g, low + 0.617, low + 0.65, d + 0.02, d + 0.043, C.wood);
      fbox(
        out,
        'wood',
        F,
        u - 0.018,
        u + 0.018,
        low + 0.16,
        end - 0.13,
        d + 0.02,
        d + 0.043,
        C.wood,
      );
      fbox(out, 'pale', F, u - 0.24, u + 0.24, end + 0.194, end + 0.355, 0.035, 0.064, C.stone);
    } else {
      displayGlass(out, F, a + 0.054, b - 0.054, low + 0.13, end - 0.087, d + 0.014);
    }
    return;
  }
  if (door) {
    if (lod >= 2)
      for (const x of [u - width * 0.253, u + width * 0.253]) {
        for (const [y0, y1] of [
          [0.12, 0.36],
          [0.46, 0.71],
          [0.79, 0.91],
        ])
          fbox(
            out,
            'wood',
            F,
            x - width * 0.17,
            x + width * 0.17,
            low + height * y0,
            low + height * y1,
            d,
            d + 0.03,
            C.panels,
          );
      }
    return;
  }
  fbox(out, 'stone', F, a - 0.115, b + 0.115, low - 0.078, low + 0.013, -0.012, 0.102, C.stone);
  const bars = cellar ? [0.5] : lod >= 2 ? [0.165, 0.33, 0.5, 0.67, 0.835] : [0.5];
  for (const q of bars)
    fbox(
      out,
      'pale',
      F,
      a,
      b,
      low + height * q - 0.014,
      low + height * q + 0.014,
      d,
      d + 0.031,
      C.white,
    );
  if (lod >= 2)
    for (const f of [0.25, 0.5, 0.75]) {
      const x = a + width * f;
      fbox(out, 'pale', F, x - 0.011, x + 0.011, low, end, d, d + 0.032, C.white);
    }
  if (shutters && lod >= 1)
    for (const [left, right] of [
      [a - 0.45, a - 0.092],
      [b + 0.092, b + 0.45],
    ]) {
      fbox(out, 'wood', F, left, right, low + 0.02, end - 0.02, 0.03, 0.08, C.wood);
      if (lod === 3)
        for (let i = 1; i < 22; i++) {
          const y = low + ((height - 0.09) * i) / 22;
          fbox(
            out,
            'wood',
            F,
            left + 0.04,
            right - 0.04,
            y - 0.008,
            y + 0.008,
            0.08,
            0.1,
            C.panels,
          );
        }
    }
}
function facadeWithOpenings(out, F, a, b, low, high, openings, lod) {
  if (lod === 0) {
    face(out, F, 'brick', a, b, low, high, C.brick);
    return;
  }
  const bands = [...new Set([low, high, ...openings.flatMap((w) => [w[1], w[1] + w[3]])])].sort(
    (a, b) => a - b,
  );
  for (let i = 1; i < bands.length; i++) {
    const y0 = bands[i - 1],
      y1 = bands[i],
      mid = (y0 + y1) * 0.5;
    let cursor = a;
    const holes = openings
      .filter((w) => mid > w[1] && mid < w[1] + w[3])
      .sort((a, b) => a[0] - b[0]);
    for (const [center, _, width] of holes) {
      face(out, F, 'brick', cursor, center - width * 0.5, y0, y1, C.brick);
      cursor = center + width * 0.5;
    }
    face(out, F, 'brick', cursor, b, y0, y1, C.brick);
  }
  for (const o of openings) windowOrDoor(out, F, o, lod);
}
function roofFace(out, a, b, p, q, tint, lod) {
  quad4(out, 'shingle', a, b, q, p, tint);
  if (lod < 2) return;
  const count = lod === 3 ? 21 : 12;
  const between = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  for (let i = 1; i < count; i++) {
    const f = i / count;
    const a0 = between(a, p, f - 0.004),
      a1 = between(a, p, f);
    const b0 = between(b, q, f - 0.004),
      b1 = between(b, q, f);
    for (const k of [a0, b0, a1, b1]) k[1] += 0.018;
    quad4(out, 'shingle', a0, b0, b1, a1, i % 4 === 0 ? C.tin : tint);
  }
}
function capStack(out, x, z, w, d, base, top, lod) {
  box(out, 'brick', x - w / 2, x + w / 2, base, top - 0.09, z - d / 2, z + d / 2, C.brick);
  if (lod)
    box(
      out,
      'brick',
      x - w * 0.54,
      x + w * 0.54,
      top - 0.19,
      top - 0.08,
      z - d * 0.54,
      z + d * 0.54,
      C.brickTrim,
    );
  box(
    out,
    'stone',
    x - w * 0.56,
    x + w * 0.56,
    top - 0.08,
    top,
    z - d * 0.56,
    z + d * 0.56,
    C.step,
  );
}
function voidsAndPiers(
  out,
  F,
  a,
  b,
  num,
  rangeFloor,
  top,
  spring,
  pier,
  depth,
  lod,
  formal = false,
) {
  const span = (b - a) / num,
    yBase = -0.62;
  const fasciaTop = top,
    archRise = formal ? 0.85 : 0.93;
  for (let i = 0; i <= num; i++) {
    const p = a + span * i,
      l = Math.max(a, p - pier),
      r = Math.min(b, p + pier);
    fbox(out, 'brick', F, l, r, yBase, fasciaTop, -depth, 0, C.brick);
    if (lod) {
      const inner = -depth - 0.007;
      quad4(
        out,
        'pale',
        F.P(r, spring, inner),
        F.P(l, spring, inner),
        F.P(l, fasciaTop, inner),
        F.P(r, fasciaTop, inner),
        C.white,
      );
      const height = rangeFloor(p);
      fbox(
        out,
        'brick',
        F,
        l - 0.047,
        r + 0.047,
        height - 0.22,
        height + 0.18,
        -depth - 0.022,
        0.071,
        C.shaded,
      );
      fbox(
        out,
        'brick',
        F,
        l - 0.017,
        r + 0.017,
        spring - 0.085,
        spring - 0.018,
        -depth - 0.015,
        0.058,
        C.brickTrim,
      );
    }
    if (i === num) continue;
    const width = span * 0.5 - pier,
      c = p + span * 0.5,
      seg = lod === 0 ? 4 : lod === 1 ? 8 : lod === 2 ? 15 : 21;
    const arch = roundArch(width, seg).map(([a, b]) => [a + c, spring + b * archRise]);
    const band = roundArch(width + 0.16, seg).map(([a, b]) => [a + c, spring + b * archRise]);
    for (let j = 1; j < arch.length; j++) {
      const [u0, h0] = arch[j - 1],
        [u1, h1] = arch[j];
      quad4(
        out,
        'brick',
        F.P(u0, h0),
        F.P(u1, h1),
        F.P(u1, fasciaTop),
        F.P(u0, fasciaTop),
        C.brick,
      );
      quad4(
        out,
        'pale',
        F.P(u1, h1, -depth),
        F.P(u0, h0, -depth),
        F.P(u0, fasciaTop, -depth),
        F.P(u1, fasciaTop, -depth),
        C.white,
      );
      quad4(
        out,
        'brick',
        F.P(u0, h0, -depth),
        F.P(u1, h1, -depth),
        F.P(u1, h1),
        F.P(u0, h0),
        C.shaded,
      );
      if (lod >= 1) {
        const [bu, bh] = band[j - 1],
          [eu, eh] = band[j];
        const material = formal && j === Math.floor(seg / 2) + 1 ? 'pale' : 'brick';
        quad4(
          out,
          material,
          F.P(u0, h0, 0.027),
          F.P(u1, h1, 0.027),
          F.P(eu, eh, 0.027),
          F.P(bu, bh, 0.027),
          material === 'pale' ? C.white : C.spandrel,
        );
      }
    }
    if (formal) {
      const top = fasciaTop - 0.006,
        head = spring + width * archRise + 0.01;
      quad4(
        out,
        'pale',
        F.P(c - 0.13, head, 0.037),
        F.P(c + 0.13, head, 0.037),
        F.P(c + 0.185, top, 0.037),
        F.P(c - 0.185, top, 0.037),
        C.white,
      );
    }
  }
}
const { z0, z1, front, back, inside, floorControls, roomCenters } = site.aisle;
const linear = (ab, z) => ab[0] + ((ab[1] - ab[0]) * (z - z0)) / (z1 - z0);
function corridorY(z) {
  for (let i = 1; i < floorControls.length; i++) {
    const [a, lo] = floorControls[i - 1],
      [b, hi] = floorControls[i];
    if (z <= b) return lo + ((hi - lo) * (z - a)) / (b - a);
  }
  return floorControls.at(-1)[1];
}
function row(out, lod) {
  const f = wallFace([front[0], z0], [front[1], z1]);
  const tileTop = 3.554,
    brickTop = 3.205;
  voidsAndPiers(
    out,
    f,
    0,
    f.length,
    12,
    (t) => corridorY(z0 + ((z1 - z0) * t) / f.length),
    brickTop,
    1.827,
    0.25,
    0.375,
    lod,
    true,
  );
  voidsAndPiers(
    out,
    north(z0),
    -inside[0],
    -front[0],
    1,
    () => corridorY(z0),
    brickTop,
    1.811,
    0.25,
    0.34,
    lod,
  );
  voidsAndPiers(
    out,
    south(z1),
    front[1],
    inside[1],
    1,
    () => corridorY(z1),
    brickTop,
    1.811,
    0.25,
    0.34,
    lod,
  );
  // A long gently skewed faÃƒÆ’Ã‚Â§ade. Its canopy and narrow sill use the same fitted endpoints.
  for (const [a, b, depth] of [
    [brickTop, 3.283, 0.076],
    [3.283, 3.396, 0.115],
    [3.396, tileTop, 0.178],
  ])
    fbox(out, 'pale', f, -0.074, f.length + 0.074, a, b, -2.64, depth, C.white, { bottom: true });
  for (let i = 1; i < floorControls.length; i++) {
    const [a, lo] = floorControls[i - 1],
      [b, hi] = floorControls[i];
    const x0 = linear(front, a),
      x1 = linear(front, b),
      p0 = linear(inside, a),
      p1 = linear(inside, b);
    quad4(out, 'paving', [x1, hi, b], [p1, hi, b], [p0, lo, a], [x0, lo, a], C.floor);
    quad4(out, 'stone', [x0, lo, a], [x1, hi, b], [x1, hi - 0.19, b], [x0, lo - 0.19, a], C.step);
  }
  const wallIn = wallFace([inside[0], z0], [inside[1], z1]),
    wallEast = wallFace([back[1], z1], [back[0], z0]);
  const roomOpenings = roomCenters.map((z, i) => {
    const floor = corridorY(z);
    const room = 5 + i * 2,
      raised = room === 15 ? 0.27 : 0.092;
    return [
      ((z - z0) / (z1 - z0)) * wallIn.length,
      floor + raised,
      0.99,
      i === 4 ? 2.05 : 1.97,
      room === 13 ? 'display' : 'door',
    ];
  });
  const rearWindows = roomCenters.map((z) => [
    ((z1 - z) / (z1 - z0)) * wallEast.length,
    corridorY(z) + 0.79,
    1.078,
    1.58,
    'shutters',
  ]);
  facadeWithOpenings(out, wallIn, 0, wallIn.length, -0.85, tileTop, roomOpenings, lod);
  facadeWithOpenings(out, wallEast, 0, wallEast.length, -0.85, tileTop, rearWindows, lod);
  facadeWithOpenings(out, north(z0), -back[0], -inside[0], -0.85, tileTop, [], lod);
  facadeWithOpenings(out, south(z1), inside[1], back[1], -0.85, tileTop, [], lod);
  for (const [x, z, t] of [
    [front[0], z0, back[0]],
    [front[1], z1, back[1]],
  ]) {
    box(out, 'pale', x - 0.156, t + 0.205, brickTop, tileTop, z - 0.143, z + 0.143, C.white, true);
  }
  for (let i = 0; i < roomCenters.length; i++) {
    const z = roomCenters[i],
      x = linear(inside, z),
      y = corridorY(z);
    const rise = i === 5 ? 0.27 : 0.092;
    box(out, 'stone', x - 0.31, x + 0.014, y - 0.029, y + rise, z - 0.558, z + 0.559, C.step);
    if (i === 5)
      box(
        out,
        'stone',
        x - 0.58,
        x - 0.278,
        y - 0.027,
        y + rise * 0.55,
        z - 0.525,
        z + 0.526,
        C.stone,
      );
  }
  const A = [front[0] - 0.183, tileTop + 0.014, z0 - 0.156],
    B = [back[0] + 0.18, tileTop + 0.014, z0 - 0.156];
  const D = [front[1] - 0.183, tileTop + 0.014, z1 + 0.158],
    C1 = [back[1] + 0.18, tileTop + 0.014, z1 + 0.158];
  const p = [-0.049, 4.807, z0 + 2.31],
    q = [0.115, 4.807, z1 - 2.34];
  roofFace(out, A, D, p, q, C.shingle, lod);
  roofFace(out, C1, B, q, p, C.shingle, lod);
  tri(out, 'shingle', B, A, p, C.shingle);
  tri(out, 'shingle', D, C1, q, C.shingle);
  for (const i of [0, 2, 4]) {
    const z = (roomCenters[i] + roomCenters[i + 1]) * 0.5;
    capStack(out, 0.67 + 0.013 * z, z, 0.82, 0.67, 4.53, 5.48, lod);
  }
}
function build(mesh, lod) {
  row(wrap(mesh), lod);
}
export const buildSkyline = (m) => build(m, 0);
export const buildDistrict = (m) => build(m, 1);
export const buildStreet = (m) => build(m, 2);
export const buildCloseup = (m) => build(m, 3);
export const buildMaster = buildCloseup;
