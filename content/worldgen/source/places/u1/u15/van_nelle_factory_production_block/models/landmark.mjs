import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  block,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { lettering } from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';

const load = (name) => JSON.parse(readFileSync(new URL('../' + name, import.meta.url), 'utf8'));
const site = load('site-controls.json');
const ground = load('terrain-grid.json');
const groundAt = ([x, z]) => {
  const t = ((x - ground.origin[0]) / ground.size) * (ground.resolution - 1);
  const s = ((z - ground.origin[1]) / ground.size) * (ground.resolution - 1);
  const i = Math.floor(t),
    j = Math.floor(s),
    n = ground.resolution;
  return mix(
    mix(ground.values[i + j * n], ground.values[i + 1 + j * n], t - i),
    mix(ground.values[i + (j + 1) * n], ground.values[i + 1 + (j + 1) * n], t - i),
    s - j,
  );
};

export const surfaces = {
  white: surface('wall', 'concrete_plain', 0.82),
  glazing: surface('window', 'window_grid', 0.34, 0.04),
  steel: surface('trim', 'metal_painted', 0.65, 0.15),
  roofing: surface('roof', 'membrane', 0.93),
  plinth: surface('foundation', 'brick_glazed', 0.89),
  elements: surface('trim', 'metal_standing_seam', 0.74),
};
const C = palette({
  white: 'e9e7de',
  warm: 'dfded6',
  roof: '7d8383',
  roofDark: '626a6a',
  paper: 'f2f0e5',
  steel: 'c1c5c4',
  silver: 'd6d7cd',
  glass: '617b83',
  glassShade: '455a63',
  vent: '737e81',
  interior: '2f3739',
  foot: '303638',
  charcoal: '444b4b',
  sign: 'f3f2e4',
  metalDark: '7d8587',
});
const profile = {
  tobacco: { sill: 1.25, topFloor: 4.58 },
  coffee: { sill: 1.2, topFloor: 4.32 },
  tea: { sill: 0.8, topFloor: 4.03 },
};
const axisCenter = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

function curtain(out, w, low, high, lod, from, to, segment) {
  // Defined against metric UVs so the steel window graph repeats consistently across each face.
  const points = [
    w.p(from, low, 0.031),
    w.p(to, low, 0.031),
    w.p(to, high, 0.031),
    w.p(from, high, 0.031),
  ];
  const t = 1.36;
  out.addQuad(
    'glazing',
    'metric:uv',
    points,
    w.normal,
    [
      [from * t, 0],
      [to * t, 0],
      [to * t, high - low],
      [from * t, high - low],
    ],
    C.glass,
  );
  if (lod < 2) return;
  const step = lod === 2 ? 5.75 : lod === 3 ? 2.85 : 1.45;
  const n = Math.max(2, Math.round((to - from) / step));
  for (let i = 1; i < n; i++) {
    const at = mix(from, to, i / n),
      wid = lod === 2 ? 0.041 : 0.03;
    panel(out, 'steel', w, at - wid, at + wid, low, high, 0.049, C.steel);
  }
  if (lod >= 3) {
    const bar = mix(low, high, segment === 0 ? 0.38 : 0.7);
    panel(out, 'steel', w, from, to, bar - 0.019, bar + 0.019, 0.052, C.steel);
  }
}

function foundation(out, w, a, b, y, exterior, lod) {
  const steps = Math.max(1, Math.ceil(w.length / (lod === 0 ? 24 : lod === 1 ? 8 : 4.5)));
  for (let i = 0; i < steps; i++) {
    const p = i / steps,
      q = (i + 1) / steps;
    const sample = (t) => groundAt([mix(a[0], b[0], t), mix(a[1], b[1], t)]);
    const atFront = 0.055;
    const x = w.length * p,
      x1 = w.length * q,
      base0 = sample(p) - 0.31,
      base1 = sample(q) - 0.31;
    const top = exterior ? y : y - 0.19;
    if (Math.max(base0, base1) > top - 0.065) continue;
    face(
      out,
      'plinth',
      [
        w.p(x, base0, atFront),
        w.p(x1, base1, atFront),
        w.p(x1, top, atFront),
        w.p(x, top, atFront),
      ],
      w.normal,
      C.foot,
    );
  }
}

function floors(out, lod, section) {
  const { name, outline, top, floors: count } = section;
  const { sill, topFloor } = profile[name];
  const floors = [
    sill,
    topFloor,
    ...Array.from({ length: count - 1 }, (_, i) =>
      mix(topFloor, top - 0.47, (i + 1) / (count - 1)),
    ),
  ];
  const orientation = areaSign(outline);
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length],
      w = edge(a, b, orientation);
    const center = axisCenter(a, b);
    const broad = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) * 1.5 && w.length >= 7.7;
    const glazedCore = !broad && w.length >= 4.6 && center[1] > 15.3;
    const reveal = Math.max(0.3, Math.min(0.52, w.length * 0.04));
    const start = Math.min(groundAt(a), groundAt(b), sill - 0.12) - 0.35;
    panel(out, 'white', w, 0, w.length, start, top, 0, broad ? C.white : C.warm);
    const exterior =
      Math.abs(a[0] - b[0]) > 0.26 ||
      (Math.abs(center[0] - section.from) > 0.03 && Math.abs(center[0] - section.to) > 0.03);
    if (exterior) foundation(out, w, a, b, sill, center[1] > 0, lod);
    if (broad || glazedCore) {
      for (let j = 0; j < count; j++) {
        const lo = floors[j],
          hi = floors[j + 1];
        const lower = Math.min(hi - 0.4, lo + (j === 0 ? 0.22 : 0.68));
        const upper = hi - 0.23;
        curtain(out, w, lower, upper, lod, reveal, w.length - reveal, j);
      }
    } else if (lod > 0 && w.length >= 2.65 && exterior) {
      for (let j = 1; j < count; j++) {
        const y = floors[j + 1] - 0.91;
        curtain(out, w, y, y + 0.46, Math.min(lod, 2), reveal, w.length - reveal, j);
      }
    }
    if (exterior) {
      panel(out, 'elements', w, 0, w.length, top - 0.24, top - 0.035, 0.075, C.silver);
      if (lod >= 2 && w.length > 2.3) {
        const [p, q] = [w.p(0, top + 0.94, 0.06), w.p(w.length, top + 0.94, 0.06)];
        beam(out, 'steel', p, q, 0.058, 0.058, C.metalDark);
        if (lod >= 3)
          beam(
            out,
            'steel',
            w.p(0, top + 0.58, 0.06),
            w.p(w.length, top + 0.58, 0.06),
            0.033,
            0.033,
            C.steel,
          );
        const st = Math.max(1, Math.round(w.length / (lod === 2 ? 5.5 : 3.1)));
        for (let j = 0; j < st; j++) {
          const u = ((j + 0.37) * w.length) / st;
          beam(
            out,
            'steel',
            w.p(u, top - 0.025, 0.052),
            w.p(u, top + 0.96, 0.052),
            0.049,
            0.049,
            C.steel,
          );
        }
      }
    }
  }
  cap(out, 'roofing', outline, top, C.roof);
}

function tobaccoCanalReturn(out, lod, annex) {
  const { lowOutline, exposedSides, wallTop } = annex;
  const sign = areaSign(lowOutline);
  cap(out, 'roofing', lowOutline, wallTop, C.roofDark);
  for (let i = 0; i < exposedSides; i++) {
    const a = lowOutline[i],
      b = lowOutline[i + 1];
    const wall = edge(a, b, sign);
    panel(
      out,
      'white',
      wall,
      0,
      wall.length,
      Math.min(groundAt(a), groundAt(b)) - 0.32,
      wallTop,
      0,
      C.white,
    );
    foundation(out, wall, a, b, 0.5, true, lod);
    if (i !== 1) {
      curtain(out, wall, 0.55, wallTop - 0.44, lod, 0.42, wall.length - 0.42, 0);
    }
    panel(out, 'elements', wall, 0, wall.length, wallTop - 0.17, wallTop, 0.039, C.silver);
  }
}

function dryAndLightingRoof(out, lod) {
  const coffee = site.sections[1],
    top = coffee.top;
  const rowCount = lod === 0 ? 3 : lod === 1 ? 5 : 8;
  const covered = 57.4;
  for (let i = 0; i < rowCount; i++) {
    const x = coffee.from + 5.3 + ((i + 0.5) * covered) / rowCount;
    const width = (covered / rowCount) * 0.64;
    const [left, right] = [x - width / 2, x + width / 2];
    const back = -4.6,
      front = 5.65;
    const slant = 0.61;
    const lower = [
      [left, top - 0.03, back],
      [right, top - 0.03, back + slant],
      [right, top - 0.03, front + slant],
      [left, top - 0.03, front],
    ];
    const upper = [
      [left, top + 0.28, back],
      [right, top + 1.3, back + slant],
      [right, top + 1.3, front + slant],
      [left, top + 0.28, front],
    ];
    face(out, 'roofing', upper, up, C.roofDark);
    face(out, 'glazing', [lower[1], lower[2], upper[2], upper[1]], [1, 0, 0], C.glass);
    face(out, 'white', [lower[3], lower[2], upper[2], upper[3]], [0, 0, 1], C.warm);
    face(out, 'white', [lower[0], lower[1], upper[1], upper[0]], [0, 0, -1], C.warm);
  }
  const tobacco = site.sections[0];
  block(out, 'white', -109.5, tobacco.top - 0.06, -4.35, 19.35, 2.8, 14.6, C.white);
  block(out, 'roofing', -109.65, tobacco.top + 2.72, -4.49, 19.64, 0.13, 14.86, C.roof);
  block(out, 'white', -102.6, tobacco.top + 2.63, -2.75, 7.2, 5.55, 4.9, C.warm);
  const center = [-98.5, 5.05],
    base = tobacco.top + 2.83,
    radius = 6.48,
    topRoom = base + 3.35;
  const segments = [12, 24, 32, 48, 58][lod];
  const atRoom = (i) => {
    const angle = (Math.PI * 2 * i) / segments;
    return [center[0] + Math.cos(angle) * radius, center[1] + Math.sin(angle) * radius * 0.78];
  };
  const room = Array.from({ length: segments }, (_, i) => atRoom(i));
  for (let i = 0; i < segments; i++) {
    const a = room[i],
      b = room[(i + 1) % segments],
      w = edge(a, b, 1),
      len = w.length;
    panel(out, 'white', w, 0, len, base - 0.21, base + 0.37, 0, C.white);
    panel(out, 'white', w, 0, len, topRoom - 0.37, topRoom, 0, C.white);
    curtain(out, w, base + 0.38, topRoom - 0.35, Math.min(1, lod), 0.02, len - 0.02, 0);
    if (lod >= 2) {
      beam(
        out,
        'steel',
        w.p(0, base + 0.16, 0.04),
        w.p(0, topRoom - 0.1, 0.04),
        0.048,
        0.048,
        C.steel,
      );
      panel(out, 'steel', w, 0, len, base + 1.01, base + 1.05, 0.053, C.silver);
    }
  }
  cap(out, 'roofing', room, topRoom, C.roofDark);
  if (lod >= 1)
    beam(out, 'steel', [-101.2, base + 5.3, -0.6], [-101.2, base + 11.6, -0.6], 0.1, 0.1, C.steel);
}

function roofLetters(out, lod) {
  const center = 14,
    base = site.sections[1].top + 0.48,
    z = -5.75,
    width = 46.8,
    height = 3.5;
  if (lod >= 1) {
    for (let x = center - width * 0.46; x < center + width * 0.48; x += 3.7) {
      beam(
        out,
        'steel',
        [x, base - 0.44, z + 0.28],
        [x, base + 2.89, z + 0.28],
        0.12,
        0.14,
        C.metalDark,
      );
    }
  }
  beam(
    out,
    'steel',
    [center - width * 0.5, base - 0.19, z + 0.16],
    [center + width * 0.5, base - 0.19, z + 0.16],
    0.107,
    0.16,
    C.metalDark,
  );
  const toStreet = {
    addConvexPolygon(slot, ref, points, normal, uv, color) {
      const reverse = [...points].reverse().map(([x, y, zz]) => [center - x, y, zz]);
      out.addConvexPolygon(slot, ref, reverse, [-normal[0], normal[1], normal[2]], uv, color);
    },
    addTriangle(slot, ref, points, normal, uv, color) {
      const reverse = [...points].reverse().map(([x, y, zz]) => [center - x, y, zz]);
      out.addTriangle(
        slot,
        ref,
        reverse,
        [-normal[0], normal[1], normal[2]],
        [...uv].reverse(),
        color,
      );
    },
    addQuad(slot, ref, points, normal, uv, color) {
      const reverse = [...points].reverse().map(([x, y, zz]) => [center - x, y, zz]);
      out.addQuad(slot, ref, reverse, [-normal[0], normal[1], normal[2]], [...uv].reverse(), color);
    },
  };
  lettering(toStreet, 'VAN NELLE', {
    width,
    height,
    y: base,
    z,
    color: C.sign,
    slot: 'steel',
    stroke: 0.23,
  });
}

function build(out, lod) {
  const annex = site.tobaccoCanalReturn;
  for (const section of site.sections) {
    floors(
      out,
      lod,
      section.name === 'tobacco' ? { ...section, outline: annex.highOutline } : section,
    );
  }
  tobaccoCanalReturn(out, lod, annex);
  dryAndLightingRoof(out, lod);
  roofLetters(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = (out) => build(out, 4);
