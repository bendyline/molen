/** The waterfront fort, its four round towers, the gate block and its two level courts in 2004. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B as box,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const requireFromWorldgen = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { default: earcut } = requireFromWorldgen('earcut');
const read = (name) => JSON.parse(fs.readFileSync(new URL(`../${name}.json`, import.meta.url)));
const plan = read('plan-controls'),
  s = plan.section;
const {
  polygons: [outline],
  holes,
} = read('map-frame').geometry;

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96, metallic: 0 },
  weathered: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.94, metallic: 0 },
  cut: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92, metallic: 0 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.92, metallic: 0 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.93, metallic: 0 },
};
const c = Object.fromEntries(
  Object.entries({
    wall: '989083',
    shore: 'a29989',
    warm: 'a99b87',
    worn: '8a8478',
    base: '777064',
    coping: 'a49c8b',
    light: 'b5a894',
    walk: '9c9481',
    shade: '72695e',
    hole: '423d34',
    timber: '514337',
    stage: 'a39b8c',
    floor: '9a9284',
    tile: '6f6a63',
    post: '6b5a49',
    loft: '7d6c59',
    seat: 'b3a796',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const white = 'palette:#ffffff',
  up = [0, 1, 0];
const p3 = ([x, z], y) => [x, y, z];
const area = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - z * u;
  }, 0);

function face(out, slot, points, expected, tint) {
  let normal = normalFor(...points);
  if (normal.reduce((sum, value, i) => sum + value * expected[i], 0) < 0) {
    points = [...points].reverse();
    normal = normalFor(...points);
  }
  if (points.length === 4) quad(out, slot, points, normal, tint);
  else
    out.addTriangle(
      slot,
      white,
      points,
      normal,
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      tint,
    );
}

function plane(a, b, sign) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const normal = [(sign * dz) / length, 0, (-sign * dx) / length];
  const at = (u, y, offset = 0) => [
    a[0] + (dx * u) / length + normal[0] * offset,
    y,
    a[1] + (dz * u) / length + normal[2] * offset,
  ];
  return { a, b, length, normal, at };
}

function planar(out, slot, outer, holes, to3d, normal, tint) {
  const points = [...outer, ...holes.flat()];
  let offset = outer.length;
  const indices = earcut(
    points.flat(),
    holes.map((ring) => {
      const start = offset;
      offset += ring.length;
      return start;
    }),
  );
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = indices.slice(i, i + 3).map((index) => points[index]);
    if (Math.abs(area(triangle)) < 1e-8) continue;
    face(out, slot, triangle.map(to3d), normal, tint);
  }
}

function recess(out, wall, opening, depth, slot, tint, lod) {
  const { at, normal } = wall;
  planar(out, slot, opening, [], ([u, y]) => at(u, y, -depth), normal, tint);
  if (!lod) return;
  for (let i = 0; i < opening.length; i++) {
    const [a, y] = opening[i],
      [b, h] = opening[(i + 1) % opening.length];
    const points = [at(a, y), at(b, h), at(b, h, -depth), at(a, y, -depth)];
    face(out, 'masonry', points, normalFor(...points), c.shade);
  }
}

/** One flat wall with its deep openings; `rows` lists the openings by height above the ground. */
function openings(out, wall, top, lod, rows, gate = false, exterior = true) {
  const { a, b, length, normal, at } = wall;
  const polygon = [
    [0, s.foundation],
    [length, s.foundation],
    [length, top],
    [0, top],
  ];
  const slot = exterior && lod >= 2 ? 'weathered' : 'masonry';
  const windows = [];
  if (lod)
    for (const { y, height, width, spacing } of rows) {
      const count = Math.max(1, Math.round(length / spacing));
      const w = Math.min(width, length * 0.4) / 2,
        h = height / 2;
      for (let i = 0; i < count; i++) {
        const u = (length * (i + 0.5)) / count;
        windows.push([
          [u - w, y - h],
          [u - w, y + h],
          [u + w, y + h],
          [u + w, y - h],
        ]);
      }
    }
  if (gate) gateway(out, wall, polygon, slot, lod);
  else
    planar(out, slot, polygon, windows, ([u, y]) => at(u, y), normal, exterior ? c.wall : c.shore);
  if (exterior && lod >= 2 && !gate)
    face(
      out,
      'weathered',
      [
        at(0, s.foundation, 0.018),
        at(length, s.foundation, 0.018),
        at(length, 0.75, 0.018),
        at(0, 0.75, 0.018),
      ],
      normal,
      c.base,
    );
  for (const window of windows) {
    recess(out, wall, window, 0.42, 'recess', c.hole, lod);
    if (lod < 2) continue;
    const [[u, y], [, h], , [v]] = window;
    // A pale flat lintel lies over each opening.
    face(
      out,
      'cut',
      [
        at(u - 0.18, h, 0.045),
        at(v + 0.18, h, 0.045),
        at(v + 0.18, h + 0.17, 0.045),
        at(u - 0.18, h + 0.17, 0.045),
      ],
      normal,
      c.coping,
    );
    if (lod > 2)
      face(
        out,
        'cut',
        [
          at(u - 0.05, y - 0.06, 0.04),
          at(v + 0.05, y - 0.06, 0.04),
          at(v + 0.05, y + 0.03, 0.04),
          at(u - 0.05, y + 0.03, 0.04),
        ],
        normal,
        c.coping,
      );
  }
}

/** The carved door in the corner of the gate block, three steps above the street. */
function gateway(out, wall, polygon, slot, lod) {
  const { a, b, length, normal, at } = wall;
  const { along, width, height, stepWidths, tread, rise, toe } = s.entry;
  const left = along - width / 2;
  const right = along + width / 2;
  const sill = toe + stepWidths.length * rise;
  const head = sill + height;
  const opening = [
    [left, sill],
    [left, head],
    [right, head],
    [right, sill],
  ];
  const { y, height: h, width: w } = s.gateBlock.windows[1];
  const window = [
    [along - w / 2, y - h / 2],
    [along - w / 2, y + h / 2],
    [along + w / 2, y + h / 2],
    [along + w / 2, y - h / 2],
  ];
  recess(out, wall, opening, 0.42, 'timber', c.timber, lod);
  if (lod) recess(out, wall, window, 0.42, 'recess', c.hole, lod);
  planar(
    out,
    slot,
    polygon,
    lod ? [opening, window] : [opening],
    ([u, v]) => at(u, v),
    normal,
    c.wall,
  );
  if (lod) {
    const trim = 0.2;
    planar(
      out,
      'timber',
      [
        [left - trim, sill],
        [left - trim, head + 0.5],
        [right + trim, head + 0.5],
        [right + trim, sill],
      ],
      [opening],
      ([u, v]) => at(u, v, 0.05),
      normal,
      c.timber,
    );
  }
  const side = [(b[0] - a[0]) / length, 0, (b[1] - a[1]) / length];
  for (const [i, stepWidth] of stepWidths.entries()) {
    const run = (stepWidths.length - i) * tread;
    const start = along - stepWidth / 2;
    const end = along + stepWidth / 2;
    const bed = -0.35;
    const low = i ? toe + i * rise : bed;
    const top = toe + (i + 1) * rise;
    const back = i === stepWidths.length - 1 ? -0.012 : run - tread;
    face(
      out,
      'cut',
      [at(start, top, back), at(end, top, back), at(end, top, run), at(start, top, run)],
      up,
      c.light,
    );
    face(
      out,
      'cut',
      [at(start, low, run), at(end, low, run), at(end, top, run), at(start, top, run)],
      normal,
      c.coping,
    );
    for (const [u, n] of [
      [start, side.map((value) => -value)],
      [end, side],
    ])
      face(
        out,
        'cut',
        [at(u, bed, back), at(u, bed, run), at(u, top, run), at(u, top, back)],
        n,
        c.coping,
      );
  }
}

function strip(out, wall, u, v, y, h, inside, outside, slot, color) {
  const { at, normal } = wall;
  const A = at(u, y[0], outside),
    B = at(v, y[1], outside);
  const C = at(v, h[1], outside),
    D = at(u, h[0], outside);
  const I = at(u, y[0], inside),
    J = at(v, y[1], inside);
  const K = at(v, h[1], inside),
    L = at(u, h[0], inside);
  face(out, slot, [A, B, C, D], normal, color);
  face(
    out,
    slot,
    [I, L, K, J],
    normal.map((v) => -v),
    color,
  );
  face(out, slot, [D, C, K, L], up, color);
}

function coping(out, wall, a, b, lod, tall) {
  const { length, at, normal } = wall;
  const top = [a, b];
  if (!lod) {
    const count = tall === 'drum' ? 1 : Math.floor(length / 5);
    for (let i = 0; i < count; i++) {
      const u = (length * (i + 0.5)) / count;
      const y = a + ((b - a) * u) / length - 0.04;
      const half = Math.min(0.8, length * 0.4);
      const v = u - half,
        w = u + half,
        h = y + s.parapet;
      face(
        out,
        'weathered',
        [at(v, y, 0.02), at(w, y, 0.02), at(w, h, 0.02), at(v, h, 0.02)],
        normal,
        c.worn,
      );
      face(
        out,
        'cut',
        [at(v, h, 0.02), at(w, h, 0.02), at(w, h, -0.36), at(v, h, -0.36)],
        up,
        c.worn,
      );
    }
    return;
  }
  strip(
    out,
    wall,
    0,
    length,
    top.map((y) => y - 0.15),
    top.map((y) => y + 0.1),
    -0.48,
    0.115,
    'cut',
    c.coping,
  );
  const parapet = tall ? 0.45 : 0.36;
  strip(
    out,
    wall,
    0,
    length,
    top,
    top.map((y) => y + parapet),
    -0.47,
    0.015,
    'weathered',
    c.worn,
  );
  if (length < 0.78) return;
  const spacing = lod === 1 ? 2.8 : 1.62;
  const count = Math.max(1, Math.round(length / spacing));
  const width = Math.min(1.03, (length / count) * 0.75);
  for (let i = 0; i < count; i++) {
    const u = (length * (i + 0.5)) / count;
    const y = a + ((b - a) * u) / length + parapet - 0.008;
    const v = u - width / 2,
      w = u + width / 2;
    const h = y + s.parapet - parapet - (tall ? 0 : 0.14);
    if (lod < 2) {
      strip(out, wall, v, w, [y, y], [h, h], -0.43, 0.025, 'weathered', c.worn);
      continue;
    }
    const spring = h - 0.24;
    const cap = [
      [v, y],
      [w, y],
      [w, spring],
      [u + width * 0.33, h - 0.04],
      [u, h],
      [u - width * 0.33, h - 0.04],
      [v, spring],
    ];
    planar(out, 'weathered', cap, [], ([t, y]) => at(t, y, 0.026), normal, c.worn);
    planar(
      out,
      'weathered',
      cap,
      [],
      ([t, y]) => at(t, y, -0.43),
      normal.map((v) => -v),
      c.worn,
    );
    for (let j = 1; j < cap.length; j++) {
      const [x, y] = cap[j - 1],
        [z, h] = cap[j];
      const points = [at(x, y, 0.026), at(z, h, 0.026), at(z, h, -0.43), at(x, y, -0.43)];
      face(out, 'cut', points, normalFor(...points), c.coping);
    }
  }
}

const cross2 = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const [westCourt, eastCourt] = [...holes].sort((a, b) => b[0][0] - a[0][0]);

// The masonry between the outer wall and the courts is cut into four parts, each with its own top.
const { wing, seaWall } = s;
const cutWest = (() => {
  const [a, b] = [eastCourt[6], eastCourt[7]];
  return mix(a, b, (outline[31][0] - a[0]) / (b[0] - a[0]));
})();
const cutEast = (() => {
  const [a, b] = [outline[32], outline[33]];
  return mix(a, b, (eastCourt[6][1] - a[1]) / (b[1] - a[1]));
})();
const [front0, front1, ridge0] = [eastCourt[17], eastCourt[0], eastCourt[16]];
const back0 = mix(
  westCourt[1],
  westCourt[2],
  (ridge0[1] - westCourt[1][1]) / (westCourt[2][1] - westCourt[1][1]),
);
const back1 = westCourt[2];
/** Distance of a point behind the shop front of the wing, in metres. */
const behindShops = (p) =>
  -cross2(front0, front1, p) / Math.hypot(front1[0] - front0[0], front1[1] - front0[1]);
const shopDepth = Math.abs(behindShops(ridge0));
const ridge1 = mix(front1, back1, shopDepth / Math.abs(behindShops(back1)));
const shopRoof = (p) =>
  wing.front + ((wing.back - wing.front) * Math.abs(behindShops(p))) / shopDepth;

const mainTop = [
  ...outline.slice(33),
  ...outline.slice(0, 32),
  cutWest,
  ...eastCourt.slice(7, 17),
  back0,
  westCourt[1],
  westCourt[0],
  ...westCourt.slice(2).reverse(),
  front1,
  ...eastCourt.slice(1, 7),
  cutEast,
];
const seaWallTop = [outline[31], outline[32], cutEast, eastCourt[6], cutWest];

const isTower = (i) => s.towerEdges.some(([a, b]) => (a > b ? i >= a || i < b : i >= a && i < b));
const isGateBlock = (i) => i >= s.gateBlock.edges[0] && i < s.gateBlock.edges[1];

/** A plain drop between two roof levels. */
function riser(out, a, b, low, high, sign) {
  const { normal } = plane(a, b, sign);
  const [la, lb] = Array.isArray(low) ? low : [low, low];
  face(out, 'masonry', [p3(a, la), p3(b, lb), p3(b, high), p3(a, high)], normal, c.wall);
}

function perimeter(out, lod) {
  for (let i = 0; i < outline.length; i++) {
    if (isTower(i) || i === s.entry.lastEdge) continue;
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    if (i === 31 || i === 32) {
      const end = i === 31 ? b : cutEast;
      const low = plane(a, end, 1);
      openings(out, low, seaWall, lod, []);
      if (lod)
        strip(
          out,
          low,
          0,
          low.length,
          [seaWall, seaWall],
          [seaWall + 0.75, seaWall + 0.75],
          -0.5,
          0.02,
          'weathered',
          c.worn,
        );
      if (i === 31) continue;
      const rest = plane(end, b, 1);
      openings(out, rest, s.wall, lod, []);
      coping(out, rest, s.wall, s.wall, lod, false);
      continue;
    }
    if (i === s.entry.firstEdge) {
      // The recess of the gate lies along two nearly collinear mapped wall pieces.
      const wall = plane(a, outline[s.entry.lastEdge + 1], 1);
      openings(out, wall, s.wall, lod, [], true);
      coping(out, wall, s.wall, s.wall, lod, true);
      continue;
    }
    const wall = plane(a, b, 1);
    openings(out, wall, s.wall, lod, isGateBlock(i) && wall.length > 2 ? s.gateBlock.windows : []);
    coping(out, wall, s.wall, s.wall, lod, isGateBlock(i));
  }
  planar(out, 'cut', mainTop, [], (p) => p3(p, s.wall - 0.025), up, c.walk);
  planar(out, 'cut', seaWallTop, [], (p) => p3(p, seaWall - 0.025), up, c.walk);
  riser(out, cutWest, outline[31], seaWall - 0.03, s.wall, -1);
  riser(out, eastCourt[6], cutEast, seaWall - 0.03, s.wall, 1);
}

/** Each round tower: the mapped wall outside, closed on the court side along the same circle. */
function towers(out, lod) {
  const top = s.wall + s.towerRise;
  const sides = [4, 6, 10, 14][lod];
  for (const [first, last] of s.towerEdges) {
    const ring = [];
    for (let i = first; i !== last; i = (i + 1) % outline.length) ring.push(outline[i]);
    ring.push(outline[last]);
    const [x, z, r] = circle(ring);
    const from = Math.atan2(outline[last][1] - z, outline[last][0] - x);
    const to = Math.atan2(outline[first][1] - z, outline[first][0] - x);
    const turn = Math.sign(area(ring));
    let sweep = (to - from) * turn;
    while (sweep <= 0) sweep += Math.PI * 2;
    const drum = [...ring];
    const mapped = drum.length;
    for (let i = 1; i < sides; i++) {
      const angle = from + (turn * sweep * i) / sides;
      drum.push([x + r * Math.cos(angle), z + r * Math.sin(angle)]);
    }
    for (let i = 0; i < drum.length; i++) {
      const wall = plane(drum[i], drum[(i + 1) % drum.length], turn > 0 ? 1 : -1);
      const rows = wall.length > 1.3 && i % 3 === 1 ? s.towerWindows : [];
      openings(out, wall, top, lod, rows, false, i < mapped - 1);
      if (lod || i % 3 === 0) coping(out, wall, top, top, lod, 'drum');
    }
    planar(out, 'cut', drum, [], (p) => p3(p, top - 0.02), up, c.walk);
  }
}

/** Least-squares circle through the mapped points of a tower. */
function circle(points) {
  const n = points.length;
  const mx = points.reduce((sum, p) => sum + p[0], 0) / n,
    mz = points.reduce((sum, p) => sum + p[1], 0) / n;
  let uu = 0,
    vv = 0,
    uv = 0,
    ru = 0,
    rv = 0;
  for (const [x, z] of points) {
    const u = x - mx,
      v = z - mz,
      q = u * u + v * v;
    uu += u * u;
    vv += v * v;
    uv += u * v;
    ru += u * q;
    rv += v * q;
  }
  const d = 2 * (uu * vv - uv * uv);
  const a = (ru * vv - rv * uv) / d,
    b = (rv * uu - ru * uv) / d;
  return [a + mx, b + mz, Math.sqrt(a * a + b * b + (uu + vv) / n)];
}

function courtWall(out, lod, a, b, sign, top, rows, inside = true) {
  const wall = plane(a, b, sign);
  openings(out, wall, top, lod, rows, false, false);
  if (lod && inside)
    strip(
      out,
      wall,
      0,
      wall.length,
      [top - 0.21, top - 0.21],
      [top + 0.07, top + 0.07],
      -0.22,
      0.025,
      'cut',
      c.coping,
    );
  return wall;
}

function courtyards(out, lod) {
  for (const ring of holes) {
    const sign = area(ring) > 0 ? -1 : 1;
    const east = ring === eastCourt;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      if (east && (i === 16 || i === 17)) continue; // the shops of the wing
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]) > 6;
      const rows = lod >= 2 && long && i % 2 === 0 ? s.courtWindows : [];
      if (!east && i === 1) {
        courtWall(out, lod, a, back0, sign, s.wall, []);
        courtWall(out, lod, back0, b, sign, wing.wall, []);
      } else if (east && i === 6) {
        courtWall(out, lod, a, cutWest, sign, seaWall, []);
        const wall = courtWall(out, lod, cutWest, b, sign, s.wall, []);
        coping(out, wall, s.wall, s.wall, lod, true);
      } else if (east && i === 14 && lod) {
        const wall = plane(a, b, sign),
          middle = wall.length / 2;
        const arch = [
          [middle - 0.95, 0.02],
          [middle - 0.95, 2.35],
          [middle - 0.55, 2.95],
          [middle, 3.2],
          [middle + 0.55, 2.95],
          [middle + 0.95, 2.35],
          [middle + 0.95, 0.02],
        ];
        const body = [
          [0, s.foundation],
          [wall.length, s.foundation],
          [wall.length, s.wall],
          [0, s.wall],
        ];
        planar(out, 'masonry', body, [arch], ([u, y]) => wall.at(u, y), wall.normal, c.shore);
        recess(out, wall, arch, 1.3, 'recess', c.hole, lod);
      } else {
        const wall = courtWall(out, lod, a, b, sign, s.wall, rows);
        if (east && i > 6 && i < 14) coping(out, wall, s.wall, s.wall, lod, true);
      }
    }
  }
}

/** The wing between the courts: a wall, a flat terrace and the long lean-to roof over the shops. */
function shops(out, lod) {
  const sign = area(eastCourt) > 0 ? -1 : 1;
  const terrace = wing.wall - 0.02;
  planar(out, 'cut', [ridge0, back0, back1, ridge1], [], (p) => p3(p, terrace), up, c.walk);
  riser(out, ridge0, back0, terrace, s.wall, sign);
  riser(out, back1, ridge1, terrace, s.wall, sign);
  riser(out, ridge1, front1, [shopRoof(ridge1), wing.front], s.wall, sign);
  riser(out, ridge0, ridge1, wing.back - 0.05, wing.wall + 0.25, sign);
  // The gable end towards the gate.
  const { normal } = plane(ridge0, front0, sign);
  face(
    out,
    'masonry',
    [
      p3(ridge0, s.foundation),
      p3(front0, s.foundation),
      p3(front0, wing.front),
      p3(ridge0, wing.back),
    ],
    normal,
    c.shore,
  );
  const shop = plane(front0, front1, sign);
  const bays = lod >= 2 ? 9 : 5;
  const doors = [];
  if (lod)
    for (let i = 0; i < bays; i++) {
      const u = (shop.length * (i + 0.5)) / bays,
        w = (shop.length / bays) * 0.4;
      doors.push([
        [u - w, 0.12],
        [u - w, 2.45],
        [u + w, 2.45],
        [u + w, 0.12],
      ]);
    }
  const body = [
    [0, s.foundation],
    [shop.length, s.foundation],
    [shop.length, wing.front],
    [0, wing.front],
  ];
  planar(out, 'timber', body, doors, ([u, y]) => shop.at(u, y), shop.normal, c.post);
  for (const door of doors) recess(out, shop, door, 0.95, 'recess', c.hole, lod);
  // Roof tiles, with a short overhang over the shop front.
  const over = 0.55,
    drop = (over * (wing.back - wing.front)) / shopDepth;
  const eaveY = wing.front - drop + 0.06;
  const [e0, e1] = [shop.at(-0.25, eaveY, over), shop.at(shop.length, eaveY, over)];
  const tiles = [e0, e1, p3(ridge1, wing.back + 0.06), p3(ridge0, wing.back + 0.06)];
  face(out, 'roof', tiles, up, c.tile);
  if (lod) {
    const [f0, f1] = [shop.at(-0.25, eaveY - 0.16, over), shop.at(shop.length, eaveY - 0.16, over)];
    face(out, 'timber', [f0, f1, e1, e0], shop.normal, c.post);
    face(
      out,
      'timber',
      [f0, f1, shop.at(shop.length, wing.front - 0.1), shop.at(-0.25, wing.front - 0.1)],
      [0, -1, 0],
      c.post,
    );
  }
  loft(out, lod, shop);
}

/** The small upper room with a gable roof that stands on the shop roof. */
function loft(out, lod, shop) {
  const { along, length, near, far, floor, eave, ridge } = wing.loft;
  const [u, v] = [along - length / 2, along + length / 2];
  const middle = (near + far) / 2;
  const flank = [(shop.b[0] - shop.a[0]) / shop.length, 0, (shop.b[1] - shop.a[1]) / shop.length];
  const back = shop.normal.map((value) => -value);
  const open = lod
    ? [
        [
          [u + 0.3, floor + 0.95],
          [u + 0.3, eave - 0.2],
          [v - 0.3, eave - 0.2],
          [v - 0.3, floor + 0.95],
        ],
      ]
    : [];
  const front = [
    [u, wing.front],
    [v, wing.front],
    [v, eave],
    [u, eave],
  ];
  planar(out, 'timber', front, open, ([a, y]) => shop.at(a, y, -near), shop.normal, c.loft);
  if (open.length) {
    planar(out, 'recess', open[0], [], ([a, y]) => shop.at(a, y, -near - 1.1), shop.normal, c.hole);
  }
  face(
    out,
    'timber',
    [
      shop.at(u, wing.back, -far),
      shop.at(v, wing.back, -far),
      shop.at(v, eave, -far),
      shop.at(u, eave, -far),
    ],
    back,
    c.loft,
  );
  for (const [a, sign] of [
    [u, -1],
    [v, 1],
  ]) {
    const normal = flank.map((value) => value * sign);
    face(
      out,
      'timber',
      [
        shop.at(a, wing.front, -near),
        shop.at(a, wing.front, -far),
        shop.at(a, eave, -far),
        shop.at(a, eave, -near),
      ],
      normal,
      c.loft,
    );
    face(
      out,
      'timber',
      [shop.at(a, eave, -near), shop.at(a, eave, -far), shop.at(a, ridge, -middle)],
      normal,
      c.loft,
    );
  }
  const o = 0.4,
    low = eave - (o * (ridge - eave)) / (middle - near);
  face(
    out,
    'roof',
    [
      shop.at(u - o, low, o - near),
      shop.at(v + o, low, o - near),
      shop.at(v + o, ridge + 0.05, -middle),
      shop.at(u - o, ridge + 0.05, -middle),
    ],
    up,
    c.tile,
  );
  face(
    out,
    'roof',
    [
      shop.at(u - o, low, -far - o),
      shop.at(v + o, low, -far - o),
      shop.at(v + o, ridge + 0.05, -middle),
      shop.at(u - o, ridge + 0.05, -middle),
    ],
    up,
    c.tile,
  );
}

/** The open-air theatre: benches on low steps around a round-fronted stage, inside a rubble wall. */
function theatre(out, lod) {
  const { center, radius, nearRadius, seats, floor, rim, wall, angles, aisles, stage } = s.theatre;
  const count = [2, 4, seats, seats][lod],
    sides = [5, 8, 20, 28][lod];
  const rowWidth = (radius - nearRadius) / count;
  const angleAt = (i) => angles[0] + ((angles[1] - angles[0]) * i) / sides;
  const at = (r, angle) => [
    center[0] + r * Math.cos(angle),
    center[1] + r * 0.93 * Math.sin(angle),
  ];
  const level = (row) => floor + ((rim - floor) * (row + 1)) / count;
  const inAisle = (angle) => aisles.some((a) => Math.abs(angle - a) < 0.062);
  const ringFace = (slot, r0, y0, r1, y1, a, b, normal, tint) =>
    face(
      out,
      slot,
      [p3(at(r0, a), y0), p3(at(r0, b), y0), p3(at(r1, b), y1), p3(at(r1, a), y1)],
      normal,
      tint,
    );
  for (let i = 0; i < sides; i++) {
    const [a, b] = [angleAt(i), angleAt(i + 1)];
    const [x, z] = at(1, (a + b) / 2);
    const inward = [center[0] - x, 0, center[1] - z],
      outwardNormal = inward.map((value) => -value);
    face(
      out,
      'cut',
      [p3(center, floor), p3(at(nearRadius, a), floor), p3(at(nearRadius, b), floor)],
      up,
      c.floor,
    );
    for (let row = 0; row < count; row++) {
      const r0 = nearRadius + row * rowWidth,
        r1 = r0 + rowWidth,
        y = level(row);
      ringFace('masonry', r0, row ? level(row - 1) : floor, r0, y, a, b, inward, c.worn);
      ringFace('cut', r0, y, r1, y, a, b, up, row % 2 ? c.floor : c.coping);
      if (lod < 2 || inAisle((a + b) / 2)) continue;
      const [s0, s1] = [r0 + rowWidth * 0.52, r0 + rowWidth * 0.8];
      const [y0, y1] = [y + (lod > 2 ? 0.3 : 0), y + 0.44];
      ringFace('cut', s0, y0, s0, y1, a, b, inward, c.seat);
      ringFace('cut', s0, y1, s1, y1, a, b, up, c.seat);
      ringFace('cut', s1, y0, s1, y1, a, b, outwardNormal, c.seat);
      if (lod < 3) continue;
      const m = (a + b) / 2,
        half = 0.24 / r0;
      ringFace('masonry', s0 + 0.05, y, s0 + 0.05, y0, m - half, m + half, inward, c.shade);
      ringFace('masonry', s1 - 0.05, y, s1 - 0.05, y0, m - half, m + half, outwardNormal, c.shade);
      for (const [edge, side] of [
        [m - half, -1],
        [m + half, 1],
      ])
        face(
          out,
          'masonry',
          [
            p3(at(s0 + 0.05, edge), y),
            p3(at(s1 - 0.05, edge), y),
            p3(at(s1 - 0.05, edge), y0),
            p3(at(s0 + 0.05, edge), y0),
          ],
          [-Math.sin(edge) * side, 0, Math.cos(edge) * side],
          c.shade,
        );
    }
    // The enclosing wall, open where the aisles come in from the court.
    const gap = lod >= 2 && inAisle((a + b) / 2);
    const top = gap ? rim : wall,
      outer = radius + 0.5;
    ringFace('masonry', outer, s.foundation, outer, top, a, b, outwardNormal, c.worn);
    ringFace('cut', radius, top, outer, top, a, b, up, c.coping);
    if (!gap) ringFace('masonry', radius, rim, radius, top, a, b, inward, c.worn);
    if (gap)
      for (let step = 1; step < 4; step++) {
        const y = (rim * (4 - step)) / 4,
          r = outer + step * 0.34;
        ringFace('cut', r - 0.34, y, r, y, a, b, up, c.light);
        ringFace('cut', r, -0.2, r, y, a, b, outwardNormal, c.coping);
      }
  }
  // Both ends of the fan.
  for (const [angle, side] of [
    [angles[0], -1],
    [angles[1], 1],
  ]) {
    const normal = [-Math.sin(angle) * side, 0, Math.cos(angle) * side];
    const outer = radius + 0.5;
    for (const [n, inset] of [
      [normal, 0],
      [normal.map((value) => -value), 0.35],
    ]) {
      const shift = (r, y) => {
        const [x, z] = at(r, angle);
        return [x - normal[0] * inset, y, z - normal[2] * inset];
      };
      face(
        out,
        'masonry',
        [
          shift(nearRadius, s.foundation),
          shift(outer, s.foundation),
          shift(outer, wall),
          shift(nearRadius, floor + 0.75),
        ],
        n,
        c.worn,
      );
    }
    const [i0, i1] = [at(nearRadius, angle), at(outer, angle)];
    const back = ([x, z]) => [x - normal[0] * 0.35, z - normal[2] * 0.35];
    face(
      out,
      'cut',
      [p3(i0, floor + 0.75), p3(i1, wall), p3(back(i1), wall), p3(back(i0), floor + 0.75)],
      up,
      c.coping,
    );
  }
  // The raised stage has a curved rubble front.
  const steps = [4, 7, 12, 18][lod];
  const round = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = -1.5 + (3 * i) / steps;
    return [
      stage.center[0] + stage.radius * Math.cos(angle),
      stage.center[1] + stage.radius * Math.sin(angle),
    ];
  });
  planar(out, 'cut', [stage.center, ...round], [], (p) => p3(p, stage.height), up, c.stage);
  for (let i = 0; i < round.length; i++) {
    const a = round[i],
      b = i + 1 < round.length ? round[i + 1] : stage.center;
    const p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const normal =
      i + 1 < round.length ? [p[0] - stage.center[0], 0, p[1] - stage.center[1]] : [-1, 0, 0];
    face(
      out,
      'masonry',
      [p3(a, s.foundation), p3(b, s.foundation), p3(b, stage.height), p3(a, stage.height)],
      normal,
      c.worn,
    );
  }
  const first = round[0];
  face(
    out,
    'masonry',
    [
      p3(stage.center, s.foundation),
      p3(first, s.foundation),
      p3(first, stage.height),
      p3(stage.center, stage.height),
    ],
    [-1, 0, 0],
    c.worn,
  );
}

function build(out, lod) {
  perimeter(out, lod);
  towers(out, lod);
  courtyards(out, lod);
  shops(out, lod);
  theatre(out, lod);
}

export const fortSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const fortDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const fortStreet = outward((out) => build(out, 2));
export const fortCloseup = outward((out) => build(out, 3));

const recipe = 'zanzibar-old-fort-model.mjs';
const camera = [103, 59, 143],
  lookAt = [0, 6.3, 2.4];
const authoredLevels = Object.fromEntries(
  [
    ['district', 'fortDistrict', 0.35],
    ['street', 'fortStreet', 0.16],
    ['closeup', 'fortCloseup', 0.044],
  ].map(([level, entry, errorMeters]) => [level, { export: entry, errorMeters, surfaces }]),
);

export const fortModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe,
  surfaces,
  build: fortCloseup,
  category: 'fort',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'Ngome Kongwe, the coral-stone fort on the waterfront of Stone Town: four round towers, rounded battlements, a two-storey gate block, two level courts, a row of shops and the open-air theatre.',
  camera,
  lookAt,
  buildingCutout: {
    outline,
    minimumCoverage: 0.92,
    basis: 'Mapped Old Fort exterior from OpenStreetMap relation 5310369, way 25103382.',
  },
  mediumFiContext: {
    scale: 0.82,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'stone_limestone_raw',
    'stone_limestone_weathered',
    'stone_limestone',
    'wood_plain',
    'metal_corrugated',
  ],
  qaCameras: [
    {
      name: 'waterfront-gate-block-and-sea-walls',
      position: [14, 2.2, 68],
      lookAt: [-11, 5, 36],
    },
    {
      name: 'theatre-shops-and-towers-from-the-east',
      position: [-73, 17, 8],
      lookAt: [10, 1.5, 0],
    },
    {
      name: 'level-west-court-with-round-towers',
      position: [33, 1.8, 20],
      lookAt: [10, 4.2, -20],
    },
    {
      name: 'theatre-steps-and-benches',
      position: [-18.5, 3.2, 14.5],
      lookAt: [-38, 0.6, -1],
    },
    {
      name: 'two-courts-and-towers-from-above',
      position: [-40, 62, -84],
      lookAt: [-2, 2, 0],
    },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `whole-zanzibar-old-fort-${reviewLod}`,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `content/worldgen/source/places/${plan.cell}/${plan.model}/models/${recipe}`,
    level: 'skyline',
    export: 'fortSkyline',
    errorMeters: 0.91,
    surfaces,
    authoredLevels,
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original geometry under the repository license and OpenStreetMap ODbL 1.0. Photographs were used as references only and are listed in reference-rights/open-review.md.',
};
