import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.95 },
  lacquer: { slot: 'trim', graph: 'wood_vertical', roughness: 0.92 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  slate: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.89 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.94 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  shadow: { slot: 'window', localRef: 'palette:#434641', roughness: 0.92 },
};
const C = {
  red: rgb('a35543'),
  green: rgb('6d8270'),
  jade: rgb('55766a'),
  granite: rgb('aca69c'),
  tile: rgb('545954'),
  stone: rgb('d5cfc0'),
  ochre: rgb('d8cdaa'),
  brick: rgb('a26353'),
  copper: rgb('708d73'),
  dark: rgb('4c5049'),
  cream: rgb('d8c8ae'),
};
const dot = (p, o, a) => (p[0] - o[0]) * a[0] + (p[1] - o[1]) * a[1];
const at = (b, u, v) => [
  b.origin[0] + u * b.axis[0] + v * b.cross[0],
  b.origin[1] + u * b.axis[1] + v * b.cross[1],
];
const rect = (b, a, l, c, h) => [at(b, a, l), at(b, c, l), at(b, c, h), at(b, a, h)];
const point = (p, y) => [Math.fround(p[0]), Math.fround(y), Math.fround(p[1])];
const cap = (out, slot, ring, y, color, holes = []) =>
  out.addCap(
    slot,
    'metric:uv',
    ring,
    holes,
    typeof y === 'number' ? () => y : y,
    [0, 1, 0],
    (p) => p,
    color,
  );
const walls = (ring) => outwardRing(ring).map((p, i, r) => wallFace(p, r[(i + 1) % r.length]));
function hip(out, b, a, l, c, h, base, crest, slot, tone, detail) {
  const steps = detail > 1 ? 4 : detail ? 2 : 1;
  const layers = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps,
      d = (h - l) * 0.5 * t;
    const u = (c - a) * 0.16 * t;
    const y = base + (crest - base) * t * (0.47 + 0.53 * t);
    return outwardRing(rect(b, a + u, l + d - 0.06 * t, c - u, h - d + 0.06 * t)).map((p) =>
      point(p, y),
    );
  });
  for (let i = 1; i < layers.length; i++) {
    const a = layers[i - 1],
      b = layers[i];
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      tri(out, slot, a[j], a[k], b[k], tone);
      tri(out, slot, a[j], b[k], b[j], tone);
    }
  }
  cap(
    out,
    slot,
    layers.at(-1).map((p) => [p[0], p[2]]),
    crest,
    tone,
  );
}

function hall(out, b, detail) {
  const { grade, foundation, h, rise, kind } = b;
  const footprint = detail > 1 ? b.ring : b.bodyLow;
  const [a, c, l, r] = b.extent,
    mid = (l + r) * 0.5;
  const eave = grade + h,
    gate = kind === 'gate',
    porch = kind === 'porch';
  const raised = kind === 'royal' ? 0.91 : gate ? 0.14 : 0.38;
  const enclosedHall = kind === 'royal' || kind === 'two-storey';
  const ring = enclosedHall ? rect(b, a + 0.66, l + 0.53, c - 0.66, r - 0.53) : footprint;
  const f = facade(b.origin, b.axis);
  extrude(out, 'granite', footprint, foundation, grade + raised, C.granite);
  if (gate || porch) {
    const u1 = [a + 0.28, (a + c) * 0.5, c - 0.28];
    for (const v of [l + 0.23, r - 0.23]) {
      for (const u of !detail
        ? [a + 0.53, c - 0.53]
        : porch
          ? u1
          : [a + 0.55, a + (c - a) * 0.27, c - (c - a) * 0.27, c - 0.55]) {
        fbox(
          out,
          porch ? 'limestone' : 'timber',
          f,
          u - 0.15,
          u + 0.15,
          grade + raised,
          eave - 0.11,
          v - 0.15,
          v + 0.15,
          porch ? C.cream : C.red,
        );
      }
    }
  } else {
    const upper = detail || !['royal', 'two-storey'].includes(kind) ? eave - 0.18 : eave - 0.24;
    extrude(out, 'timber', ring, grade + raised, upper, C.red);
  }
  const lower = b.way === 181574577 || kind === 'two-storey';
  const height = (p) => {
    const u = dot(p, b.origin, b.axis),
      v = dot(p, b.origin, b.cross),
      t = Math.max(0, 1 - Math.abs(v - mid) / ((r - l) * 0.5));
    const end = Math.max(
      0.38,
      Math.min(1, 0.43 + Math.min(u - a, c - u) / Math.max(1, (c - a) * 0.18)),
    );
    return eave + (lower ? rise * 0.46 : rise) * t * (0.62 + 0.38 * t) * end;
  };
  if (!detail || enclosedHall)
    hip(
      out,
      b,
      a + 0.1,
      l + 0.1,
      c - 0.1,
      r - 0.1,
      eave,
      lower ? eave + rise * 0.46 : b.top,
      'slate',
      C.tile,
      detail,
    );
  else
    for (const [roof, ...holes] of b.roofSections) cap(out, 'slate', roof, height, C.tile, holes);
  if (lower) {
    const pad = (c - a) * 0.17,
      wallY = eave + rise * 0.51;
    const range = (r - l) * 0.17;
    extrude(
      out,
      'timber',
      rect(b, a + pad, l + range, c - pad, r - range),
      eave + 0.14,
      wallY,
      C.red,
    );
    hip(
      out,
      b,
      a + pad - 0.26,
      l + range - 0.19,
      c - pad + 0.26,
      r - range + 0.19,
      wallY,
      b.top,
      'slate',
      C.tile,
      detail,
    );
  }
  if (!detail) return;
  for (const wall of walls(ring)) {
    const { length } = wall;
    if (length < 2.51) continue;
    fbox(
      out,
      'lacquer',
      wall,
      0.019,
      length - 0.019,
      eave - 0.43,
      eave + 0.013,
      -0.085,
      0.13,
      C.jade,
    );
    if (detail === 1) continue;
    const count = Math.max(1, Math.round(length / (detail === 3 ? 3.31 : 4.92)));
    for (let i = 0; i < count; i++) {
      const u = (length * (i + 0.5)) / count,
        w = Math.min(0.82, (length / count) * 0.4);
      if (!porch && !gate)
        fbox(
          out,
          'lacquer',
          wall,
          u - w,
          u + w,
          grade + raised + 0.18,
          eave - 0.88,
          -0.05,
          0.048,
          C.green,
        );
      if (detail === 3) {
        fbox(
          out,
          'timber',
          wall,
          u - w - 0.19,
          u - w + 0.015,
          grade + raised,
          eave - 0.23,
          -0.039,
          0.107,
          C.red,
        );
        fbox(out, 'lacquer', wall, u - w, u + w, eave - 0.68, eave - 0.45, 0.014, 0.17, C.green);
      }
    }
  }
}

function portico(out, b, detail) {
  const [a, c, , r] = b.extent,
    mid = (a + c) * 0.5;
  const f = facade(b.center, b.axis),
    w = Math.min(9.95, (c - a) * 0.23),
    y = b.grade + 1.27,
    eave = b.roofY - 2.84;
  for (let i = 0, n = detail ? 5 : 2; i < n; i++) {
    fbox(
      out,
      'granite',
      f,
      -w - 0.61,
      w + 0.61,
      b.foundation,
      (y * (i + 1)) / n + b.grade * (1 - (i + 1) / n),
      4.15 - i * 0.39,
      4.55 - i * 0.39,
      C.granite,
    );
  }
  const count = detail ? 6 : 4;
  for (let i = 0; i < count; i++) {
    const u = -w + (2 * w * i) / (count - 1);
    const p = at(b, mid + u, r + 1.75);
    tower(out, 'limestone', p, 0.45, detail > 1 ? 12 : 7, y, eave - 0.68, C.stone);
    fbox(out, 'limestone', f, u - 0.65, u + 0.65, eave - 0.81, eave - 0.42, 1.1, 2.42, C.stone);
  }
  fbox(out, 'limestone', f, -w - 0.84, w + 0.84, eave - 0.44, eave, 0, 2.99, C.stone);
  tri(
    out,
    'limestone',
    f.P(-w - 0.77, eave, 2.98),
    f.P(w + 0.77, eave, 2.98),
    f.P(0, b.roofY, 2.98),
    C.stone,
  );
  quad4(
    out,
    'copper',
    f.P(-w - 0.88, eave, 3.01),
    f.P(0, b.roofY, 3.01),
    f.P(0, b.roofY, -0.41),
    f.P(-w - 0.88, eave, -0.41),
    C.tile,
  );
  quad4(
    out,
    'copper',
    f.P(0, b.roofY, 3.01),
    f.P(w + 0.88, eave, 3.01),
    f.P(w + 0.88, eave, -0.41),
    f.P(0, b.roofY, -0.41),
    C.tile,
  );
}

function masonry(out, b, detail) {
  const revival = b.kind === 'revival';
  const tone = revival ? C.brick : C.stone,
    slot = revival ? 'brick' : 'limestone';
  const eave = b.roofY - (revival ? 3.88 : 0);
  const ring = detail > 1 ? b.ring : b.bodyLow;
  extrude(out, slot, ring, b.foundation, eave, tone, {
    topSlot: revival ? 'copper' : 'limestone',
    topColor: revival ? C.copper : tone,
  });
  if (revival) {
    const [a, c, l, r] = b.extent;
    hip(
      out,
      b,
      a + 0.4,
      l + 0.48,
      c - 0.54,
      r - 0.63,
      eave - 0.14,
      b.roofY,
      'copper',
      C.copper,
      detail,
    );
  }
  if (b.kind === 'classical') portico(out, b, detail);
  if (!detail) return;
  for (const f of walls(ring)) {
    if (f.length < 3.38) continue;
    const levels = revival ? 3 : 2;
    const count = Math.max(1, Math.round(f.length / (detail === 3 ? 3.54 : 6.1)));
    fbox(out, 'limestone', f, 0, f.length, eave - 0.53, eave + 0.012, -0.1, 0.12, C.cream);
    for (let floor = 0; floor < levels; floor++) {
      const y = b.grade + 1.34 + floor * (revival ? 2.55 : 4.1);
      for (let j = 0; j < count; j++) {
        const u = (f.length * (j + 0.5)) / count;
        opening(out, f, u, y, revival ? 1.11 : 1.24, revival ? 1.62 : 2.53, {
          head: revival ? 'round' : 'flat',
          glassSlot: 'shadow',
          frameSlot: 'limestone',
          glass: C.dark,
          frame: C.cream,
          frameWidth: detail === 3 ? 0.16 : 0,
          frameDepth: 0.14,
          mullions: detail === 3 ? 1 : 0,
          transoms: detail === 3 ? 1 : 0,
        });
      }
    }
  }
}

function build(mesh, detail) {
  const out = withFootprintCaps(mesh);
  for (const b of site.squares) {
    if (detail || (b.kind !== 'minor' && b.way !== 518561411 && b.way !== 646147128))
      hall(out, b, detail);
  }
  for (const b of site.western) masonry(out, b, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
