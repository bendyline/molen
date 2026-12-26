/** Murambi Genocide Memorial: fourteen brick school ranges with verandas and the main memorial building. */
import { readFileSync } from 'node:fs';
import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.88 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.86 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.94 },
  paint: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  window: { slot: 'window', graph: 'window_grid', roughness: 0.6 },
};
const C = {
  brick: rgb('c98f63'),
  brickEnd: rgb('c1865c'),
  mainBrick: rgb('b98a68'),
  concrete: rgb('a9a698'),
  walk: rgb('b7b1a2'),
  sheet: rgb('9a9b94'),
  edge: rgb('8c4844'),
  board: rgb('9b7a55'),
  louvre: rgb('33302e'),
  door: rgb('6f3b37'),
  white: rgb('e3e1d6'),
  shade: rgb('c9c7bb'),
  glass: rgb('3f4a4e'),
  tile: rgb('48494d'),
  flat: rgb('6d6f70'),
  rubble: rgb('8d7462'),
  sign: rgb('24262b'),
};

/** Wall with a sloping head: from (u0,d0) to (u1,d1), foot y0, head heights y1a and y1b. */
function wall(out, slot, F, [u0, d0], [u1, d1], y0, y1a, y1b, color) {
  quad4(out, slot, F.P(u0, y0, d0), F.P(u1, y0, d1), F.P(u1, y1b, d1), F.P(u0, y1a, d0), color);
}

/** Box standing on a wall face: like fbox, without the side that touches the wall. */
function onWall(out, slot, F, u0, u1, y0, y1, d0, d1, color, { bottom = false, ends = true } = {}) {
  const q = (a, b, c, d) => quad4(out, slot, a, b, c, d, color);
  q(F.P(u0, y0, d1), F.P(u1, y0, d1), F.P(u1, y1, d1), F.P(u0, y1, d1));
  q(F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0));
  if (bottom) q(F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y0, d1), F.P(u0, y0, d1));
  if (!ends) return;
  q(F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0));
  q(F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1));
}

/** One school range: brick rooms, an open veranda on the lawn side, one low sheet roof over both. */
function range(out, r, detail) {
  const L = site.range.length,
    { depth, veranda, plinth, band, sideEave, endEave } = site.range,
    half = depth / 2,
    inner = half - veranda;
  const F = facade(
    [r.center[0] - (r.axis[0] * L) / 2, r.center[1] - (r.axis[1] * L) / 2],
    r.axis,
  );
  // The base stands a little proud of the surveyed ring, so it goes a little deeper too.
  const foot = r.foundation - 0.35;
  const g = r.grade,
    floor = g + plinth,
    ridge = g + r.eave + r.rise,
    under = (d) => ridge - (r.rise * Math.abs(d)) / half;
  // Concrete base with a narrow walk round the rooms.
  const walk = detail ? 0.3 : 0;
  if (detail) {
    fbox(out, 'brick', F, -0.12, L + 0.12, foot, floor - 0.28, -half - 0.12, half + 0.12, C.brickEnd);
    fbox(out, 'concrete', F, -walk, L + walk, floor - 0.28, floor, -half - walk, half + walk, C.concrete, { bottom: true });
  } else fbox(out, 'brick', F, 0, L, foot, floor, -half, half, C.brickEnd);
  // Rooms: back wall, veranda wall and two gable ends that follow the roof slope.
  wall(out, 'brick', F, [0, inner], [L, inner], floor, under(inner), under(inner), C.brick);
  wall(out, 'brick', F, [L, -half], [0, -half], floor, under(half), under(half), C.brick);
  for (const [u, s] of [
    [0, 1],
    [L, -1],
  ]) {
    const p = [
      F.P(u, floor, -half),
      F.P(u, floor, inner),
      F.P(u, under(inner), inner),
      F.P(u, ridge, 0),
      F.P(u, under(half), -half),
    ];
    fan(out, 'brick', s > 0 ? p : p.reverse(), C.brickEnd);
  }
  // Roof: two sheet slopes, boarded underside and red-brown edge boards.
  const side = detail ? sideEave : 0.2,
    end = detail ? endEave : 0.2,
    e = half + side,
    low = under(e),
    t = 0.09,
    b = 0.24,
    u0 = -end,
    u1 = L + end;
  quad4(out, 'roof', F.P(u0, low + t, e), F.P(u1, low + t, e), F.P(u1, ridge + t, 0), F.P(u0, ridge + t, 0), C.sheet);
  quad4(out, 'roof', F.P(u1, low + t, -e), F.P(u0, low + t, -e), F.P(u0, ridge + t, 0), F.P(u1, ridge + t, 0), C.sheet);
  if (detail) {
    quad4(out, 'paint', F.P(u1, low, e), F.P(u0, low, e), F.P(u0, ridge, 0), F.P(u1, ridge, 0), C.board);
    quad4(out, 'paint', F.P(u0, low, -e), F.P(u1, low, -e), F.P(u1, ridge, 0), F.P(u0, ridge, 0), C.board);
  }
  quad4(out, 'paint', F.P(u0, low + t - b, e), F.P(u1, low + t - b, e), F.P(u1, low + t, e), F.P(u0, low + t, e), C.edge);
  quad4(out, 'paint', F.P(u1, low + t - b, -e), F.P(u0, low + t - b, -e), F.P(u0, low + t, -e), F.P(u1, low + t, -e), C.edge);
  for (const [u, s] of [
    [u0, 1],
    [u1, -1],
  ])
    for (const k of [-1, 1]) {
      const p = [
        F.P(u, low + t - b, k * e),
        F.P(u, ridge + t - b, 0),
        F.P(u, ridge + t, 0),
        F.P(u, low + t, k * e),
      ];
      const q = k * s > 0 ? p.reverse() : p;
      quad4(out, 'paint', ...q, C.edge);
      if (detail > 1) quad4(out, 'paint', ...[...q].reverse(), C.edge);
    }
  if (detail > 1)
    for (const k of [-1, 1])
      quad4(
        out,
        'paint',
        F.P(k > 0 ? u1 : u0, low + t - b, k * (e - 0.01)),
        F.P(k > 0 ? u0 : u1, low + t - b, k * (e - 0.01)),
        F.P(k > 0 ? u0 : u1, low + 0.02, k * (e - 0.01)),
        F.P(k > 0 ? u1 : u0, low + 0.02, k * (e - 0.01)),
        C.edge,
      );
  if (!detail) return;
  // Veranda: corner and bay posts, a concrete beam at door height and a low brick wall.
  const bays = detail > 1 ? site.range.bays : site.range.bays / 2,
    bay = L / bays,
    y0 = g + band[0],
    y1 = g + band[1],
    post = half - 0.2,
    w = 0.12;
  fbox(out, 'concrete', F, 0, L, y0 + 0.02, y1 + 0.02, post - w, post + w, C.concrete, { bottom: true });
  wall(out, 'brick', F, [0, post - 0.05], [L, post - 0.05], y1 + 0.02, under(post), under(post), C.brick);
  for (const u of [0.13, L - 0.13]) {
    fbox(out, 'concrete', F, u - w, u + w, y0 + 0.02, y1 + 0.02, inner, post - w, C.concrete, { bottom: true });
    // Brick filling between the end beam and the roof slope.
    for (const s of [-1, 1]) {
      const v = u + s * 0.1,
        p = [
          F.P(v, y1 + 0.02, inner),
          F.P(v, y1 + 0.02, post),
          F.P(v, under(post), post),
          F.P(v, under(inner), inner),
        ];
      quad4(out, 'brick', ...(s < 0 ? p : p.reverse()), C.brickEnd);
    }
  }
  for (let i = 0; i <= bays; i++) {
    const u = Math.min(L - w, Math.max(w, i * bay));
    if (detail > 1) fbox(out, 'concrete', F, u - w, u + w, floor, y0 + 0.02, post - w, post + w, C.concrete);
    else onWall(out, 'concrete', F, u - w, u + w, floor, y0 + 0.02, post - w, post + w, C.concrete);
    if (i === bays || i % 3 === 1) continue; // every third bay is a way in
    if (detail < 2) onWall(out, 'brick', F, u + w, u + bay - w, floor, floor + 0.9, post - 0.1, post + 0.1, C.brick, { ends: false });
    else fbox(out, 'brick', F, u + w, u + bay - w, floor, floor + 0.86, post - 0.1, post + 0.1, C.brick);
    if (detail > 1)
      fbox(out, 'concrete', F, u + w, u + bay - w, floor + 0.86, floor + 0.94, post - 0.13, post + 0.13, C.concrete);
  }
  // Back wall: a row of tall louvred windows with red-brown frames below the concrete band.
  const back = facade(F.P(L, 0, -half).filter((_, i) => i !== 1), [-r.axis[0], -r.axis[1]]),
    n = detail > 1 ? site.range.windows : site.range.windows / 2,
    ww = detail > 1 ? 0.68 : 1.3;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * L) / n;
    louvred(out, back, u, ww, g + 0.96, y0, detail);
  }
  // Veranda wall: a door and two windows for each room.
  const front = facade(F.P(0, 0, inner).filter((_, i) => i !== 1), r.axis),
    rooms = 4;
  for (let i = 0; i < rooms; i++) {
    const at = (i * L) / rooms;
    onWall(out, 'paint', front, at + 0.7, at + 1.65, floor, y0, 0, 0.06, C.door, { ends: detail > 1 });
    for (const u of [3.6, 6.6]) louvred(out, front, at + u, detail > 1 ? 0.8 : 1, g + 0.96, y0, detail);
  }
  for (const [W, from, to] of [
    [back, 0, L],
    [front, 0, L],
  ])
    onWall(out, 'concrete', W, from, to, y0, y1, 0, 0.035, C.concrete, { bottom: true, ends: false });
  if (detail < 2) return;
  for (const [u, s] of [
    [0, -1],
    [L, 1],
  ])
    fbox(out, 'concrete', F, Math.min(u, u + s * 0.035), Math.max(u, u + s * 0.035), y0, y1, -half, inner, C.concrete);
  if (detail < 3) return;
  // Pierced vent blocks above the band and the timbers under the wide eaves.
  for (let i = 0; i < n; i += 2) {
    const u = ((i + 1) * L) / n;
    for (const s of [-0.24, 0.24])
      quad4(out, 'window', back.P(u + s - 0.18, y1 + 0.06, 0.03), back.P(u + s + 0.18, y1 + 0.06, 0.03), back.P(u + s + 0.18, y1 + 0.32, 0.03), back.P(u + s - 0.18, y1 + 0.32, 0.03), C.louvre);
  }
  for (let i = 0; i <= 24; i++) {
    const u = u0 + 0.06 + (i * (u1 - u0 - 0.12)) / 24;
    for (const k of [-1, 1]) {
      const a = k > 0 ? inner : -half,
        z = k * (e - 0.03);
      const lo = (d) => under(d) - 0.12;
      for (const s of [-1, 1]) {
        const p = [F.P(u + s * 0.035, lo(a), a), F.P(u + s * 0.035, lo(z), z), F.P(u + s * 0.035, under(z) - 0.01, z), F.P(u + s * 0.035, under(a) - 0.01, a)];
        quad4(out, 'paint', ...(s * k < 0 ? p : p.reverse()), C.edge);
      }
      const p = [F.P(u + 0.035, lo(a), a), F.P(u - 0.035, lo(a), a), F.P(u - 0.035, lo(z), z), F.P(u + 0.035, lo(z), z)];
      quad4(out, 'paint', ...(k > 0 ? p : p.reverse()), C.edge);
    }
  }
}

/** Dark louvred window under the concrete band, with a red-brown frame and a concrete sill. */
function louvred(out, W, u, half, y0, y1, detail) {
  quad4(out, 'window', W.P(u - half, y0, 0.03), W.P(u + half, y0, 0.03), W.P(u + half, y1, 0.03), W.P(u - half, y1, 0.03), C.louvre);
  if (detail < 2) return;
  onWall(out, 'concrete', W, u - half - 0.08, u + half + 0.08, y0 - 0.09, y0, 0, 0.12, C.concrete);
  if (detail < 3) {
    onWall(out, 'paint', W, u - 0.035, u + 0.035, y0, y1, 0.03, 0.075, C.edge);
    return;
  }
  for (const x of [u - half, u, u + half])
    onWall(out, 'paint', W, x - 0.035, x + 0.035, y0, y1, 0.03, 0.075, C.edge);
  for (const k of [0.33, 0.66]) {
    const y = y0 + (y1 - y0) * k;
    onWall(out, 'paint', W, u - half, u + half, y - 0.025, y + 0.025, 0.03, 0.065, C.edge, { bottom: true, ends: false });
  }
}

/** White-framed window group of the main building: `cols` panes wide and `rows` high. */
function glazed(out, W, u0, u1, y0, y1, cols, rows, detail, d = 0.03) {
  quad4(out, 'window', W.P(u0, y0, d), W.P(u1, y0, d), W.P(u1, y1, d), W.P(u0, y1, d), C.glass);
  if (detail < 2) return;
  const b = detail > 2 ? 0.035 : 0.05;
  for (let i = 0; i <= cols; i++) {
    if (detail < 3 && i % 2) continue;
    const u = u0 + ((u1 - u0) * i) / cols;
    onWall(out, 'paint', W, u - b, u + b, y0, y1, d, d + 0.05, C.white);
  }
  for (let i = 0; i <= rows; i++) {
    if (detail < 3 && i % rows) continue;
    const y = y0 + ((y1 - y0) * i) / rows;
    onWall(out, 'paint', W, u0 - b, u1 + b, y - b, y + b, d, d + 0.06, C.white, { bottom: true });
  }
}

/** Gallery rail along a facade line. */
function rail(out, W, u0, u1, y, d, detail) {
  if (detail < 2) return;
  const bars = detail > 2 ? [0.12, 0.95] : [0.5, 0.95];
  for (const h of bars) fbox(out, 'paint', W, u0, u1, y + h - 0.03, y + h + 0.03, d - 0.03, d + 0.03, C.shade, { bottom: true });
  const n = Math.max(1, Math.round((u1 - u0) / (detail > 2 ? 0.45 : 1.8)));
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    fbox(out, 'paint', W, u - 0.02, u + 0.02, y, y + 0.92, d - 0.02, d + 0.02, C.shade);
  }
}

/** Main memorial building: two galleried brick wings beside a glazed eight-sided pavilion. */
function mainBuilding(out, detail) {
  const M = site.mainBuilding,
    F = facade(M.center, M.along),
    f = M.floor,
    base = M.foundation,
    { wings, pavilion: V, slab, fascia, galleryDepth: G, back } = M;
  const court = f - M.terraceHeight;
  // Terrace behind a rubble wall, with the broad steps in front of the pavilion.
  const [ta, tb] = M.terrace.u,
    td = M.terrace.front;
  fbox(out, 'rubble', F, ta, tb, base, f - 0.16, back - 1.2, td, C.rubble);
  fbox(out, 'concrete', F, ta - 0.05, tb + 0.05, f - 0.16, f - 0.06, back - 1.25, td + 0.05, C.walk, { bottom: detail > 1 });
  const flights = [
    [0, M.steps.width / 2],
    [M.steps.side, 0.9],
  ];
  if (detail)
    for (const [u, half] of flights) {
      const n = detail > 1 ? M.steps.count : 3,
        rise = (M.steps.count * 0.17) / n;
      for (let i = 0; i < n; i++)
        fbox(out, 'concrete', F, u - half, u + half, base, f - 0.06 - rise * (i + 1), td + 0.05 + (i * M.steps.count * 0.32) / n, td + 0.05 + ((i + 1) * M.steps.count * 0.32) / n, C.walk);
    }
  for (const W of wings) {
    const [a, b] = W.u,
      bay = (b - a) / W.bays,
      open = W.openBay;
    // Lower storey, then the upper storey with its open passage bay.
    fbox(out, 'brick', F, a, b, f - 0.06, f + slab[0], back, -G, C.mainBrick);
    const parts =
      open === undefined
        ? [[a, b]]
        : [
            [a, a + open * bay],
            [a + (open + 1) * bay, b],
          ];
    for (const [p, q] of parts) fbox(out, 'brick', F, p, q, f + slab[1], f + fascia[0], back, -G, C.mainBrick);
    fbox(out, 'render', F, a, b, f + slab[0], f + slab[1], back - 0.04, 0, C.white, { bottom: true });
    // Flat roof behind a deep white fascia that runs past the gallery.
    fbox(out, 'render', F, a - (W.outer < 0 ? 0.45 : 0), b + (W.outer > 0 ? 0.45 : 0), f + fascia[0], f + fascia[1], back - 0.35, 0.4, C.white, { bottom: true });
    fbox(out, 'roof', F, a - (W.outer < 0 ? 0.5 : 0), b + (W.outer > 0 ? 0.5 : 0), f + fascia[1], f + fascia[1] + 0.07, back - 0.4, 0.45, C.flat, { bottom: true });
    if (!detail) continue;
    const front = facade(F.P(0, 0, -G).filter((_, i) => i !== 1), M.along);
    for (let i = 0; i <= W.bays; i++) {
      const u = Math.min(b - 0.13, Math.max(a + 0.13, a + i * bay));
      if ((W.outer < 0 && i === W.bays) || (W.outer > 0 && i === 0)) continue;
      fbox(out, 'render', F, u - 0.12, u + 0.12, f - 0.06, f + slab[0], -0.3, -0.06, C.white);
      fbox(out, 'render', F, u - 0.12, u + 0.12, f + slab[1], f + fascia[0], -0.3, -0.06, C.white);
    }
    for (let i = 0; i < W.bays; i++) {
      const u = a + i * bay,
        flip = i % 2 === 1,
        place = (x, w) => (flip ? [u + bay - x - w, u + bay - x] : [u + x, u + x + w]);
      for (const y of [f, f + slab[1]]) {
        if (y > f && i === open) continue;
        const [w0, w1] = place(1.32, bay - 1.72),
          [d0, d1] = place(0.3, 0.86),
          top = y + 2.28;
        glazed(out, front, w0, w1, y + 0.92, top, 4, 3, detail);
        onWall(out, 'paint', front, d0, d1, y - 0.03, top - 0.12, 0, 0.05, C.white);
        if (detail > 1)
          quad4(out, 'window', front.P(d0 + 0.14, y + 1, 0.08), front.P(d1 - 0.14, y + 1, 0.08), front.P(d1 - 0.14, y + 1.98, 0.08), front.P(d0 + 0.14, y + 1.98, 0.08), C.glass);
      }
    }
    if (detail > 1 && open !== undefined) {
      const rear = facade(F.P(0, 0, back).filter((_, i) => i !== 1), M.along);
      rail(out, rear, a + open * bay, a + (open + 1) * bay, f + slab[1], 0.05, detail);
    }
    rail(out, F, W.outer < 0 ? a : a + 1.1, W.outer < 0 ? b - 1.1 : b, f + slab[1], -0.05, detail);
    // Plain rear windows: that side is not in the open photographs.
    const rear = facade(F.P(b, 0, back).filter((_, i) => i !== 1), [-M.along[0], -M.along[1]]);
    for (let i = 0; i < W.bays; i++)
      for (const y of [f, f + slab[1]]) {
        if (y > f && W.bays - 1 - i === open) continue;
        const u = (i + 0.5) * bay;
        glazed(out, rear, u - 0.95, u + 0.95, y + 0.95, y + 2.25, 4, 3, Math.min(detail, 2));
      }
  }
  // Eight-sided pavilion with a balcony ring, glazed on every free side, under a tiled pyramid.
  const ring = (apothem) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = Math.PI / 8 + (i * Math.PI) / 4,
        R = apothem / Math.cos(Math.PI / 8);
      return [R * Math.cos(a), V.d + R * Math.sin(a)];
    });
  // Counterclockwise from above in this frame, so that every side faces out.
  const loop = (apothem) => {
    const p = ring(apothem).map(([u, d]) => F.P(u, 0, d));
    return p.map(([x, , z]) => [x, z]).reverse();
  };
  const prism = (slot, apothem, y0, y1, color, { top = true, bottom = false } = {}) => {
    const p = loop(apothem);
    for (let i = 0; i < 8; i++) {
      const A = p[i],
        B = p[(i + 1) % 8];
      quad4(out, slot, [A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], color);
    }
    if (top) fan(out, slot, p.map(([x, z]) => [x, y1, z]), color);
    if (bottom) fan(out, slot, p.map(([x, z]) => [x, y0, z]).reverse(), color);
  };
  prism('render', V.apothem, f - 0.06, f + V.eave, C.white, { top: false });
  prism('render', V.apothem + V.balcony, f + slab[0] - 0.1, f + slab[1] + 0.15, C.white, { bottom: detail > 0 });
  prism('paint', V.apothem + V.overhang, f + V.eave, f + V.eave + 0.16, C.white, { bottom: true });
  const eave = loop(V.apothem + V.overhang + 0.06),
    apex = F.P(0, f + V.apex, V.d);
  for (let i = 0; i < 8; i++) {
    const A = eave[i],
      B = eave[(i + 1) % 8];
    tri(out, 'tile', [A[0], f + V.eave + 0.16, A[1]], [B[0], f + V.eave + 0.16, B[1]], apex, C.tile);
  }
  if (!detail) return;
  const p = loop(V.apothem),
    q = loop(V.apothem + V.balcony);
  for (let i = 0; i < 8; i++) {
    const W = wallFace(p[i], p[(i + 1) % 8]),
      away = W.normal[0] * F.normal[0] + W.normal[1] * F.normal[1],
      n = W.length;
    if (away > -0.1 && away < 0.1) {
      // The two sides against the wings are glazed only above the flat roofs' line.
      continue;
    }
    glazed(out, W, 0.22, n - 0.22, f + slab[1] + 0.55, f + V.eave - 0.3, 4, 5, detail);
    if (away < 0) continue;
    if (away > 0.95) {
      onWall(out, 'paint', W, n / 2 - 1.15, n / 2 + 1.15, f, f + 2.5, 0.02, 0.06, C.white);
      quad4(out, 'window', W.P(n / 2 - 1.05, f, 0.09), W.P(n / 2 + 1.05, f, 0.09), W.P(n / 2 + 1.05, f + 2.4, 0.09), W.P(n / 2 - 1.05, f + 2.4, 0.09), C.louvre);
      glazed(out, W, 0.22, n / 2 - 1.25, f + 0.12, f + 2.5, 1, 4, detail);
      glazed(out, W, n / 2 + 1.25, n - 0.22, f + 0.12, f + 2.5, 1, 4, detail);
    } else glazed(out, W, 0.22, n - 0.22, f + 0.12, f + 2.5, 4, 4, detail);
    const B = wallFace(q[i], q[(i + 1) % 8]);
    if (away > 0.95)
      fbox(out, 'paint', B, B.length / 2 - 2.15, B.length / 2 + 2.15, f + slab[1] + 0.2, f + slab[1] + 0.88, 0.02, 0.09, C.sign, { bottom: true });
    else rail(out, B, 0.1, B.length - 0.1, f + slab[1] + 0.12, -0.08, detail);
    for (const u of [0.16, B.length - 0.16])
      fbox(out, 'render', B, u - 0.13, u + 0.13, f - 0.06, f + slab[0] - 0.1, -0.34, -0.08, C.white);
  }
}

function build(out, detail) {
  for (const r of site.ranges) range(out, r, detail);
  mainBuilding(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
