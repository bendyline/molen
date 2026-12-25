import fs from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const read = (name) =>
  JSON.parse(fs.readFileSync(new URL('../' + name + '.json', import.meta.url)));
const frame = read('map-frame');
const plan = read('plan-controls');
const survey = read('native-map/wan-chai-market-native-survey');
const datum = read('terrain-grid').modelDatumElevationMeters;
const colors = {
  render: rgb('e3e2dc'),
  concrete: rgb('b6b6ab'),
  soffit: rgb('bdbcb2'),
  darkEdge: rgb('3c4448'),
  trim: rgb('646c6c'),
  glazing: rgb('4a5959'),
  lowerGlass: rgb('3d4b4b'),
  plinth: rgb('8e9187'),
  tower: rgb('d3d6d3'),
  towerLight: rgb('e6e8e4'),
  towerGlass: rgb('7f9aa2'),
  towerGlassDeep: rgb('5f7a86'),
  underside: rgb('8b8a80'),
  footGlass: rgb('7da096'),
  drumGlass: rgb('a9c4cc'),
  recess: rgb('46525a'),
  louver: rgb('5c6062'),
  slat: rgb('7b8082'),
  paleGlass: rgb('a8bcb8'),
  terrace: rgb('a9a597'),
  ceiling: rgb('c9c6ba'),
  doorway: rgb('2b3233'),
  setbackGlass: rgb('4d6470'),
  pillar: rgb('9ba3a8'),
  leaf: rgb('5f7a44'),
  leafLight: rgb('86974a'),
};
const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.91 },
};

function cap(out, slot, outline, y, color) {
  const points = outwardRing(outline);
  const indices = earcut(points.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
    tri(out, slot, a, c, b, color);
  }
}

function panel(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}

// The market front of 1937. `s` runs along the surveyed wall in meters, from the north-west rounding (s = 0, survey
// point 9) down Wan Chai Road, round the entrance corner (its middle is at s = 30.85) and along Queen's Road East.
// Heights are above the pavement at the main entrance. Positions and heights were measured in three open photographs
// whose cameras were solved on the surveyed outline (reference-rights/open-review.md).
const M = plan.market;
const front = survey.localPodium.slice(1, 34);
const stations = (() => {
  const s = [0];
  for (let i = 1; i < front.length; i++)
    s.push(s[i - 1] + Math.hypot(front[i][0] - front[i - 1][0], front[i][1] - front[i - 1][1]));
  return s.map((v) => v - s[8]);
})();
const outNormal = (i) => {
  const F = wallFace(front[i], front[i + 1]);
  return F.normal;
};
const mitres = front.map((_, i) => {
  const a = outNormal(Math.max(0, i - 1)),
    b = outNormal(Math.min(front.length - 2, i));
  const k = 1 / (1 + a[0] * b[0] + a[1] * b[1]);
  return [(a[0] + b[0]) * k, (a[1] + b[1]) * k];
});
const FIRST = stations[0],
  LAST = stations.at(-1),
  MIDDLE = 30.85;

/** The point `d` meters outside the wall at station `s`. */
function at(s, d = 0) {
  let i = 0;
  while (i < front.length - 2 && stations[i + 1] < s) i++;
  const t = (s - stations[i]) / (stations[i + 1] - stations[i]);
  const point = (j, k) => front[j][k] + mitres[j][k] * d;
  return [0, 1].map((k) => point(i, k) + (point(i + 1, k) - point(i, k)) * t);
}
const V = ([x, z], y) => [x, y, z];

/** Wall stations between a and b where the outline bends, thinned for the far levels. */
function breaks(a, b, level) {
  const step = [4, 2, 1, 1][level];
  return [
    a,
    ...stations.filter((v, i) => i % step === 0 && v > a + 0.02 && v < b - 0.02),
    b,
  ];
}
/** All stations of the wall top: the bends and the edges of the entrance, so that roof and walls meet. */
function rim(level) {
  const [porchA, porchB] = M.porch;
  const cuts = [FIRST, porchA - M.pier, porchB + M.pier, LAST];
  return cuts.slice(1).flatMap((b, i) => breaks(cuts[i], b, level).slice(i ? 1 : 0));
}

function wallQuad(out, slot, a, b, y0, y1, d, color) {
  if (b - a < 1e-4 || y1 - y0 < 1e-4) return;
  quad4(out, slot, V(at(a, d), y0), V(at(b, d), y0), V(at(b, d), y1), V(at(a, d), y1), color);
}

/** A wall from a to b with recessed openings; far levels lay the openings flat on the wall. */
function piercedWall(out, level, a, b, y0, y1, openings, color) {
  const mine = openings.filter((o) => o.a > a - 0.01 && o.b < b + 0.01);
  const cuts = breaks(a, b, level);
  if (level < 2) {
    for (let i = 1; i < cuts.length; i++)
      wallQuad(out, 'render', cuts[i - 1], cuts[i], y0, y1, 0, color);
    for (const o of mine) {
      if (level === 0 && o.small) continue;
      const parts = breaks(o.a, o.b, level);
      for (let i = 1; i < parts.length; i++)
        wallQuad(out, o.slot, parts[i - 1], parts[i], o.y0, o.y1, 0.05, o.color);
    }
    return;
  }
  const all = [...new Set([...cuts, ...mine.flatMap((o) => [o.a, o.b])])].sort((p, q) => p - q);
  for (let i = 1; i < all.length; i++) {
    const p = all[i - 1],
      q = all[i];
    if (q - p < 1e-4) continue;
    const here = mine
      .filter((o) => o.a <= p + 1e-6 && o.b >= q - 1e-6)
      .sort((m, n) => m.y0 - n.y0);
    let y = y0;
    for (const o of here) {
      wallQuad(out, 'render', p, q, y, o.y0, 0, color);
      const D = -o.depth;
      wallQuad(out, o.slot, p, q, o.y0, o.y1, D, o.color);
      quad4(
        out,
        'render',
        V(at(p, 0), o.y0),
        V(at(q, 0), o.y0),
        V(at(q, D), o.y0),
        V(at(p, D), o.y0),
        color,
      );
      quad4(
        out,
        'render',
        V(at(p, D), o.y1),
        V(at(q, D), o.y1),
        V(at(q, 0), o.y1),
        V(at(p, 0), o.y1),
        colors.soffit,
      );
      y = o.y1;
    }
    wallQuad(out, 'render', p, q, y, y1, 0, color);
  }
  for (const o of mine) {
    const D = -o.depth;
    quad4(
      out,
      'render',
      V(at(o.a, 0), o.y0),
      V(at(o.a, D), o.y0),
      V(at(o.a, D), o.y1),
      V(at(o.a, 0), o.y1),
      color,
    );
    quad4(
      out,
      'render',
      V(at(o.b, D), o.y0),
      V(at(o.b, 0), o.y0),
      V(at(o.b, 0), o.y1),
      V(at(o.b, D), o.y1),
      color,
    );
    for (const u of o.bars ?? []) {
      const w = o.barWidth / 2,
        s = o.a + (o.b - o.a) * u,
        [d0, d1] = [D, -o.barSet];
      const slot = o.barSlot ?? 'render',
        c = o.barColor ?? color;
      wallQuad(out, slot, s - w, s + w, o.y0, o.y1, d1, c);
      for (const [e, flip] of [
        [s - w, false],
        [s + w, true],
      ]) {
        const q = [V(at(e, d0), o.y0), V(at(e, d1), o.y0), V(at(e, d1), o.y1), V(at(e, d0), o.y1)];
        quad4(out, slot, ...(flip ? [q[1], q[0], q[3], q[2]] : q), c);
      }
    }
    if (level === 3)
      for (let j = 1; j <= (o.slats ?? 0); j++) {
        const y = o.y0 + ((o.y1 - o.y0) * j) / (o.slats + 1);
        const parts = breaks(o.a, o.b, level);
        for (let i = 1; i < parts.length; i++)
          wallQuad(out, 'trim', parts[i - 1], parts[i], y - 0.03, y + 0.03, D + 0.03, colors.slat);
      }
  }
}

const fifths = [1, 2, 3, 4, 5].map((i) => i / 6);
/** Every opening of the retained front. The two streets mirror each other about the entrance corner. */
const openings = [
  ...M.windowGroups.flatMap(([a, b]) =>
    M.wingWindowBands.map(([y0, y1]) => ({
      a,
      b,
      y0,
      y1,
      depth: 0.3,
      slot: 'glass',
      color: colors.glazing,
      bars: fifths,
      barWidth: 0.2,
      barSet: 0.02,
    })),
  ),
  ...M.bowWindows.flatMap(([a, b, panes]) =>
    M.bowWindowBands.map(([y0, y1]) => ({
      a,
      b,
      y0,
      y1,
      depth: 0.24,
      slot: 'glass',
      color: colors.lowerGlass,
      bars: Array.from({ length: panes - 1 }, (_, i) => (i + 1) / panes),
      barWidth: 0.07,
      barSet: 0.18,
      barSlot: 'trim',
      barColor: colors.darkEdge,
    })),
  ),
  ...M.louvers.map(([a, b, y0, y1]) => ({
    a,
    b,
    y0,
    y1,
    depth: 0.12,
    slot: 'trim',
    color: colors.louver,
    slats: Math.max(3, Math.round((y1 - y0) / 0.24)),
    small: y1 - y0 < 1.2,
  })),
  ...M.smallWindows.map(([a, b, y0, y1]) => ({
    a,
    b,
    y0,
    y1,
    depth: 0.14,
    slot: 'glass',
    color: colors.lowerGlass,
    bars: b - a > 0.8 ? [1 / 3, 2 / 3] : [],
    barWidth: 0.05,
    barSet: 0.1,
    barSlot: 'trim',
    barColor: colors.trim,
    small: true,
  })),
];

function frontage(out, level) {
  const full = survey.localPodium,
    top = M.wallTop,
    [porchA, porchB] = M.porch,
    porchTop = M.canopySoffit;
  // Below the lowest pavement the wall is a plain footing.
  const wall = (a, b, y0) => {
    const cuts = breaks(a, b, level);
    for (let i = 1; i < cuts.length; i++)
      wallQuad(out, 'footing', cuts[i - 1], cuts[i], M.footing, M.footingTop, 0, colors.plinth);
    piercedWall(out, level, a, b, y0, top, openings, colors.render);
  };
  wall(FIRST, porchA - M.pier, M.footingTop);
  wall(porchB + M.pier, LAST, M.footingTop);
  piercedWall(
    out,
    level,
    porchA - M.pier,
    porchB + M.pier,
    porchTop,
    top,
    openings,
    colors.render,
  );
  for (const [a, b] of [
    [porchA - M.pier, porchA],
    [porchB, porchB + M.pier],
  ]) {
    const cuts = breaks(a, b, level);
    for (let i = 1; i < cuts.length; i++) {
      wallQuad(out, 'footing', cuts[i - 1], cuts[i], M.footing, M.footingTop, 0, colors.plinth);
      wallQuad(out, 'trim', cuts[i - 1], cuts[i], M.footingTop, porchTop, 0, colors.darkEdge);
    }
  }
  porch(out, level);
  canopies(out, level);
  // Roof terrace behind a low parapet with a glass balustrade.
  const inner = 0.24,
    cuts = rim(level);
  const rear = [full[34], full[35], full[36], full[37], full[0]];
  cap(out, 'roof', [...cuts.map((s) => at(s, -inner)), ...rear], top - 0.32, colors.terrace);
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]];
    quad4(
      out,
      'render',
      V(at(a, 0), top),
      V(at(b, 0), top),
      V(at(b, -inner), top),
      V(at(a, -inner), top),
      colors.render,
    );
    quad4(
      out,
      'render',
      V(at(b, -inner), top - 0.32),
      V(at(a, -inner), top - 0.32),
      V(at(a, -inner), top),
      V(at(b, -inner), top),
      colors.render,
    );
    if (level === 0) continue;
    const g = -0.12,
      h = top + M.balustrade;
    wallQuad(out, 'glass', a, b, top, h, g + 0.02, colors.paleGlass);
    quad4(
      out,
      'glass',
      V(at(b, g - 0.02), top),
      V(at(a, g - 0.02), top),
      V(at(a, g - 0.02), h),
      V(at(b, g - 0.02), h),
      colors.paleGlass,
    );
    if (level > 1) strip(out, 'trim', a, b, [g - 0.04, g + 0.04], h, h + 0.05, colors.darkEdge);
  }
}

/** A rail or slab edge of rectangular section along the wall between two stations. */
function strip(out, slot, a, b, [d0, d1], y0, y1, color) {
  wallQuad(out, slot, a, b, y0, y1, d1, color);
  quad4(out, slot, V(at(b, d0), y0), V(at(a, d0), y0), V(at(a, d0), y1), V(at(b, d0), y1), color);
  quad4(out, slot, V(at(a, d1), y1), V(at(b, d1), y1), V(at(b, d0), y1), V(at(a, d0), y1), color);
  quad4(out, slot, V(at(a, d0), y0), V(at(b, d0), y0), V(at(b, d1), y0), V(at(a, d1), y0), color);
}

/** Thin curved slab: `path` is a list of [station on the wall, outer point]. */
function shelf(out, path, y0, y1, top, side, under) {
  for (let i = 1; i < path.length; i++) {
    const [sa, a] = path[i - 1],
      [sb, b] = path[i];
    const p = at(sa),
      q = at(sb);
    // At a rounded tip the outer point lies on the wall, which leaves a triangle.
    const tip = [a, p, b, q].map((v) => v.map((x) => Math.round(x * 1e4)).join());
    const ring = tip[0] === tip[1] ? [a, b, q] : tip[2] === tip[3] ? [a, b, p] : [a, b, q, p];
    for (let j = 1; j + 1 < ring.length; j++) {
      tri(out, 'render', V(ring[0], y1), V(ring[j], y1), V(ring[j + 1], y1), top);
      tri(out, 'render', V(ring[0], y0), V(ring[j + 1], y0), V(ring[j], y0), under);
    }
    quad4(out, 'trim', V(a, y0), V(b, y0), V(b, y1), V(a, y1), side);
  }
}

function canopies(out, level) {
  const thick = M.finThickness;
  // The three fins of the entrance bow: an even projection, both ends rounded back to the wall.
  const [finA, finB] = M.bowFins,
    n = [6, 12, 20, 32][level];
  const rounded = (s, a, b, r) => {
    const e = Math.min(s - a, b - s);
    return e >= r ? 1 : Math.sqrt(Math.max(0, 1 - ((r - e) / r) ** 2));
  };
  const lay = (a, b, r, depth, y) => {
    const ends = [0.02, 0.08, 0.2, 0.42, 0.7, 1].map((v) => v * r);
    const inside = [];
    for (let i = 1; i < n; i++) inside.push(a + r + ((b - a - 2 * r) * i) / n);
    const s = [
      a,
      ...(level ? ends.map((v) => a + v) : [a + r]),
      ...inside,
      ...(level ? ends.map((v) => b - v).reverse() : [b - r]),
      b,
    ];
    shelf(
      out,
      s.map((v) => [v, at(v, depth * rounded(v, a, b, r))]),
      y,
      y + thick,
      colors.render,
      colors.darkEdge,
      colors.soffit,
    );
  };
  for (const y of M.bowFinUndersides) lay(finA, finB, 1.3, M.bowFinProjection, y);
  // The window canopies of the two streets: rounded towards the corner, cut off by the plain end blocks.
  const wing = (from, to, y) => {
    const dir = Math.sign(to - from),
      r = 1.8;
    const s = [0, ...(level ? [0.03, 0.12, 0.3, 0.6, 1] : [1])].map((v) => from + dir * v * r);
    const [a, b] = dir > 0 ? [s.at(-1), to] : [to, s.at(-1)];
    const rest = breaks(a, b, level);
    const list = dir > 0 ? [...s.slice(0, -1), ...rest] : [...rest, ...s.slice(0, -1).reverse()];
    shelf(
      out,
      list.map((v) => {
        const e = Math.abs(v - from);
        return [
          v,
          at(v, M.wingCanopyProjection * (e >= r ? 1 : Math.sqrt(1 - ((r - e) / r) ** 2))),
        ];
      }),
      y,
      y + thick,
      colors.render,
      colors.darkEdge,
      colors.soffit,
    );
  };
  for (const y of M.wingCanopyUndersides) {
    wing(M.wingCanopyStarts[0], FIRST, y);
    wing(M.wingCanopyStarts[1], LAST, y);
  }
  // The deep entrance canopy: a dark band over a pale soffit that stands a little back.
  const half = M.entranceCanopy,
    O = at(MIDDLE);
  const a = at(M.bowFins[0]),
    b = at(M.bowFins[1]),
    L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    m = [-t[1], t[0]];
  const P = ([u, v]) => [O[0] + t[0] * u + m[0] * v, O[1] + t[1] * u + m[1] * v];
  const right = level === 0 ? half.filter((_, i) => i % 3 === 0) : half;
  const plan2 = [
    ...right
      .slice(1)
      .reverse()
      .map(([u, v]) => [-u, v]),
    ...right,
  ];
  // The wall behind, sampled so that the slab closes against it.
  const [endA, endB] = M.entranceCanopyEnds;
  const back = breaks(endA, endB, level)
    .map((s) => at(s))
    .reverse();
  const slab = (ring, y0, y1, slot, color, under) => {
    const pts = [...ring.map(P), ...back];
    cap(out, 'render', pts, y1, colors.render);
    under && capDown(out, 'render', pts, y0, under);
    for (let i = 1; i < ring.length; i++)
      quad4(
        out,
        slot,
        V(P(ring[i - 1]), y0),
        V(P(ring[i]), y0),
        V(P(ring[i]), y1),
        V(P(ring[i - 1]), y1),
        color,
      );
  };
  slab(plan2, M.canopyBand[0], M.canopyBand[1], 'trim', colors.darkEdge, colors.soffit);
  if (level > 0) {
    const shrunk = plan2.map(([u, v], i) => {
      const p = plan2[Math.max(0, i - 1)],
        q = plan2[Math.min(plan2.length - 1, i + 1)];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const k = i === 0 || i === plan2.length - 1 ? 0 : 0.35;
      return [u - (-(q[1] - p[1]) / len) * k, v - ((q[0] - p[0]) / len) * k];
    });
    slab(
      shrunk,
      M.canopySoffit,
      M.canopyBand[0],
      'render',
      colors.render,
      colors.ceiling,
    );
  }
  const S = M.column / 2;
  for (const side of [-1, 1]) {
    const [cu, cv] = [side * M.columnCenter[0], M.columnCenter[1]];
    const ring = [
      [cu - S, cv - S],
      [cu - S, cv + S],
      [cu + S, cv + S],
      [cu + S, cv - S],
    ].map(P);
    const c = outwardRing(ring);
    for (let i = 0; i < 4; i++) {
      const F = wallFace(c[i], c[(i + 1) % 4]);
      panel(out, 'trim', F, 0, F.length, -0.6, M.canopySoffit, 0, colors.darkEdge);
    }
  }
}

function capDown(out, slot, outline, y, color) {
  const points = outwardRing(outline);
  const indices = earcut(points.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
    // Points of a straight edge leave slivers without area.
    if (Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])) < 1e-5) continue;
    tri(out, slot, a, b, c, color);
  }
}

/** The open entrance hall behind the columns: pale side walls and a dark way into the building. */
function porch(out, level) {
  const [sa, sb] = M.porch,
    A = at(sa),
    B = at(sb),
    y1 = M.canopySoffit,
    floor = M.porchFloor;
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const t = [(B[0] - A[0]) / L, (B[1] - A[1]) / L],
    m = [-t[1], t[0]];
  const inward = ([x, z], d) => [x - m[0] * d, z - m[1] * d];
  const D = M.porchDepth,
    C = inward(A, D),
    E = inward(B, D);
  const face = (slot, p, q, lo, hi, color, d = 0) => {
    const F = wallFace(p, q);
    panel(out, slot, F, 0, F.length, lo, hi, d, color);
  };
  const mid = level < 1 ? [] : breaks(sa, sb, level).slice(1, -1);
  const outer = [A, ...mid.map((s) => at(s)), B];
  // Faces look into the hall, so they run the other way round.
  face('render', A, C, floor - 0.6, y1, colors.render);
  face('render', E, B, floor - 0.6, y1, colors.render);
  const pt = (u) => [C[0] + (E[0] - C[0]) * u, C[1] + (E[1] - C[1]) * u];
  face('render', C, pt(0.16), floor - 0.6, y1, colors.render);
  face('render', pt(0.84), E, floor - 0.6, y1, colors.render);
  face('glass', pt(0.16), pt(0.84), floor - 0.6, y1, colors.doorway);
  if (level > 1) {
    const F = wallFace(pt(0.16), pt(0.84));
    for (let i = 0; i <= 6; i++) {
      const u = (F.length * i) / 6;
      fbox(out, 'trim', F, Math.max(0, u - 0.05), Math.min(F.length, u + 0.05), floor, y1, 0, 0.06, colors.trim);
    }
    fbox(out, 'trim', F, 0, F.length, 2.55, 2.68, 0.002, 0.075, colors.trim);
  }
  cap(out, 'footing', [...outer, E, C], floor, colors.plinth);
  for (let i = 1; i < outer.length; i++)
    face('footing', outer[i - 1], outer[i], M.footing, floor, colors.plinth);
  capDown(out, 'render', [...outer, E, C], y1, colors.ceiling);
}

/** The plain service block along the hillside: louvers and the vehicle entrance face Wan Chai Road. */
function rearBlock(out, level) {
  const full = survey.localPodium,
    R = plan.rearBlock;
  const ring = [full[36], full[37], full[0], full[1], full[33], full[34], full[35]];
  const p = outwardRing(ring);
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      F = wallFace(a, b);
    // The side towards the market shows only above the market's roof.
    const hidden = [a, b].every((q) => q === full[1] || q === full[33]);
    const low = hidden ? M.wallTop - 0.4 : M.footing;
    const street = [a, b].every((q) => q === full[37] || q === full[0]);
    if (!street || level === 0) {
      panel(out, 'render', F, 0, F.length, low, R.top, 0, colors.render);
      if (street)
        for (const [y0, y1] of R.louverBands)
          panel(out, 'trim', F, 1.2, F.length - 1.4, y0, y1, 0.05, colors.louver);
      continue;
    }
    // Seen from Wan Chai Road: the gate is cut in, the louvers lie flush.
    const [g0, g1, gTop, gDepth] = R.gate;
    panel(out, 'render', F, 0, g0, low, gTop, 0, colors.render);
    panel(out, 'render', F, g1, F.length, low, gTop, 0, colors.render);
    panel(out, 'render', F, 0, F.length, gTop, R.top, 0, colors.render);
    panel(out, 'trim', F, g0, g1, low, gTop, -gDepth, colors.doorway);
    quad4(out, 'render', F.P(g0, low, 0), F.P(g0, low, -gDepth), F.P(g0, gTop, -gDepth), F.P(g0, gTop, 0), colors.render);
    quad4(out, 'render', F.P(g1, low, -gDepth), F.P(g1, low, 0), F.P(g1, gTop, 0), F.P(g1, gTop, -gDepth), colors.render);
    quad4(out, 'render', F.P(g0, gTop, -gDepth), F.P(g1, gTop, -gDepth), F.P(g1, gTop, 0), F.P(g0, gTop, 0), colors.soffit);
    quad4(out, 'footing', F.P(g0, R.gateFloor, 0), F.P(g1, R.gateFloor, 0), F.P(g1, R.gateFloor, -gDepth), F.P(g0, R.gateFloor, -gDepth), colors.plinth);
    for (const [y0, y1] of R.louverBands) {
      panel(out, 'trim', F, 1.2, F.length - 1.4, y0, y1, 0.04, colors.louver);
      if (level === 3)
        for (let y = y0 + 0.24; y < y1 - 0.1; y += 0.24)
          panel(out, 'trim', F, 1.2, F.length - 1.4, y - 0.03, y + 0.03, 0.07, colors.slat);
    }
  }
  cap(out, 'roof', p, R.top, colors.terrace);
}

/** The glazed storeys set back on the market roof: a shaded recess, a curved glass band over it and the upper terrace. */
function setback(out, level) {
  const T = plan.setback,
    base = M.wallTop - 0.32,
    full = survey.localPodium,
    endA = full[1],
    endB = full[33];
  const [sa, sb] = T.stations;
  const n = [8, 14, 26, 36][level];
  const curve = (inset) =>
    Array.from({ length: n + 1 }, (_, i) => at(sa + ((sb - sa) * i) / n, -inset));
  const line = curve(T.inset),
    back = curve(T.recess);
  const wall = (path, y0, y1, slot, color, d = 0, flip = false) => {
    for (let i = 1; i < path.length; i++) {
      const F = wallFace(path[i - 1], path[i]);
      if (!flip) panel(out, slot, F, 0, F.length, y0, y1, d, color);
      else
        quad4(
          out,
          slot,
          F.P(F.length, y0, d),
          F.P(0, y0, d),
          F.P(0, y1, d),
          F.P(F.length, y1, d),
          color,
        );
    }
  };
  const [lip, glass] = T.lip;
  wall(back, base, lip, 'glass', colors.setbackGlass);
  capDown(out, 'trim', [...line, ...back.slice().reverse()], lip, colors.underside);
  wall(line, lip, glass, 'render', colors.render);
  wall(line, glass, T.floor, 'glass', colors.setbackGlass);
  // Ends and roof run back into the service block.
  for (const [a, b, y0] of [
    [endA, line[0], lip],
    [line.at(-1), endB, lip],
    [endA, back[0], base],
    [back.at(-1), endB, base],
  ]) {
    const F = wallFace(a, b);
    panel(out, 'render', F, 0, F.length, y0, y0 === lip ? T.floor : lip, 0, colors.render);
  }
  capDown(out, 'trim', [endA, back[0], line[0]], lip, colors.underside);
  capDown(out, 'trim', [endB, back.at(-1), line.at(-1)], lip, colors.underside);
  cap(out, 'roof', [endA, ...line, endB], T.floor, colors.terrace);
  if (level > 0) {
    wall(line, T.floor, T.rail, 'glass', colors.paleGlass, -0.02);
    wall(line, T.floor, T.rail, 'glass', colors.paleGlass, -0.08, true);
    for (let i = 1; i < line.length; i++) {
      const F = wallFace(line[i - 1], line[i]);
      quad4(
        out,
        'trim',
        F.P(0, T.rail, -0.02),
        F.P(F.length, T.rail, -0.02),
        F.P(F.length, T.rail, -0.08),
        F.P(0, T.rail, -0.08),
        colors.darkEdge,
      );
    }
  }
  if (level > 1)
    for (let i = 0; i < line.length; i++) {
      const F = wallFace(
        line[Math.min(i, line.length - 2)],
        line[Math.min(i, line.length - 2) + 1],
      );
      const u = i === line.length - 1 ? F.length : 0;
      fbox(out, 'trim', F, u - 0.04, u + 0.04, glass, T.rail, 0, 0.05, colors.darkEdge);
    }
  for (const [x, z] of T.columns)
    lathe(
      out,
      'trim',
      [x, z],
      [
        [T.floor - 0.05, T.columnRadius, T.columnRadius],
        [plan.tower.edge + 0.05, T.columnRadius, T.columnRadius],
      ],
      [4, 6, 10, 14][level],
      colors.pillar,
    );
  if (level > 0) planting(out, level, base, T);
}

/** Rounded shrubs along both terraces, evenly spaced along the wall. */
function planting(out, level, base, T) {
  const sides = level === 1 ? 5 : 7;
  const shrub = ([x, z], y, r, h, color) =>
    lathe(
      out,
      'trim',
      [x, z],
      [
        [y, r * 0.55, r * 0.55],
        [y + h * 0.45, r, r],
        [y + h * 0.85, r * 0.62, r * 0.62],
        [y + h, r * 0.08, r * 0.08],
      ],
      sides,
      color,
    );
  for (const [d, y, from, to, count] of [
    [-2.2, base - 0.03, T.stations[0] + 2, T.stations[1] - 2, 15],
    [-T.inset - 1.5, T.floor - 0.03, T.stations[0] + 8, T.stations[1] - 8, 10],
  ])
    for (let i = 0; i < count; i++) {
      const k = (i * 7) % 5;
      shrub(
        at(from + ((to - from) * (i + 0.5)) / count, d),
        y,
        0.95 + k * 0.1,
        2.0 + ((i * 3) % 4) * 0.35,
        i % 2 ? colors.leaf : colors.leafLight,
      );
    }
}

/** Survey points of the tower outline that each level keeps. */
const towerPoints = [
  [0, 3, 4, 8, 14, 18, 22, 25, 28, 31, 33, 34, 35, 36, 39, 42, 45, 47, 48, 49, 51, 53, 57, 59],
  [
    0, 1, 3, 4, 7, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 31, 33, 34, 35, 36, 39, 42, 45, 47, 48,
    49, 50, 51, 52, 54, 56, 58, 59,
  ],
  [
    0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 13, 14, 15, 16, 18, 19, 20, 21, 22, 24, 26, 28, 30, 32, 33,
    34, 35, 36, 38, 40, 42, 44, 46, 47, 48, 49, 50, 51, 52, 54, 56, 58, 59, 60,
  ],
  survey.localTower.map((_, i) => i).filter((i) => ![9, 11, 17].includes(i)),
];

/** Sum of several colours, each with its weight on the surface. */
const blend = (...parts) =>
  [0, 1, 2].map((k) => parts.reduce((sum, [color, share]) => sum + color[k] * share, 0));
/** The glass surface renders a colour lighter than the wall surfaces do; wall shares painted on glass are cut by this. */
const wallOnGlass = 0.74;
/** Mean glass colour of the closeup bays between two points of the surveyed plan. */
const bayGlass = (from, to) => {
  const full = survey.localTower;
  let deep = 0,
    total = 0;
  for (let i = from; i < to; i++) {
    const [p, q] = [full[i], full[(i + 1) % full.length]],
      length = Math.hypot(q[0] - p[0], q[1] - p[1]);
    total += length;
    if (i % 3 === 0) deep += length;
  }
  return blend([colors.towerGlassDeep, deep / total], [colors.towerGlass, 1 - deep / total]);
};

/** One Wanchai: a glazed foot storey, window bands, a bow of balconies between two wings and a glass drum on top. */
function tower(out, level) {
  const T = plan.tower,
    full = survey.localTower;
  const keep = towerPoints[level],
    ring = keep.map((i) => full[i]);
  const roof = plan.dimensions.towerSurveyTopHKPD - datum;
  const inBow = (k) => keep[k] >= 36 && keep[k] < 47;
  // Underside on columns, the glazed lobby behind and the lower feet of the two rear corners.
  capDown(out, 'trim', ring, T.edge, colors.underside);
  for (let i = 0; i < T.core.length; i++) {
    const F = wallFace(T.core[i], T.core[(i + 1) % T.core.length]);
    panel(out, 'glass', F, 0, F.length, plan.setback.floor - 0.1, T.edge, 0, colors.setbackGlass);
  }
  for (const [x, z, r] of T.rearCorners) {
    const sides = [6, 8, 12, 18][level];
    for (const [y0, y1, slot, color] of [
      [T.rearFoot, T.rearFoot + 0.5, 'concrete', colors.towerLight],
      [T.rearFoot + 0.5, T.edge, 'glass', colors.footGlass],
    ])
      lathe(
        out,
        slot,
        [x, z],
        [
          [y0, r, r],
          [y1, r, r],
        ],
        sides,
        color,
        { capTop: false, capBottom: y0 === T.rearFoot },
      );
  }
  cap(out, 'roof', ring, roof, colors.terrace);
  for (let k = 0; k < ring.length; k++) {
    const i = keep[k],
      F = wallFace(ring[k], ring[(k + 1) % ring.length]),
      L = F.length,
      bow = inBow(k),
      top = bow ? T.bowTop : roof;
    const face = (slot, u0, u1, y0, y1, d, color) => panel(out, slot, F, u0, u1, y0, y1, d, color);
    face('concrete', 0, L, T.edge, top, 0, colors.tower);
    face('glass', 0, L, T.edgeTop, T.glassTop, 0.03, colors.footGlass);
    if (bow) {
      face('glass', 0, L, T.bowTop, T.drumTop, 0, colors.drumGlass);
      if (level > 1) {
        const bands = level === 3 ? 10 : 5;
        for (let j = 0; j <= bands; j++) {
          const y = T.bowTop + ((T.drumTop - T.bowTop - 0.14) * j) / bands;
          face('trim', 0, L, y, y + 0.14, 0.03, colors.towerLight);
        }
      }
    }
    const narrow = L < 0.65,
      u = narrow ? 0.02 : Math.min(0.2, L * 0.12);
    const deep = i % 3 === 0,
      glass = deep ? colors.towerGlassDeep : colors.towerGlass;
    // From afar one pane stands for windows, white walls and balconies together.
    const far =
      bow && i >= 40
        ? blend(
            [colors.recess, 0.47],
            [colors.paleGlass, 0.27],
            [colors.towerLight, 0.26 * wallOnGlass]
          )
        : blend(
            [bayGlass(i, k + 1 < keep.length ? keep[k + 1] : survey.localTower.length), 0.6],
            [colors.tower, 0.4 * wallOnGlass]
          );
    if (level === 0) {
      if (L > 0.5) face('glass', u, L - u, T.firstFloor + 0.4, top - 1.2, 0.03, far);
      continue;
    }
    const count = bow ? T.bowStoreys : T.wingStoreys;
    if (level === 1) {
      face('glass', u, L - u, T.firstFloor + 0.4, top - 0.9, 0.03, far);
      for (let j = 0; j < count; j += 3) {
        const y = T.firstFloor + j * T.storeyHeight;
        face('trim', 0, L, y - 0.35, y + 0.5, 0.07, colors.towerLight);
      }
      continue;
    }
    // The bow has windows in its first third and open balconies with glass fronts in the rest.
    const balcony = (bow && i >= 40) || i === 35 || i === 47;
    for (let j = 0; j < count; j++) {
      const y = T.firstFloor + j * T.storeyHeight;
      if (balcony) {
        face('glass', bow ? 0 : u, bow ? L : L - u, y + 1.25, y + 2.85, 0.03, colors.recess);
        face('glass', bow ? 0 : u, bow ? L : L - u, y + 0.35, y + 1.25, 0.07, colors.paleGlass);
        face('trim', 0, L, y - 0.35, y + 0.35, 0.1, colors.towerLight);
        continue;
      }
      face('glass', u, L - u, y + 0.62, y + 2.7, 0.03, glass);
      if (level === 3 && L >= 1.6) {
        const m = L * 0.53;
        face('trim', m - 0.04, m + 0.04, y + 0.62, y + 2.7, 0.06, colors.trim);
        if (deep) face('trim', u, L - u, y + 1.12, y + 1.22, 0.09, colors.towerLight);
      }
    }
    // White uprights part the bow into its bays.
    if (bow && [36, 40, 46].includes(i))
      fbox(out, 'trim', F, 0, 0.34, T.glassTop, T.bowTop, 0, 0.16, colors.towerLight);
  }
  crown(out, level, roof);
  if (level > 0) for (const spot of T.balconies) roundBalconies(out, level, spot);
}

/** The glass drum continues the bow above the roof; its back is closed and tall fins stand before its front. */
function crown(out, level, roof) {
  const T = plan.tower,
    full = survey.localTower,
    keep = towerPoints[level].filter((i) => i >= 36 && i <= 47);
  const arc = keep.map((i) => full[i]),
    [a, b] = [arc[0], arc.at(-1)],
    L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    m = [-t[1], t[0]];
  const P = (u, d) => [a[0] + t[0] * u - m[0] * d, a[1] + t[1] * u - m[1] * d];
  const drum = [...arc, P(L, 6.5), P(0, 6.5)];
  for (const [p, q] of [
    [b, P(L, 6.5)],
    [P(L, 6.5), P(0, 6.5)],
    [P(0, 6.5), a],
  ]) {
    const F = wallFace(p, q);
    panel(out, 'glass', F, 0, F.length, roof, T.drumTop, 0, colors.drumGlass);
  }
  cap(out, 'roof', drum, T.drumTop, colors.terrace);
  // A lower glass collar stands behind and beside the drum.
  const collar = [P(-1.6, 1.5), P(L + 1.6, 1.5), P(L + 1.6, 8), P(-1.6, 8)];
  for (let i = 0; i < 4; i++) {
    const F = wallFace(collar[i], collar[(i + 1) % 4]);
    panel(out, 'glass', F, 0, F.length, roof, T.collarTop, 0, colors.drumGlass);
  }
  cap(out, 'roof', collar, T.collarTop, colors.terrace);
  if (level < 1) return;
  arc.forEach((p, i) => {
    const q = arc[Math.min(i + 1, arc.length - 1)],
      o = arc[Math.min(i, arc.length - 2)];
    const F = wallFace(o, q),
      u = i === arc.length - 1 ? F.length : 0,
      long = i % 2 === 0;
    fbox(
      out,
      'trim',
      F,
      u - 0.09,
      u + 0.09,
      long ? T.finBottom : T.finBottom + 3.2,
      long ? T.finTop : T.finTop - 0.7,
      0.06,
      0.5,
      colors.towerLight,
      { bottom: true },
    );
  });
}

/** Rounded balconies, one above the other, on the outer edge of each wing. */
function roundBalconies(out, level, [x, z, r]) {
  const T = plan.tower,
    sides = [0, 6, 10, 14][level],
    foot = T.firstFloor - 1.2,
    head = T.firstFloor + T.wingStoreys * T.storeyHeight;
  const tube = (y0, y1, radius, slot, color, caps = {}) =>
    lathe(
      out,
      slot,
      [x, z],
      [
        [y0, radius, radius],
        [y1, radius, radius],
      ],
      sides,
      color,
      { capTop: false, ...caps },
    );
  if (level === 1) {
    tube(foot, head, r, 'concrete', colors.tower, { capTop: true, capBottom: true });
    return;
  }
  for (let j = 0; j < T.wingStoreys; j++) {
    const y = T.firstFloor + j * T.storeyHeight,
      low = j === 0 ? foot : y - 0.45;
    tube(low, y + 0.4, r, 'concrete', colors.towerLight, { capBottom: true });
    tube(y + 0.4, y + 1.25, r, 'glass', colors.paleGlass, { capTop: true });
    tube(y + 1.25, y + T.storeyHeight - 0.45, r - 0.42, 'glass', colors.recess);
  }
  tube(head - 0.45, head + 0.5, r, 'concrete', colors.towerLight, { capTop: true, capBottom: true });
}

function build(out, level) {
  frontage(out, level);
  rearBlock(out, level);
  setback(out, level);
  tower(out, level);
}

export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
const recipe = 'old-wanchai-market-building-model.mjs';
const camera = [-163, 117, 178],
  lookAt = [0, 67, 2];
export const model = {
  id: plan.model,
  key: plan.model,
  cell: plan.cell,
  recipe,
  title: 'Old Wan Chai Market Building',
  wikidataId: plan.wikidataId,
  category: 'historic-market',
  surfaces,
  build: closeup,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'mapped-footprint',
  groundContactBasis: frame.terrainContact.basis,
  brief:
    'The 1937 Streamline Moderne front of Old Wan Chai Market, white with thin curved canopies round the corner of Queen’s Road East and Wan Chai Road, beneath the One Wanchai tower.',
  camera,
  lookAt,
  sunDirection: [-45, 66, 76],
  mediumFiContext: {
    scale: 1,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  buildingCutout: {
    outline: frame.geometry.outline,
    minimumCoverage: 0.91,
    basis: 'Current One Wanchai podium including the retained market corner.',
  },
  embeddedCanonicalGraphs: ['plaster_lime', 'concrete_plain', 'stone_granite'],
  recipeDependencies: ['place-recipe-kit.mjs', 'polygon-triangulation.mjs'],
  sourceDocuments: plan.requiredSourceDocuments,
  progressLedger: 'qualla-004.PROGRESS.md',
  qaCameras: [
    { name: 'retained-market-entrance', position: [-41, 1.9, 34], lookAt: [-13, 6.6, 12] },
    { name: 'queen-road-east-frontage', position: [14, 6, 50], lookAt: [-4, 7, 18] },
    { name: 'wan-chai-road-end', position: [-48, 2.4, -30], lookAt: [-22, 7, -6] },
    { name: 'modern-tower-and-podium', position: [-139, 102, 119], lookAt: [0, 71, 0] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'old-wanchai-market-building-' + reviewLod,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: 'content/worldgen/source/places/' + plan.cell + '/' + plan.model + '/models/' + recipe,
    level: 'skyline',
    export: 'skyline',
    errorMeters: 0.71,
    surfaces,
    authoredLevels: {
      district: { export: 'district', errorMeters: 0.28, surfaces },
      street: { export: 'street', errorMeters: 0.13, surfaces },
      closeup: { export: 'closeup', errorMeters: 0.04, surfaces },
    },
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original 3D work under repository license. Terrain and measured plan from the Hong Kong Lands Department under the Hong Kong Government open data terms.',
};
