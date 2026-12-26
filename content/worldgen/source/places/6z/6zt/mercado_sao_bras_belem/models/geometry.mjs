/**
 * Mercado de São Brás. One tall storey of segmental doors under a balustrade, a set-back clerestory
 * nave with a hipped metal roof and glazed ridge, the clock portal, and two pavilions with coved
 * diamond-slate roofs and columned end galleries. Metres, +Z is the Floriano Peixoto front.
 */
import {
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from './exterior-fit.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.84 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#5f8288',
    roughness: 0.4,
    baseColorFactor: [0.45, 0.62, 0.64, 1],
  },
};
const c = {
  cream: rgb('f2e8cd'),
  shade: rgb('e2d6b9'),
  mould: rgb('d3c7ac'),
  marble: rgb('efeeea'),
  base: rgb('a89f8e'),
  floor: rgb('b9ad9a'),
  door: rgb('4d3a30'),
  lattice: rgb('2e2824'),
  dark: rgb('2a2724'),
  zinc: rgb('b3b8b8'),
  deck: rgb('9a9a93'),
  slateDark: rgb('3f4a50'),
  slatePale: rgb('c3bdae'),
  slateMean: rgb('7d8180'),
  clock: rgb('f6f3ea'),
  pane: rgb('8fb0b4'),
};
const { outline, triangles, bottom, gallery } = fit.shell;
const H = fit.heights;
const mix = (a, b, t) => a + t * (b - a);
const along = (a, b, d) => {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [a[0] + ((b[0] - a[0]) * d) / n, a[1] + ((b[1] - a[1]) * d) / n];
};
const P = outline;
/** The walled core: the outline less the open gallery at each end. */
const core = P.map((p, i) => {
  if (i === 1) return along(P[1], P[0], gallery);
  if (i === 2) return along(P[2], P[3], gallery);
  if (i === 7) return along(P[7], P[6], gallery);
  if (i === 8) return along(P[8], P[9], gallery);
  return p;
});
const pavilions = [
  { ring: outwardRing([P[1], P[2], P[3], P[0]]), front: [P[1], P[0]], rear: [P[3], P[2]], end: [P[2], P[1]] },
  { ring: outwardRing([P[8], P[7], P[6], P[9]]), front: [P[9], P[8]], rear: [P[7], P[6]], end: [P[8], P[7]] },
];

/** Move every edge of a ring outward by d (inward when negative), keeping its corners mitred. */
function offset(ring, d) {
  const r = outwardRing(ring);
  const moved = r.map((p, i) => {
    const a = wallFace(r[(i + r.length - 1) % r.length], p);
    const b = wallFace(p, r[(i + 1) % r.length]);
    const k = 1 + a.normal[0] * b.normal[0] + a.normal[1] * b.normal[1];
    if (k < 0.05) return [p[0] + a.normal[0] * d, p[1] + a.normal[1] * d];
    return p.map((v, j) => v + ((a.normal[j] + b.normal[j]) * d) / k);
  });
  return r[0] === ring[0] ? moved : moved.reverse();
}
/** Walls of a ring, with level caps when the ring is convex. */
function prism(out, slot, ring, y0, y1, color, options = {}) {
  const { top = true, bottom: under = false, topSlot = slot, topColor = color } = options;
  const r = outwardRing(ring);
  loft(out, slot, r, y0, r, y1, color);
  if (top) fan(out, topSlot, r.map(([x, z]) => [x, y1, z]), topColor);
  if (under) fan(out, slot, r.toReversed().map(([x, z]) => [x, y0, z]), color);
}
/** Horizontal face over the whole outline, or over a ring that keeps the outline's order. */
function sheet(out, slot, ring, y, color, up = true) {
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, d] = triangles.slice(i, i + 3).map((n) => ring[n]);
    const flips = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0 === up;
    const p = (flips ? [a, d, b] : [a, b, d]).map(([x, z]) => [x, y, z]);
    tri(out, slot, ...p, color);
  }
}
function loft(out, slot, low, y0, high, y1, color) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    quad4(
      out,
      slot,
      [low[i][0], y0, low[i][1]],
      [low[j][0], y0, low[j][1]],
      [high[j][0], y1, high[j][1]],
      [high[i][0], y1, high[i][1]],
      color,
    );
  }
}
/** Slates laid as alternating diamonds: the side triangles of each cell are dark, the others pale. */
function diamonds(out, low, y0, high, y1, cells) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    const n = Math.max(1, cells[i]);
    const at = (t, v) => {
      const a = [mix(low[i][0], high[i][0], v), mix(low[i][1], high[i][1], v)];
      const b = [mix(low[j][0], high[j][0], v), mix(low[j][1], high[j][1], v)];
      return [mix(a[0], b[0], t), mix(y0, y1, v), mix(a[1], b[1], t)];
    };
    for (let k = 0; k < n; k++) {
      const [l, r] = [k / n, (k + 1) / n];
      const q = [at(l, 0), at(r, 0), at(r, 1), at(l, 1)];
      const m = at((l + r) / 2, 0.5);
      for (let s = 0; s < 4; s++)
        tri(out, 'slate', q[s], q[(s + 1) % 4], m, s % 2 ? c.slateDark : c.slatePale);
    }
  }
}

/** Wall slab with a round-headed opening; both faces, the reveal and the soffit of the arch. */
function archWall(out, slot, F, u0, u1, y0, y1, centre, half, spring, d0, d1, color, steps) {
  if (u0 < centre - half) fbox(out, slot, F, u0, centre - half, y0, y1, d0, d1, color);
  if (u1 > centre + half) fbox(out, slot, F, centre + half, u1, y0, y1, d0, d1, color);
  const arch = roundArch(half, steps);
  for (let i = 0; i < steps; i++) {
    const [a, b] = [arch[i], arch[i + 1]].map(([u, y]) => [centre + u, spring + y]);
    quad4(out, slot, F.P(a[0], a[1], d1), F.P(b[0], b[1], d1), F.P(b[0], y1, d1), F.P(a[0], y1, d1), color);
    quad4(out, slot, F.P(b[0], b[1], d0), F.P(a[0], a[1], d0), F.P(a[0], y1, d0), F.P(b[0], y1, d0), color);
    quad4(out, slot, F.P(a[0], a[1], d0), F.P(b[0], b[1], d0), F.P(b[0], b[1], d1), F.P(a[0], a[1], d1), color);
  }
  quad4(
    out,
    slot,
    F.P(centre - half, y1, d1),
    F.P(centre + half, y1, d1),
    F.P(centre + half, y1, d0),
    F.P(centre - half, y1, d0),
    color,
  );
}
function plate(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}
/** Doorway or window under a low segmental head, with its lattice light and pale surround. */
function opening(out, F, u, width, low, spring, level, leaf = c.door) {
  const h = width / 2;
  const rise = 0.34;
  if (!level) {
    plate(out, 'iron', F, u - h, u + h, low, spring + rise * 0.7, 0.05, leaf);
    return;
  }
  const head = [
    [h, 0],
    [h * 0.55, rise * 0.78],
    [0, rise],
    [-h * 0.55, rise * 0.78],
    [-h, 0],
  ];
  const transom = spring - 0.55;
  plate(out, 'iron', F, u - h, u + h, low, transom, 0.05, leaf);
  fan(
    out,
    'iron',
    [[-h, transom - spring], [h, transom - spring], ...head].map(([x, y]) => F.P(u + x, spring + y, 0.05)),
    c.lattice,
  );
  const w = 0.24;
  for (const s of [-1, 1])
    if (level === 1) plate(out, 'trim', F, u + s * (h + w / 2) - w / 2, u + s * (h + w / 2) + w / 2, low, spring, 0.12, c.shade);
    else fbox(out, 'trim', F, u + s * (h + w / 2) - w / 2, u + s * (h + w / 2) + w / 2, low, spring, 0, 0.12, c.shade);
  for (let i = 0; i + 1 < head.length; i++) {
    const [a, b] = [head[i + 1], head[i]];
    const out2 = ([x, y]) => [x * (1 + w / h), y + w * 1.15];
    const [A, B] = [out2(a), out2(b)];
    const p = ([x, y], d) => F.P(u + x, spring + y, d);
    quad4(out, 'trim', p(a, 0.12), p(b, 0.12), p(B, 0.12), p(A, 0.12), c.shade);
    if (level > 1) {
      quad4(out, 'trim', p(A, 0.12), p(B, 0.12), p(B, 0), p(A, 0), c.shade);
      quad4(out, 'trim', p(b, 0.12), p(a, 0.12), p(a, 0), p(b, 0), c.shade);
    }
  }
  if (level > 1) {
    fbox(out, 'iron', F, u - 0.03, u + 0.03, low, transom, 0.05, 0.1, c.lattice);
    fbox(out, 'iron', F, u - h, u + h, transom - 0.06, transom + 0.06, 0.05, 0.11, leaf);
  }
}
function pilaster(out, F, u, level) {
  const w = 0.27;
  if (level === 1) {
    plate(out, 'trim', F, u - w, u + w, 0.1, 4.85, 0.09, c.shade);
    return;
  }
  fbox(out, 'trim', F, u - w - 0.05, u + w + 0.05, 0, 0.95, 0, 0.2, c.shade);
  fbox(out, 'trim', F, u - w, u + w, 0.95, 4.55, 0, 0.13, c.cream);
  fbox(out, 'trim', F, u - w - 0.1, u + w + 0.1, 4.55, 4.85, 0, 0.21, c.mould, { bottom: true });
  for (const y of [1.45, 2.25, 3.05])
    fbox(out, 'trim', F, u - w - 0.06, u + w + 0.06, y, y + 0.36, 0, 0.19, c.shade);
}
/** Banded lower wall between two openings. */
function bands(out, F, u0, u1) {
  if (u1 - u0 < 0.4) return;
  for (const y of [1.45, 2.25, 3.05]) fbox(out, 'trim', F, u0, u1, y, y + 0.36, 0, 0.08, c.shade);
}
function doorRow(out, F, doors, piers, level, width = 1.45) {
  for (const u of doors) opening(out, F, u, width, 0.08, 3.42, level);
  if (level) for (const u of piers) pilaster(out, F, u, level);
  if (level > 1) {
    const stops = [...doors.map((u) => [u, width / 2 + 0.24]), ...piers.map((u) => [u, 0.33])].sort(
      (a, b) => a[0] - b[0],
    );
    for (let i = 0; i + 1 < stops.length; i++)
      if (stops[i + 1][0] - stops[i][0] < 3)
        bands(out, F, stops[i][0] + stops[i][1], stops[i + 1][0] - stops[i + 1][1]);
  }
}

/** Parapet run: 'rail' has balusters between dies, 'solid' is a panel. */
function parapet(out, F, u0, u1, kind, level, top = H.parapet) {
  const [d0, d1] = [-0.36, -0.04];
  if (level < 2 || kind === 'solid') {
    fbox(out, 'plaster', F, u0, u1, H.deck, top, d0, d1, c.cream);
    if (level > 1) fbox(out, 'trim', F, u0, u1, top, top + 0.1, d0 - 0.06, d1 + 0.08, c.mould, { bottom: true });
    return;
  }
  fbox(out, 'trim', F, u0, u1, H.deck, H.deck + 0.24, d0, d1, c.shade);
  fbox(out, 'trim', F, u0, u1, top - 0.14, top + 0.1, d0 - 0.06, d1 + 0.08, c.mould, { bottom: true });
  const n = Math.max(2, Math.round((u1 - u0) / (level > 2 ? 0.34 : 0.44)));
  for (let i = 0; i < n; i++) {
    const u = mix(u0, u1, (i + 0.5) / n);
    fbox(out, 'trim', F, u - 0.085, u + 0.085, H.deck + 0.24, top - 0.14, -0.29, -0.11, c.cream);
  }
}
function die(out, F, u, level, top = H.parapet) {
  if (level < 2) return;
  fbox(out, 'trim', F, u - 0.27, u + 0.27, H.deck, top + 0.2, -0.46, 0.05, c.cream);
}

function shell(out) {
  const plain = { top: false };
  prism(out, 'paving', P, bottom, 0, c.base, plain);
  sheet(out, 'paving', P, 0, c.floor);
  prism(out, 'plaster', core, 0, H.wall, c.cream, plain);
  prism(out, 'plaster', P, H.wall, H.deck - 0.38, c.cream, plain);
  sheet(out, 'plaster', P, H.wall, c.cream, false);
  const cornice = offset(P, 0.34);
  prism(out, 'trim', cornice, H.deck - 0.38, H.deck, c.mould, plain);
  sheet(out, 'trim', cornice, H.deck - 0.38, c.mould, false);
  sheet(out, 'slate', cornice, H.deck, c.deck);
}

function mainFront(out, level) {
  const F = facade([fit.portal.centre, fit.portal.wall], [1, 0]);
  const west = P[13][0] - fit.portal.centre;
  const east = P[12][0] - fit.portal.centre;
  const step = 3.72;
  const doors = [];
  const piers = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {
      doors.push(s * (4.9 + i * step));
      if (i < 5) piers.push(s * (4.9 + (i + 0.5) * step));
    }
  doorRow(out, F, doors, [...piers, west + 0.33, east - 0.33], level);
  for (const s of [-1, 1]) {
    const end = s < 0 ? west : east;
    const stops = [3.1, 4.9 + step / 2, ...[1, 2, 3, 4].map((i) => 4.9 + step * (i + 0.5)), Math.abs(end)];
    if (level < 2) {
      const [a, b] = [s * 3.1, end].sort((x, y) => x - y);
      parapet(out, F, a, b, 'solid', level);
      continue;
    }
    for (let i = 0; i + 1 < stops.length; i++) {
      const [a, b] = [s * stops[i], s * stops[i + 1]].sort((x, y) => x - y);
      parapet(out, F, a, b, i === 0 || i === stops.length - 2 ? 'solid' : 'rail', level);
      if (i) die(out, F, s * stops[i], level);
    }
  }
}
function mainRear(out, level) {
  const F = wallFace(P[5], P[4]);
  const n = 14;
  const step = F.length / n;
  const doors = Array.from({ length: n }, (_, i) => (i + 0.5) * step);
  doorRow(out, F, doors, Array.from({ length: n - 1 }, (_, i) => (i + 1) * step), level > 2 ? 2 : Math.min(level, 1));
  parapet(out, F, 0, F.length, 'solid', level);
}
function necks(out, level) {
  for (const [a, b] of [
    [P[15], P[14]],
    [P[11], P[10]],
  ]) {
    const F = wallFace(a, b);
    const mid = F.length / 2;
    plate(out, 'iron', F, mid - 0.95, mid + 0.95, 0.08, 4.4, 0.05, c.lattice);
    if (level)
      for (const s of [-1, 1]) column(out, F.P(mid + s * 1.3, 0, 0.32), 0, 4.75, 0.24, level);
    parapet(out, F, 0.05, F.length - 0.05, 'solid', Math.min(level, 1), H.parapet - 0.25);
  }
}

function column(out, [x, , z], y0, y1, r, level) {
  const n = level > 2 ? 10 : level > 1 ? 7 : 4;
  const ring = (radius) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n + Math.PI / 4;
      return [x + radius * Math.cos(a), z + radius * Math.sin(a)];
    });
  prism(out, 'trim', ring(r), y0, y1, c.cream, { top: false });
  if (level > 1) {
    const box = (radius) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * radius, z + j * radius]);
    prism(out, 'trim', box(r * 1.45), y1 - 0.24, y1, c.mould, { top: false, bottom: true });
  }
}
/** End gallery: a colonnade on pedestals between two arched corner bays. */
function endGallery(out, pav, level) {
  const F = wallFace(...pav.end);
  const L = F.length;
  const bay = 4.1;
  const deep = 0.55;
  const steps = level > 1 ? 10 : 5;
  if (level) {
    for (const [u0, u1] of [
      [0, bay],
      [L - bay, L],
    ])
      archWall(out, 'plaster', F, u0, u1, 0, H.wall, (u0 + u1) / 2, 1.3, 2.75, -deep, 0, c.cream, steps);
    for (const [f, u0, u1] of [
      [wallFace(...pav.front), ...(pav === pavilions[0] ? [deep, gallery] : [-gallery, -deep])],
      [wallFace(...pav.rear), ...(pav === pavilions[0] ? [-gallery, -deep] : [deep, gallery])],
    ]) {
      const [a, b] = [u0, u1].map((u) => (u < 0 ? f.length + u : u));
      archWall(out, 'plaster', f, a, b, 0, H.wall, (a + b) / 2, 0.98, 2.95, -deep, 0, c.cream, steps);
    }
  } else
    for (const u of [0, L - bay]) fbox(out, 'plaster', F, u, u + bay, 0, H.wall, -deep, 0, c.cream);
  const n = 13;
  for (let i = 0; i < n; i++) {
    const u = mix(bay + 0.9, L - bay - 0.9, i / (n - 1));
    if (!level) {
      plate(out, 'trim', F, u - 0.24, u + 0.24, 0, H.wall, -0.25, c.cream);
      continue;
    }
    if (level > 1) fbox(out, 'trim', F, u - 0.33, u + 0.33, 0, 0.95, -0.6, 0, c.shade);
    column(out, F.P(u, 0, -0.3), level > 1 ? 0.95 : 0, H.wall, 0.21, level);
  }
  const inner = wallFace(
    pav === pavilions[0] ? core[2] : core[8],
    pav === pavilions[0] ? core[1] : core[7],
  );
  for (const t of [0.22, 0.36, 0.5, 0.64, 0.78])
    opening(out, inner, inner.length * t, 1.7, 0.08, 3.5, Math.min(level, 1));
}
function pavilion(out, pav, level) {
  const first = pav === pavilions[0];
  for (const [edge, outerFirst] of [
    [pav.front, first],
    [pav.rear, !first],
  ]) {
    const F = wallFace(...edge);
    const L = F.length;
    const k = L / 17;
    const at = (u) => (outerFirst ? u * k : L - u * k);
    for (const u of [6.5, 15.2]) opening(out, F, at(u), 1.6, 0.95, 3.5, level);
    const m = at(11);
    // Arched entrance under a raised parapet panel, between columns.
    if (level) {
      archWall(out, 'plaster', F, m - 2.2, m + 2.2, 0, H.wall, m, 1.2, 3.1, 0, 0.5, c.cream, level > 1 ? 10 : 5);
      for (const s of [-1, 1]) column(out, F.P(m + s * 1.72, 0, 0.74), 0, H.wall, 0.2, level);
      fbox(out, 'trim', F, m - 2.45, m + 2.45, H.wall, H.deck + 0.08, 0, 1.02, c.mould, { bottom: true });
    }
    fan(
      out,
      'iron',
      [[-1.2, 0.08 - 3.1], [1.2, 0.08 - 3.1], ...roundArch(1.2, 8).reverse()].map(([u, y]) =>
        F.P(m + u, 3.1 + y, 0.05),
      ),
      c.lattice,
    );
    if (level > 1) for (const u of [3.5, 8.35, 13.65, 16.65]) pilaster(out, F, at(u), level);
    const stops = [0, m - 2.3, m + 2.3, L];
    parapet(out, F, stops[0], stops[1], first === outerFirst ? 'rail' : 'solid', level);
    parapet(out, F, stops[2], stops[3], first === outerFirst ? 'rail' : 'solid', level);
    parapet(out, F, stops[1], stops[2], 'solid', level, H.parapet + 0.35);
    for (const u of [0.35, L - 0.35]) die(out, F, u, level);
  }
  const E = wallFace(...pav.end);
  const L = E.length;
  if (level < 2) parapet(out, E, 0.36, L - 0.36, 'solid', level);
  else for (const [a, b, kind] of [
    [0.36, 5, 'solid'],
    [5, L / 2 - 2.6, 'rail'],
    [L / 2 - 2.6, L / 2 + 2.6, 'solid'],
    [L / 2 + 2.6, L - 5, 'rail'],
    [L - 5, L - 0.36, 'solid'],
  ])
    parapet(out, E, a, b, kind, level);
  endGallery(out, pav, level);
  // Coved slate roof, a dark louvre band and a low metal hip above it.
  const rows = level > 1 ? 4 : level ? 2 : 1;
  const ring = (inset) => offset(pav.ring, -inset);
  const cove = (t) => {
    const a = t * 1.32;
    return { inset: 0.75 + 3 * (1 - Math.cos(a)), y: H.deck + (H.cove - H.deck) * (Math.sin(a) / Math.sin(1.32)) };
  };
  const cell = level > 1 ? 1.25 : 2.6;
  const cells = ring(0).map((p, i, r) =>
    Math.round(Math.hypot(r[(i + 1) % 4][0] - p[0], r[(i + 1) % 4][1] - p[1]) / cell),
  );
  for (let j = 0; j < (level ? rows : 2); j++) {
    const n = level ? rows : 2;
    const [a, b] = [cove(j / n), cove((j + 1) / n)];
    if (level) diamonds(out, ring(a.inset), a.y, ring(b.inset), b.y, cells);
    else loft(out, 'slate', ring(a.inset), a.y, ring(b.inset), b.y, c.slateMean);
  }
  const top = cove(1);
  prism(out, 'iron', ring(top.inset + 0.02), top.y - 0.05, H.cove + 0.5, c.slateDark, { top: false });
  const eave = ring(top.inset - 0.4);
  loft(out, 'slate', eave, H.cove + 0.5, ring(8), H.cove + 1.75, c.zinc);
  prism(out, 'slate', eave, H.cove + 0.42, H.cove + 0.5, c.zinc, { top: false, bottom: true });
  prism(out, 'slate', ring(8), H.cove + 1.74, H.cove + 1.75, c.zinc);
}

function nave(out, level) {
  const { x0, x1, z0, z1, ridge0, ridge1 } = fit.nave;
  const ring = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  prism(out, 'plaster', ring, H.deck, H.nave - 0.45, c.cream, { top: false });
  prism(out, 'trim', offset(ring, 0.36), H.nave - 0.45, H.nave, c.mould, {
    bottom: true,
    topSlot: 'slate',
    topColor: c.deck,
  });
  const zr = (z0 + z1) / 2;
  const eave = offset(ring, -0.42);
  const [a, b, d, e] = eave; // outwardRing order; name the corners by position
  const corner = (sx, sz) =>
    [a, b, d, e].find((p) => Math.sign(p[0] - (x0 + x1) / 2) === sx && Math.sign(p[1] - zr) === sz);
  const yE = H.nave + 0.2;
  const at = ([x, z], y) => [x, y, z];
  const [wf, ef, wr, er] = [corner(-1, 1), corner(1, 1), corner(-1, -1), corner(1, -1)];
  const [rw, re] = [
    [ridge0, H.ridge, zr],
    [ridge1, H.ridge, zr],
  ];
  quad4(out, 'slate', at(wf, yE), at(ef, yE), re, rw, c.zinc);
  quad4(out, 'slate', at(er, yE), at(wr, yE), rw, re, c.zinc);
  tri(out, 'slate', at(wr, yE), at(wf, yE), rw, c.zinc);
  tri(out, 'slate', at(ef, yE), at(er, yE), re, c.zinc);
  prism(out, 'slate', eave, H.nave, yE, c.slateDark, { top: false });
  for (const [F, s] of [
    [facade([fit.portal.centre, z1], [1, 0]), 1],
    [facade([fit.portal.centre, z0], [-1, 0]), -1],
  ]) {
    const [u0, u1] = s > 0 ? [x0 - fit.portal.centre, x1 - fit.portal.centre] : [fit.portal.centre - x1, fit.portal.centre - x0];
    fbox(out, 'plaster', F, u0, u1, H.nave, H.nave + 0.65, -0.34, -0.02, c.cream);
    if (level > 1) fbox(out, 'trim', F, u0 - 0.06, u1 + 0.06, H.nave + 0.65, H.nave + 0.76, -0.42, 0.08, c.mould, { bottom: true });
    for (const side of [-1, 1])
      for (const [u, w] of [
        [7.3, 0.68],
        [8.45, 0.68],
        [10.4, 2.2],
        [12.35, 0.68],
        [13.5, 0.68],
        [15.05, 0.68],
        [16.2, 0.68],
        [17.35, 0.68],
        [18.95, 0.68],
        [20.1, 0.68],
        [21.25, 0.68],
      ]) {
        if (!level) continue;
        plate(out, 'iron', F, side * u - w / 2, side * u + w / 2, 7.45, 9.05, 0.05, c.dark);
      }
    if (!level)
      for (const side of [-1, 1])
        for (const [u, w] of [
          [10.4, 6.6],
          [16.2, 2.9],
          [20.1, 2.9],
        ])
          plate(out, 'iron', F, side * u - w / 2, side * u + w / 2, 7.45, 9.05, 0.06, c.dark);
    if (level > 1 && (s > 0 || level > 2)) {
      fbox(out, 'trim', F, u0, u1, 7.1, 7.32, 0, 0.12, c.mould);
      fbox(out, 'trim', F, u0, u1, 9.2, 9.36, 0, 0.12, c.mould, { bottom: true });
      const n = level > 2 ? 60 : 40;
      for (let i = 0; i < n; i++) {
        const u = mix(u0 + 0.4, u1 - 0.4, i / (n - 1));
        fbox(out, 'trim', F, u - 0.12, u + 0.12, H.nave - 0.68, H.nave - 0.45, 0, 0.26, c.shade, { bottom: true });
      }
    }
  }
  // Glazed ridge lantern.
  const m = fit.lantern;
  const slope = (H.ridge - yE) / (z1 - 0.42 - zr);
  const yL = H.ridge - slope * m.half - 0.12;
  const box = [
    [m.x0, zr - m.half],
    [m.x1, zr - m.half],
    [m.x1, zr + m.half],
    [m.x0, zr + m.half],
  ];
  prism(out, 'glass', box, yL, m.eave, c.pane, { top: false });
  const w = m.half + 0.35;
  const [l, r] = [m.x0 - 0.35, m.x1 + 0.35];
  const top = [
    [l, m.top, zr],
    [r, m.top, zr],
  ];
  quad4(out, 'glass', [l, m.eave, zr + w], [r, m.eave, zr + w], top[1], top[0], c.pane);
  quad4(out, 'glass', [r, m.eave, zr - w], [l, m.eave, zr - w], top[0], top[1], c.pane);
  tri(out, 'iron', [l, m.eave, zr - w], [l, m.eave, zr + w], top[0], c.slateDark);
  tri(out, 'iron', [r, m.eave, zr + w], [r, m.eave, zr - w], top[1], c.slateDark);
  quad4(out, 'iron', [l, m.eave, zr - w], [r, m.eave, zr - w], [r, m.eave, zr + w], [l, m.eave, zr + w], c.slateDark);
  if (level) {
    const n = level > 1 ? 16 : 6;
    for (const s of [1, -1]) {
      const F = facade([s > 0 ? l : r, zr], [s, 0]);
      for (let i = 0; i <= n; i++) {
        const u = mix(0.05, r - l - 0.05, i / n);
        const lift = 0.05;
        quad4(
          out,
          'iron',
          F.P(u - 0.05, m.eave + lift, w),
          F.P(u + 0.05, m.eave + lift, w),
          F.P(u + 0.05, m.top + lift, 0),
          F.P(u - 0.05, m.top + lift, 0),
          c.slateDark,
        );
      }
      fbox(out, 'iron', F, 0, r - l, m.eave - 0.1, m.eave + 0.04, m.half, w + 0.04, c.slateDark, { bottom: true });
    }
  }
  if (level > 1)
    for (const [a0, a1] of [
      [ridge0, m.x0 - 0.4],
      [m.x1 + 0.4, ridge1],
    ]) {
      const F = facade([a0, zr + 0.02], [1, 0]);
      fbox(out, 'iron', F, 0, a1 - a0, H.ridge + 0.5, H.ridge + 0.56, -0.04, 0, c.slateDark, { bottom: true });
      for (let u = 0.04; u < a1 - a0; u += 0.75)
        fbox(out, 'iron', F, u, u + 0.05, H.ridge - 0.05, H.ridge + 0.5, -0.04, 0, c.slateDark);
    }
}

function bull(out, F, u, d, level) {
  fbox(out, 'trim', F, u - 0.62, u + 0.62, 0, 0.95, 0, d + 0.18, c.shade);
  fbox(out, 'trim', F, u - 0.46, u + 0.46, 0.95, 3.85, 0, d, c.marble);
  fbox(out, 'trim', F, u - 0.56, u + 0.56, 3.85, 4, 0, d + 0.1, c.marble, { bottom: true });
  const y = 4;
  if (level < 2) {
    fbox(out, 'trim', F, u - 0.4, u + 0.4, y, y + 1, 0, d - 0.05, c.marble);
    return;
  }
  // Chest, neck, muzzle and horns of the marble ox.
  fbox(out, 'trim', F, u - 0.44, u + 0.44, y, y + 0.42, 0, d, c.marble);
  fbox(out, 'trim', F, u - 0.32, u + 0.32, y + 0.42, y + 0.92, 0, d - 0.1, c.marble);
  const [h0, h1] = [d - 0.1, d + 0.34];
  const at = (x, yy, dd) => F.P(u + x, yy, dd);
  const back = [at(-0.24, y + 0.5, h0), at(0.24, y + 0.5, h0), at(0.27, y + 1.12, h0), at(-0.27, y + 1.12, h0)];
  const front = [at(-0.13, y + 0.34, h1), at(0.13, y + 0.34, h1), at(0.2, y + 0.98, h1 - 0.12), at(-0.2, y + 0.98, h1 - 0.12)];
  quad4(out, 'trim', ...front, c.marble);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'trim', back[i], back[j], front[j], front[i], c.marble);
  }
  for (const s of [-1, 1]) {
    const p = [at(s * 0.2, y + 0.98, h1 - 0.2), at(s * 0.2, y + 1.12, h1 - 0.24), at(s * 0.46, y + 1.14, h1 - 0.2)];
    const tip = at(s * 0.42, y + 1.42, h1 - 0.16);
    const order = s > 0 ? p : [p[1], p[0], p[2]];
    tri(out, 'iron', order[0], order[2], order[1], c.dark);
    tri(out, 'iron', order[0], order[1], order[2], c.dark);
    tri(out, 'iron', p[1], p[2], tip, c.dark);
    tri(out, 'iron', p[2], p[1], tip, c.dark);
  }
}
function portal(out, level) {
  const { centre, wall, project: d, half } = fit.portal;
  const F = facade([centre, wall], [1, 0]);
  const steps = level > 1 ? 16 : level ? 8 : 4;
  const body = 7.6;
  const spring = 4.45;
  const r = 1.55;
  archWall(out, 'plaster', F, -half, half, 0, body, 0, r, spring, 0, d, c.cream, steps);
  // Dark passage behind the arch, with its iron gate.
  fan(
    out,
    'iron',
    [[-r, 0.05 - spring], [r, 0.05 - spring], ...roundArch(r, steps).reverse()].map(([u, y]) =>
      F.P(u, spring + y, 0.05),
    ),
    c.dark,
  );
  // Body above the balustrade, entablature and stepped attic with the clock.
  fbox(out, 'plaster', F, -half, half, H.deck, body, -1.4, 0, c.cream);
  fbox(out, 'trim', F, -half - 0.35, half + 0.35, body + 0.35, body + 0.75, -1.7, d + 0.4, c.mould, { bottom: true });
  fbox(out, 'plaster', F, -half, half, body, body + 0.35, -1.4, d + 0.04, c.shade);
  const y = body + 0.75;
  fbox(out, 'plaster', F, -1.25, 1.25, y, y + 2, -1.1, d - 0.1, c.cream);
  fbox(out, 'trim', F, -1.5, 1.5, y + 2, y + 2.32, -1.35, d + 0.15, c.mould, { bottom: true });
  plate(out, 'iron', F, -0.66, 0.66, y + 0.32, y + 1.64, d - 0.05, c.dark);
  plate(out, 'trim', F, -0.57, 0.57, y + 0.41, y + 1.55, d, c.clock);
  if (level) {
    const mid = y + 0.98;
    fbox(out, 'iron', F, -0.035, 0.035, mid - 0.08, mid + 0.44, d, d + 0.05, c.dark);
    quad4(
      out,
      'iron',
      F.P(-0.02, mid - 0.05, d + 0.07),
      F.P(0.3, mid - 0.3, d + 0.07),
      F.P(0.34, mid - 0.24, d + 0.07),
      F.P(0.02, mid + 0.02, d + 0.07),
      c.dark,
    );
  }
  // Crest shield.
  const crest = [
    [-0.85, 0],
    [0.85, 0],
    [0.62, 0.5],
    [0.3, 0.86],
    [-0.3, 0.86],
    [-0.62, 0.5],
  ];
  const cy = y + 2.32;
  fan(out, 'trim', crest.map(([u, v]) => F.P(u, cy + v, d - 0.1)), c.shade);
  fan(out, 'trim', crest.toReversed().map(([u, v]) => F.P(u, cy + v, d - 0.5)), c.shade);
  for (let i = 1; i < crest.length; i++) {
    const [a, b] = [crest[i], crest[(i + 1) % crest.length]];
    quad4(out, 'trim', F.P(a[0], cy + a[1], d - 0.1), F.P(a[0], cy + a[1], d - 0.5), F.P(b[0], cy + b[1], d - 0.5), F.P(b[0], cy + b[1], d - 0.1), c.shade);
  }
  for (const s of [-1, 1]) {
    const u = s * 2.45;
    fbox(out, 'trim', F, u - 0.34, u + 0.34, y, y + 0.95, d - 0.8, d - 0.05, c.shade);
    if (level) {
      // Scroll between clock and pedestal, then the pine-cone finial.
      const w = [
        [s * 1.25, y],
        [s * 2.11, y],
        [s * 2.11, y + 0.6],
        [s * 1.7, y + 0.95],
        [s * 1.25, y + 1.6],
      ];
      const ring = s > 0 ? w : w.toReversed();
      fan(out, 'trim', ring.map(([a, b]) => F.P(a, b, d - 0.2)), c.cream);
      fan(out, 'trim', ring.toReversed().map(([a, b]) => F.P(a, b, d - 0.6)), c.cream);
      for (const [i, j] of [
        [2, 3],
        [3, 4],
      ]) {
        const [a, b] = s > 0 ? [w[i], w[j]] : [w[j], w[i]];
        quad4(out, 'trim', F.P(a[0], a[1], d - 0.2), F.P(a[0], a[1], d - 0.6), F.P(b[0], b[1], d - 0.6), F.P(b[0], b[1], d - 0.2), c.cream);
      }
      const n = level > 1 ? 6 : 4;
      const levels = [
        [0.12, 0.95],
        [0.29, 1.28],
        [0.22, 1.62],
        [0.02, 1.95],
      ];
      const centreAt = F.P(u, 0, d - 0.42);
      const circle = (rad) =>
        Array.from({ length: n }, (_, i) => {
          const a = (i * 2 * Math.PI) / n;
          return [centreAt[0] + rad * Math.cos(a), centreAt[2] + rad * Math.sin(a)];
        });
      for (let i = 0; i + 1 < levels.length; i++)
        loft(out, 'trim', outwardRing(circle(levels[i][0])), y + levels[i][1], outwardRing(circle(levels[i + 1][0])), y + levels[i + 1][1], c.mould);
      fbox(out, 'trim', F, s * 2.35 - 0.8, s * 2.35 + 0.8, 6.05, 6.3, d, d + 0.1, c.mould);
      bull(out, F, s * 2.35, d + 0.55, level);
    }
  }
  if (level > 1) {
    const arch = roundArch(r, steps);
    const wide = roundArch(r + 0.26, steps);
    for (let i = 0; i < steps; i++) {
      const p = (q, k) => F.P(q[0], spring + q[1], k);
      quad4(out, 'trim', p(arch[i], d + 0.07), p(arch[i + 1], d + 0.07), p(wide[i + 1], d + 0.07), p(wide[i], d + 0.07), c.shade);
      quad4(out, 'trim', p(wide[i], d + 0.07), p(wide[i + 1], d + 0.07), p(wide[i + 1], d), p(wide[i], d), c.shade);
    }
    fbox(out, 'trim', F, -0.22, 0.22, spring + r - 0.05, spring + r + 0.55, d + 0.02, d + 0.22, c.marble, { bottom: true });
    for (let i = -4; i <= 4; i++)
      fbox(out, 'iron', F, i * 0.36 - 0.025, i * 0.36 + 0.025, 0.05, 3.1, 0.12, 0.17, c.lattice);
    fbox(out, 'iron', F, -r, r, 3.05, 3.15, 0.1, 0.19, c.lattice);
  }
  // Slated link roof from the attic back to the nave.
  const [z0, z1] = [fit.nave.z1, wall - 1.1];
  const link = (inset, zi) => [
    [centre - 2.7 + inset, z0],
    [centre + 2.7 - inset, z0],
    [centre + 2.7 - inset, z1 - zi],
    [centre - 2.7 + inset, z1 - zi],
  ];
  prism(out, 'plaster', link(0, 0), H.deck, 7.75, c.cream, { topSlot: 'slate', topColor: c.deck });
  const [low, high] = [outwardRing(link(0.15, 0.1)), outwardRing(link(1.75, 0.1))];
  if (level) diamonds(out, low, 7.8, high, 9.35, level > 1 ? low.map((p, i) => (Math.abs(p[0] - low[(i + 1) % 4][0]) < 0.1 ? 5 : 4)) : [2, 2, 2, 2]);
  else loft(out, 'slate', low, 7.8, high, 9.35, c.slateMean);
  prism(out, 'slate', high, 9.34, 9.35, c.slateMean);
  if (level > 1) fbox(out, 'iron', F, -0.04, 0.04, cy, H.pole, -0.9, -0.82, c.slateDark);
}

/** Steps from the portal down to the forecourt. */
function approach(out, level) {
  const { centre, wall, project } = fit.portal;
  const F = facade([centre, wall], [1, 0]);
  const n = level > 1 ? fit.steps.count : 1;
  const w = fit.steps.half;
  const tread = fit.steps.run / n;
  const first = project + 1.2;
  for (let i = 0; i < n; i++) {
    const y = -(fit.steps.drop * i) / n - 0.03;
    const d = first + tread * i;
    fbox(out, 'paving', F, -w, w, bottom + 1.5, y, i ? d : 0.04, d + tread, i % 2 ? c.base : c.floor);
  }
}

function market(out, level) {
  shell(out);
  mainFront(out, level);
  mainRear(out, level);
  necks(out, level);
  for (const pav of pavilions) pavilion(out, pav, level);
  nave(out, level);
  portal(out, level);
  if (level) approach(out, level);
}
export const buildSkyline = (out) => market(out, 0);
export const buildDistrict = (out) => market(out, 1);
export const buildStreet = (out) => market(out, 2);
export const buildCloseup = (out) => market(out, 3);
