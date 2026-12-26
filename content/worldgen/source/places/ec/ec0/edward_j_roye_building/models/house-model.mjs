/** Edward J. Roye Building as the empty shell it is today, measured on three open photographs. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url))),
  H = P.building;
export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.98, metallic: 0 },
  foundation: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.99, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.98, metallic: 0 },
  trim: { slot: 'trim', graph: 'concrete_boardformed', roughness: 0.98, metallic: 0 },
};
const tint = Object.fromEntries(Object.entries(H.colors).map(([k, v]) => [k, rgb(v)]));
function face(o, k, p, n, color) {
  let normal = normalFor(...p);
  if (normal.reduce((s, v, i) => s + v * n[i], 0) < 0) {
    p = [...p].reverse();
    normal = normalFor(...p);
  }
  o.addConvexPolygon(k, 'palette:#ffffff', p, normal, (q) => [q[0], q[1]], color);
}
function cap(o, k, ring, y, up, color) {
  const b = new MeshBufferBuilder();
  if (
    !b.addCap(
      k,
      'palette:#ffffff',
      ring,
      [],
      () => y,
      [0, up, 0],
      (p) => p,
      color,
    )
  )
    throw Error('Invalid cap');
  const m = b.finalize();
  for (let i = 0; i < m.indices.length; i += 3)
    face(
      o,
      k,
      Array.from(m.indices.slice(i, i + 3)).map((j) =>
        Array.from(m.positions.slice(j * 3, j * 3 + 3)),
      ),
      [0, up, 0],
      color,
    );
}
/** The sides of a ring as planes: `at(u, out, y)` is a point u meters along the side, `out` meters in front of it. */
function sides(ring) {
  const turn = Math.sign(
    ring.reduce((s, p, i) => {
      const q = ring[(i + 1) % ring.length];
      return s + p[0] * q[1] - p[1] * q[0];
    }, 0),
  );
  return ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      U = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      N = [U[1] * turn, -U[0] * turn];
    return {
      L,
      U,
      N,
      at: (u, out, y) => [a[0] + U[0] * u + N[0] * out, y, a[1] + U[1] * u + N[1] * out],
    };
  });
}
/** One upright patch in front of a side. */
function patch(o, k, f, u0, u1, y0, y1, out, color) {
  face(
    o,
    k,
    [f.at(u0, out, y0), f.at(u1, out, y0), f.at(u1, out, y1), f.at(u0, out, y1)],
    [f.N[0], 0, f.N[1]],
    color,
  );
}
/** A block on a side, from `back` to `front` meters out of its plane. */
function block(o, k, f, u0, u1, y0, y1, back, front, color, open = '') {
  const p = (u, out, y) => f.at(u, out, y),
    N = [f.N[0], 0, f.N[1]],
    M = [-f.N[0], 0, -f.N[1]],
    U = [f.U[0], 0, f.U[1]],
    V = [-f.U[0], 0, -f.U[1]];
  face(o, k, [p(u0, front, y0), p(u1, front, y0), p(u1, front, y1), p(u0, front, y1)], N, color);
  if (!open.includes('b'))
    face(o, k, [p(u0, back, y0), p(u1, back, y0), p(u1, back, y1), p(u0, back, y1)], M, color);
  if (!open.includes('e')) {
    face(o, k, [p(u1, back, y0), p(u1, front, y0), p(u1, front, y1), p(u1, back, y1)], U, color);
    face(o, k, [p(u0, back, y0), p(u0, front, y0), p(u0, front, y1), p(u0, back, y1)], V, color);
  }
  if (!open.includes('t'))
    face(
      o,
      k,
      [p(u0, back, y1), p(u1, back, y1), p(u1, front, y1), p(u0, front, y1)],
      [0, 1, 0],
      color,
    );
  if (!open.includes('u'))
    face(
      o,
      k,
      [p(u0, back, y0), p(u1, back, y0), p(u1, front, y0), p(u0, front, y0)],
      [0, -1, 0],
      color,
    );
}
function prism(o, k, ring, y0, y1, color, { top = true, under = true, lid = 'roof' } = {}) {
  for (const f of sides(ring)) patch(o, k, f, 0, f.L, y0, y1, 0, color);
  if (top) cap(o, lid, ring, y1, 1, color);
  if (under) cap(o, 'foundation', ring, y0, -1, color);
}
const rect = ([x0, x1], [z0, z1], inset = 0) => [
  [x0 + inset, z1 - inset],
  [x1 - inset, z1 - inset],
  [x1 - inset, z0 + inset],
  [x0 + inset, z0 + inset],
];
/** Heights count from the street at the entrance, stations from the west corner of the street front. */
const G = H.streetLevel,
  Street = G,
  West = H.westWallX;

/** A ring moved inward by `w` meters on every side. */
function inward(ring, w) {
  const f = sides(ring);
  return f.map((g, i) => {
    const b = f[(i + f.length - 1) % f.length],
      p = b.at(0, -w, 0),
      q = g.at(0, -w, 0),
      k = ((q[0] - p[0]) * g.U[1] - (q[2] - p[2]) * g.U[0]) / (b.U[0] * g.U[1] - b.U[1] * g.U[0]);
    return [p[0] + b.U[0] * k, p[2] + b.U[1] * k];
  });
}
/** Rows of low iron roofs behind the parapet west of the projecting story, a flat roof elsewhere. */
function baseRoof(o, ring, top) {
  const { parapet, sunk, rise, along, pitch } = H.baseRoof,
    inner = inward(ring, parapet),
    floor = top - sunk,
    outside = sides(ring);
  outside.forEach((f, i) => {
    const a = inner[i],
      b = inner[(i + 1) % inner.length],
      p = f.at(0, 0, top),
      q = f.at(f.L, 0, top);
    face(o, 'roof', [p, q, [b[0], top, b[1]], [a[0], top, a[1]]], [0, 1, 0], tint.base);
    face(
      o,
      'wall',
      [
        [a[0], floor, a[1]],
        [b[0], floor, b[1]],
        [b[0], top, b[1]],
        [a[0], top, a[1]],
      ],
      [-f.N[0], 0, -f.N[1]],
      tint.base,
    );
  });
  cap(o, 'roof', inner, floor, 1, tint.iron);
  const x0 = Math.min(...inner.map((p) => p[0])) + 0.25,
    x1 = West + along,
    z0 = Math.min(...inner.map((p) => p[1])) + 0.25,
    z1 = Math.max(...inner.map((p) => p[1])) - 0.25,
    rows = Math.round((z1 - z0) / pitch),
    d = (z1 - z0) / rows;
  for (let i = 0; i < rows; i++) {
    const a = z0 + i * d + 0.2,
      b = z0 + (i + 1) * d - 0.2,
      m = (a + b) / 2,
      low = floor + 0.12,
      high = floor + rise;
    for (const [e, n] of [
      [a, -1],
      [b, 1],
    ]) {
      face(
        o,
        'roof',
        [
          [x0, low, e],
          [x1, low, e],
          [x1, high, m],
          [x0, high, m],
        ],
        [0, 1, 0],
        i % 3 === 1 && n > 0 ? tint.ironLight : tint.iron,
      );
      face(
        o,
        'wall',
        [
          [x0, floor, e],
          [x1, floor, e],
          [x1, low, e],
          [x0, low, e],
        ],
        [0, 0, n],
        tint.iron,
      );
    }
    for (const [x, n] of [
      [x0, -1],
      [x1, 1],
    ])
      face(
        o,
        'wall',
        [
          [x, floor, a],
          [x, floor, b],
          [x, low, b],
          [x, high, m],
          [x, low, a],
        ],
        [n, 0, 0],
        tint.base,
      );
  }
}

/** Walls of the two lower stories with slits, entrance, picture windows, canopy and the row of relief pillars. */
function base(o, lod) {
  const ring = P.nativeBuildingRing,
    top = G + H.wallTop;
  prism(o, 'wall', ring, H.basementBottom, top, tint.base, { top: lod === 0 });
  if (lod > 0) baseRoof(o, ring, top);
  const all = sides(ring),
    front = all.reduce((a, b) => (b.at(b.L / 2, 0, 0)[2] > a.at(a.L / 2, 0, 0)[2] ? b : a)),
    west = all.reduce((a, b) => (b.at(b.L / 2, 0, 0)[0] < a.at(a.L / 2, 0, 0)[0] ? b : a));
  // Stations count from the west corner; turn them into meters along the side.
  const flip = front.U[0] < 0,
    F = (s0, s1) => (flip ? [front.L - s1, front.L - s0] : [s0, s1]);
  if (lod > 1)
    for (const f of all) {
      for (const h of H.wallJoints)
        patch(o, 'foundation', f, 0, f.L, G + h - 0.05, G + h + 0.05, 0.035, tint.joint);
      if (lod > 2) {
        const n = Math.round(f.L / 1.5);
        for (let j = 1; j < n; j++) {
          const u = (j * f.L) / n;
          patch(o, 'foundation', f, u - 0.03, u + 0.03, Street, top - 0.1, 0.07, tint.joint);
        }
      }
    }
  for (const s of H.pillars) {
    const [u0, u1] = F(s - H.slitWidth / 2, s + H.slitWidth / 2);
    for (const [y0, y1] of H.slits)
      patch(o, 'trim', front, u0, u1, G + y0, G + y1, 0.11, tint.dark);
    const [a, b] = F(s - H.pillarWidth / 2, s + H.pillarWidth / 2),
      [back, face0] = H.pillarDepth,
      head = G + H.pillarTop;
    block(o, 'trim', front, a, b, H.basementBottom, head, back, face0, tint.pillar, 'u');
    if (lod > 0)
      for (const y of H.struts)
        block(o, 'trim', front, a + 0.3, b - 0.3, G + y, G + y + 0.45, 0, back, tint.base, 'be');
    if (lod > 1) {
      const n = 4,
        h = (head - Street - 0.8) / n;
      for (let i = 0; i < n; i++) {
        const y = Street + 0.5 + i * h;
        block(
          o,
          'trim',
          front,
          a + 0.22,
          b - 0.22,
          y + 0.12,
          y + h - 0.12,
          face0,
          face0 + 0.09,
          i % 2 ? tint.reliefLight : tint.reliefDark,
          'bu',
        );
        if (lod > 2)
          for (let j = 0; j < 3; j++) {
            const w = (b - a - 0.8) / 3,
              u = a + 0.4 + j * w;
            block(
              o,
              'trim',
              front,
              u + 0.08,
              u + w - 0.08,
              y + 0.3 + 0.25 * ((i + j) % 2),
              y + h - 0.45 - 0.2 * ((i + j + 1) % 2),
              face0 + 0.09,
              face0 + 0.17,
              tint.pillar,
              'bu',
            );
          }
      }
    }
  }
  const [d0, d1] = F(...H.entrance.door);
  patch(o, 'trim', front, d0, d1, Street, G + H.entrance.doorTop, 0.11, tint.dark);
  for (const w of H.entrance.pictureWindows) {
    const [a, b] = F(...w),
      [y0, y1] = H.entrance.pictureLevels;
    patch(o, 'trim', front, a, b, G + y0, G + y1, 0.11, tint.dark);
    if (lod > 1)
      for (let j = 1; j < 4; j++) {
        const u = a + ((b - a) * j) / 4,
          y = G + y0 + ((y1 - y0) * j) / 4;
        patch(o, 'wall', front, u - 0.05, u + 0.05, G + y0, G + y1, 0.15, tint.fascia);
        patch(o, 'wall', front, a, b, y - 0.05, y + 0.05, 0.19, tint.fascia);
      }
  }
  const [c0, c1] = F(...H.entrance.canopy);
  block(
    o,
    'wall',
    front,
    c0,
    c1,
    G + H.entrance.canopyLevels[0],
    G + H.entrance.canopyLevels[1],
    0,
    H.entrance.canopyDepth,
    tint.fascia,
    'b',
  );
  if (lod > 0) {
    const w = H.infillWall,
      [a, b] = F(...w.along);
    block(o, 'wall', front, a, b, H.basementBottom, G + w.top, ...w.out, tint.infill, 'u');
    sideDoor(o, west);
  }
  if (lod > 1)
    for (const d of H.westRibs) {
      const u = west.U[1] < 0 ? d : west.L - d;
      block(o, 'wall', west, u - 0.2, u + 0.2, Street, top - 1.6, 0, 0.18, tint.base, 'bu');
    }
}

/** The curved concrete hood over the side door in the west wall, with the wall of its landing. */
function sideDoor(o, west) {
  const { out, thickness, profile, landing } = H.westDoor,
    at = (d) => (west.U[1] < 0 ? d : west.L - d),
    p = (d, w, y) => west.at(at(d), w, G + y),
    N = [west.N[0], 0, west.N[1]];
  profile.slice(1).forEach(([d1, y1], i) => {
    const [d0, y0] = profile[i];
    face(
      o,
      'roof',
      [p(d0, 0, y0), p(d1, 0, y1), p(d1, out, y1), p(d0, out, y0)],
      [0, 1, 0],
      tint.fascia,
    );
    face(
      o,
      'trim',
      [
        p(d0, 0, y0 - thickness),
        p(d1, 0, y1 - thickness),
        p(d1, out, y1 - thickness),
        p(d0, out, y0 - thickness),
      ],
      [0, -1, 0],
      tint.shade,
    );
    face(
      o,
      'wall',
      [p(d0, out, y0 - thickness), p(d1, out, y1 - thickness), p(d1, out, y1), p(d0, out, y0)],
      N,
      tint.fascia,
    );
  });
  for (const [[d, y], n] of [
    [profile[0], 1],
    [profile[profile.length - 1], -1],
  ])
    face(
      o,
      'wall',
      [p(d, 0, y - thickness), p(d, out, y - thickness), p(d, out, y), p(d, 0, y)],
      [0, 0, n],
      tint.fascia,
    );
  const [a, b] = landing.along.map(at).sort((x, y) => x - y);
  block(o, 'wall', west, a, b, G + landing.y[0], G + landing.y[1], 0, landing.out, tint.base, 'b');
}

/** The low projecting story: raised on a dark recess, stone panels between empty openings. */
function belt(o, lod) {
  const b = H.belt,
    x = [West + b.along[0], West + b.along[1]],
    z = [H.frontZ - b.depth[1], H.frontZ - b.depth[0]],
    y = (h) => G + h,
    ring = rect(x, z);
  prism(o, 'trim', rect(x, z, 1), y(H.wallTop - H.baseRoof.sunk), y(b.bottom), tint.recess, {
    top: false,
    under: false,
  });
  if (lod < 2) prism(o, 'trim', ring, y(b.bottom), y(b.top), tint.fascia);
  else {
    prism(o, 'trim', ring, y(b.bottom), y(b.openings[0]), tint.fascia);
    prism(o, 'trim', rect(x, z, 0.6), y(b.openings[0]), y(b.openings[1]), tint.dark, {
      top: false,
      under: false,
    });
    prism(o, 'trim', ring, y(b.openings[1]), y(b.top), tint.fascia);
  }
  for (const f of sides(ring)) {
    const long = Math.abs(f.U[0]) > 0.5,
      // Every side reads the same from either end but the street front, whose openings differ.
      list = long ? b.front : b.side;
    const mirror = long && f.U[0] > 0 !== f.N[1] > 0;
    for (const [kind, s0, s1] of list) {
      const [u0, u1] = mirror ? [f.L - s1, f.L - s0] : [s0, s1];
      if (kind === 'stone')
        if (lod < 2) patch(o, 'wall', f, u0, u1, y(b.bottom), y(b.top), 0.06, tint.stone);
        else
          block(o, 'wall', f, u0, u1, y(b.bottom) + 0.04, y(b.top) - 0.04, -0.6, 0.06, tint.stone);
      else if (kind === 'post' && lod > 1)
        block(o, 'trim', f, u0, u1, y(b.openings[0]), y(b.openings[1]), -0.6, 0, tint.fascia, 'tu');
      else if (kind === 'open' && lod < 2)
        patch(o, 'trim', f, u0, u1, y(b.openings[0]), y(b.openings[1]), 0.06, tint.dark);
    }
  }
}

/** Five open floors: corner and bay piers, parapets, and a projecting blue bay in the middle of each side. */
function tower(o, lod) {
  const t = H.tower,
    x = [West + t.along[0], West + t.along[1]],
    z = [H.frontZ - t.depth[1], H.frontZ - t.depth[0]],
    y0 = G + H.belt.top,
    top = G + t.roof,
    ring = rect(x, z),
    c = t.corner,
    q = t.wall,
    sill = (i) => G + t.firstSill + i * t.floor,
    head = (i) => sill(i) + t.openingHeight;
  if (lod === 0) prism(o, 'wall', ring, y0, top, tint.tower, { under: false });
  else {
    cap(o, 'roof', ring, top, 1, tint.tower);
    cap(o, 'wall', rect(x, z, 0.1), head(4) + 0.4, -1, tint.shade);
    for (let i = 1; i < 5; i++)
      prism(o, 'wall', rect(x, z, 0.12), sill(i) - 1, sill(i) - 0.75, tint.shade, { lid: 'wall' });
    const mid = [(x[0] + x[1]) / 2, (z[0] + z[1]) / 2];
    prism(
      o,
      'wall',
      rect(
        [mid[0] - t.core[0] / 2, mid[0] + t.core[0] / 2],
        [mid[1] - t.core[1] / 2, mid[1] + t.core[1] / 2],
      ),
      y0,
      head(4) + 0.4,
      tint.shade,
      { top: false, under: false },
    );
  }
  for (const f of sides(ring)) {
    const long = Math.abs(f.U[0]) > 0.5,
      b = long ? t.frontBays : t.sideBays,
      mirror = long && f.U[0] > 0 !== f.N[1] > 0,
      m = f.L / 2,
      half = b.frame / 2,
      out = t.bayDepth,
      inner = out - 0.25,
      [bay0, bay1] = [m - half, m + half],
      windows = [
        [b.corner, bay0 - b.pier],
        [bay1 + b.pier, f.L - b.corner],
      ],
      panels = b.panels
        .map(([u0, u1]) => (mirror ? [bay1 - u1, bay1 - u0] : [bay0 + u0, bay0 + u1]))
        .sort((p, q) => p[0] - q[0]),
      edges = [bay0 + t.fin, ...panels.flat(), bay1 - t.fin],
      bayWindows = edges
        .flatMap((u, k) => (k % 2 ? [[edges[k - 1], u]] : []))
        .filter(([u0, u1]) => u1 - u0 > 0.1),
      beam = top - 0.4;
    if (lod === 0) {
      block(o, 'wall', f, bay0, bay1, y0, top - 0.05, 0, t.finDepth, tint.tower, 'beu');
      for (const [u, s] of [
        [bay0, -1],
        [bay1, 1],
      ])
        face(
          o,
          'wall',
          [
            f.at(u, 0, y0),
            f.at(u, t.finDepth, y0),
            f.at(u, t.finDepth, top - 0.05),
            f.at(u, 0, top - 0.05),
          ],
          [f.U[0] * s, 0, f.U[1] * s],
          tint.blue,
        );
      for (const [u0, u1] of panels)
        patch(o, 'wall', f, u0, u1, y0, beam, t.finDepth + 0.05, tint.blue);
      for (let i = 0; i < 5; i++) {
        for (const [u0, u1] of windows)
          patch(o, 'trim', f, u0, u1, sill(i), head(i), 0.05, tint.hollow);
        for (const [u0, u1] of bayWindows)
          patch(o, 'trim', f, u0, u1, sill(i), head(i), t.finDepth + 0.05, tint.hollow);
      }
      continue;
    }
    // The corner posts belong to the side that starts there.
    block(o, 'wall', f, 0, c, y0, top, -c, 0, tint.tower, 'tu');
    for (const [u0, u1] of [
      [c, windows[0][0]],
      [windows[0][1], bay0 + t.fin],
      [bay1 - t.fin, windows[1][0]],
      [windows[1][1], f.L - c],
    ])
      if (u1 - u0 > 0.01) block(o, 'wall', f, u0, u1, y0, top, -q, 0, tint.tower, 'tu');
    for (let i = 0; i <= 5; i++) {
      const low = i ? head(i - 1) : y0,
        ends = i === 5 ? 'te' : 'e';
      for (const [u0, u1] of windows)
        block(o, 'wall', f, u0, u1, low, i < 5 ? sill(i) : top, -q, 0, tint.tower, ends);
      for (const [u0, u1] of bayWindows)
        block(o, 'wall', f, u0, u1, low, i < 5 ? sill(i) : beam, inner, out, tint.tower, ends);
      if (i > 0 && i < 5)
        block(
          o,
          'wall',
          f,
          bay0 + t.fin,
          bay1 - t.fin,
          sill(i) - 1,
          sill(i) - 0.75,
          -0.12,
          inner,
          tint.shade,
          'be',
        );
    }
    // Closes the space between the ceiling of the top floor and the roof.
    patch(o, 'wall', f, bay0, bay1, head(4) + 0.35, top, -0.11, tint.shade);
    for (const [u0, u1] of panels)
      block(o, 'wall', f, u0, u1, y0, beam, inner, out, tint.blue, 'tu');
    for (const u of [bay0, bay1 - t.fin])
      block(o, 'wall', f, u, u + t.fin, y0, beam, 0, t.finDepth, tint.blue, 'btu');
    block(
      o,
      'wall',
      f,
      bay0 - 0.05,
      bay1 + 0.05,
      beam,
      top - 0.05,
      0,
      t.finDepth + 0.05,
      tint.tower,
      'b',
    );
    if (lod > 1) {
      for (const u of [bay0, bay1 - t.fin])
        patch(
          o,
          'trim',
          f,
          u + 0.02,
          u + t.fin - 0.02,
          y0 + 0.05,
          beam - 0.05,
          t.finDepth + 0.04,
          tint.fascia,
        );
      for (const [u0, u1] of bayWindows) {
        patch(o, 'trim', f, u0, u1, head(4) + 0.1, beam - 0.05, out + 0.05, tint.blue);
        if (lod > 2)
          for (let i = 1; i < 5; i++)
            for (let j = 1; j < 4; j++) {
              const u = u0 + ((u1 - u0) * j) / 4;
              block(
                o,
                'wall',
                f,
                u - 0.05,
                u + 0.05,
                head(i - 1) + 0.1,
                sill(i) + 0.12,
                out,
                out + 0.1,
                tint.stone,
                'bu',
              );
            }
      }
    }
  }
  for (const r of H.roofBoxes) {
    const box = rect(
      [West + r.along[0], West + r.along[1]],
      [H.frontZ - r.depth[1], H.frontZ - r.depth[0]],
    );
    prism(o, 'wall', box, top, G + r.top, tint.tower, { under: false });
    for (const w of r.windows ?? []) {
      const f = sides(box).reduce((a, b) => (b.N[1] > a.N[1] ? b : a)),
        [a, b] = [w[0] - r.along[0], w[1] - r.along[0]],
        [u0, u1] = f.U[0] > 0 ? [a, b] : [f.L - b, f.L - a];
      patch(o, 'trim', f, u0, u1, G + w[2], G + w[3], 0.05, tint.dark);
    }
  }
}
export function buildHouse(o, _frame, lod = 3) {
  base(o, lod);
  belt(o, lod);
  tower(o, lod);
}
export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/ec/ec0/edward_j_roye_building',
  camera = [-66, 34, 104],
  look = [20, 14, 14];
export const houseModel = {
  key: P.model,
  id: P.model,
  title: 'Edward J. Roye Building',
  wikidataId: 'Q1292649',
  cell: 'ec/ec0',
  category: 'civic-institutional',
  recipe: 'house-model.mjs',
  surfaces,
  build: buildHouse,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  progressLedger: 'qualla-002.PROGRESS.md',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  groundContactBasis: P.sectionBasis,
  brief: P.geometryBasis,
  camera,
  lookAt: look,
  portableGroundY: -2.4,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    far: 5000,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: ['concrete_plain', 'concrete_boardformed'],
  qaCameras: [
    { name: 'whole-building-from-the-southwest', position: camera, lookAt: look },
    {
      name: 'street-front-with-relief-pillars',
      position: [-22, 9, 72],
      lookAt: [18, 8, 34],
    },
    {
      name: 'tower-with-blue-bays-and-projecting-story',
      position: [74, 34, 76],
      lookAt: [30, 26, 15],
    },
    { name: 'rear-of-the-base-and-tower', position: [88, 46, -62], lookAt: [22, 14, 14] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `whole-roye-building-${reviewLod}`,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `${root}/models/house-model.mjs`,
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 0.5,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.2, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.08, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: P.limitations,
  sourceLicense:
    'Original model geometry under the repository license. The outline is from OpenStreetMap contributors, ODbL. Measures and colors were read from openly licensed photographs, which are cited in reference-rights/open-review.md and not copied; the sculpted reliefs are only suggested by plain raised fields.',
};
