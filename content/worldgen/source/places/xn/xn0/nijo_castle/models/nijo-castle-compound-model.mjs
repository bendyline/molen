import { courtyardRoof } from '../../../../../../../../packages/worldgen/scripts/place-courtyard-roof.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.89 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  brass: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.71 },
  bark: { slot: 'roof', graph: 'wood_shou_sugi_ban', roughness: 0.9 },
};
const C = {
  wall: rgb('d3cebc'),
  wood: rgb('594942'),
  dark: rgb('4f433b'),
  tile: rgb('5f6468'),
  tileRidge: rgb('767879'),
  stone: rgb('a39884'),
  gold: rgb('bca26a'),
  bark: rgb('776051'),
  plank: rgb('776a5a'),
  shadow: rgb('746b5b'),
};
const point = ([x, , z]) => [x, z];
const lerp = (a, b, t) => a + (b - a) * t;
const ring = (F, w, d) =>
  [
    [-w, d],
    [w, d],
    [w, -d],
    [-w, -d],
  ].map(([u, v]) => point(F.P(u, 0, v)));
const faces = (ring) => outwardRing(ring).map((a, i, r) => wallFace(a, r[(i + 1) % r.length]));
const box = (out, slot, F, w, d, b, t, color) => fbox(out, slot, F, -w, w, b, t, -d, d, color);
const cladFaces = (out, rs) => ({
  addTriangle(slot, ref, ps, n, uv, color) {
    out.addTriangle(rs[slot], ref, ps, n, uv, color);
  },
  addQuad(slot, ref, ps, n, uv, color) {
    out.addQuad(rs[slot], ref, ps, n, uv, color);
  },
  addConvexPolygon(slot, ref, ps, n, uv, color) {
    out.addConvexPolygon(rs[slot], ref, ps, n, uv, color);
  },
});

function roof(out, F, w, d, base, top, level, hip = false) {
  if (hip && level) {
    const tx = cladFaces(out, { roof: 'roof', trim: 'timber' });
    courtyardRoof(
      tx,
      withFootprintCaps(tx),
      F.P,
      w,
      d,
      base,
      top - base,
      C.tile,
      Math.min(level, 2),
    );
    return;
  }
  if (!level) {
    const a = F.P(-w, base, d),
      b = F.P(w, base, d),
      c = F.P(w, base, -d),
      e = F.P(-w, base, -d);
    const x = F.P(-w, top, 0),
      z = F.P(w, top, 0);
    quad4(out, 'roof', a, b, z, x, C.tile);
    quad4(out, 'roof', c, e, x, z, C.tile);
    tri(out, 'timber', a, x, e, C.dark);
    tri(out, 'timber', c, z, b, C.dark);
    return;
  }
  const n = level === 3 ? 5 : level === 2 ? 3 : 2;
  const stations = level === 1 ? [0, 0.54, 1] : [0, 0.3, 0.59, 0.8, 1];
  const rows = stations.map((t) =>
    [-1, 1].map((side) =>
      Array.from({ length: n + 1 }, (_, k) => {
        const f = k / n;
        return F.P(
          w * (f * 2 - 1) * (1 - 0.041 * t),
          lerp(base, top, Math.pow(t, 1.61)) + (1 - t) * 0.58 * Math.pow(Math.abs(2 * f - 1), 3),
          side * d * (1 - 0.996 * t),
        );
      }),
    ),
  );
  for (let j = 1; j < rows.length; j++)
    for (let side = 0; side < 2; side++) {
      const a = rows[j - 1][side],
        b = rows[j][side];
      for (let i = 0; i < n; i++) {
        if (side === 1) {
          tri(out, 'roof', a[i], a[i + 1], b[i + 1], C.tile);
          tri(out, 'roof', a[i], b[i + 1], b[i], C.tile);
        } else {
          tri(out, 'roof', a[i + 1], a[i], b[i], C.tile);
          tri(out, 'roof', a[i + 1], b[i], b[i + 1], C.tile);
        }
      }
    }
  for (const [i, sign] of [
    [0, -1],
    [n, 1],
  ]) {
    const face = facade(
      point(F.P(sign * w * 0.969, 0, 0)),
      F.normal.map((x) => sign * x),
    );
    for (let j = 1; j < rows.length; j++) {
      for (const side of [0, 1]) {
        const a = rows[j - 1][side][i],
          b = rows[j][side][i],
          mid = face.P(0, base - 0.084);
        if ((side === 0) === (i === 0)) tri(out, 'timber', a, mid, b, C.wood);
        else tri(out, 'timber', b, mid, a, C.wood);
      }
    }
  }
  box(out, 'roof', F, w * 0.975, 0.13, top - 0.051, top + 0.12, C.tileRidge);
  if (level === 3) {
    for (const W of faces(ring(F, w * 0.984, d * 0.987))) {
      const count = Math.max(1, Math.round(W.length / 0.79));
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count,
          u = t * W.length,
          h = base + 0.43 * Math.pow(Math.abs(2 * t - 1), 3);
        fbox(out, 'timber', W, u - 0.071, u + 0.071, h - 0.322, h - 0.11, -0.65, 0.047, C.wood, {
          bottom: true,
        });
      }
    }
  }
}

function panels(out, plan, base, top, d, shutter) {
  if (!d) return;
  for (const W of faces(plan)) {
    if (W.length < 1.16) continue;
    const n = Math.max(1, Math.round(W.length / (d === 1 ? 5.3 : 3.35))),
      w = W.length / n;
    if (d >= 2) {
      fbox(
        out,
        'timber',
        W,
        0.008,
        W.length - 0.008,
        base + 0.16,
        base + 0.54,
        -0.04,
        0.101,
        C.wood,
      );
      fbox(out, 'timber', W, 0.008, W.length - 0.008, top - 0.68, top - 0.39, -0.04, 0.151, C.wood);
    }
    for (let j = 0; j < n; j++) {
      const u = j * w,
        k = shutter ? 0.086 : 0.126;
      if (d === 1)
        quad4(
          out,
          'timber',
          W.P(u - k, base, 0.041),
          W.P(u + k, base, 0.041),
          W.P(u + k, top, 0.041),
          W.P(u - k, top, 0.041),
          C.wood,
        );
      else fbox(out, 'timber', W, u - k, u + k, base, top, -0.04, 0.131, C.wood);
      if (shutter && j % 2 === 0) {
        opening(
          out,
          W,
          u + w * 0.51,
          base + 0.61,
          Math.min(1.6, w * 0.69),
          Math.min(top - base - 1.2, 2.6),
          {
            glassSlot: 'timber',
            frameSlot: 'timber',
            glass: C.dark,
            frame: C.wood,
            frameWidth: d === 3 ? 0.077 : 0,
            frameDepth: 0.113,
            d: 0.059,
            mullions: d === 3 ? 3 : 0,
            sill: false,
          },
        );
      }
    }
  }
}

function hall(out, p, F, d) {
  const g = p.grade,
    raised = p.type === 'hall' || p.type === 'porch' ? 1.13 : 0.48;
  const warehouse = p.type === 'kura',
    top = g + p.height,
    wallTop = g + Math.min(p.height * 0.61, 6.55);
  const sw = p.w * (warehouse ? 0.89 : 0.82),
    sd = p.d * (warehouse ? 0.862 : 0.798),
    body = ring(F, sw, sd);
  if (d >= 2) extrude(out, 'stone', p.ring, p.foundation, g + raised, C.stone);
  else if (d) box(out, 'stone', F, sw * 1.02, sd * 1.02, p.foundation, g + raised, C.stone);
  box(out, 'wall', F, sw, sd, d ? g + raised - 0.026 : p.foundation, wallTop + 0.053, C.wall);
  panels(out, body, g + raised, wallTop, d, warehouse || p.type === 'kitchen');
  if (d >= 2 && (p.type === 'hall' || p.type === 'porch')) {
    const gallery = ring(F, p.w * 0.922, p.d * 0.881);
    const clear = wallTop - 0.27;
    for (const W of faces(gallery)) {
      const n = Math.max(2, Math.round(W.length / 4.9));
      fbox(
        out,
        'timber',
        W,
        0,
        W.length,
        g + raised - 0.18,
        g + raised + 0.028,
        -0.61,
        0.044,
        C.wood,
      );
      if (d === 3)
        for (let i = 0; i < n; i++) {
          const u = ((i + 0.5) * W.length) / n;
          fbox(out, 'timber', W, u - 0.107, u + 0.107, g + raised, clear, -0.092, 0.113, C.wood);
        }
    }
  }
  roof(out, F, p.w, p.d, wallTop, top - 0.12, d, p.type === 'tea' || p.type === 'kitchen');
}

function crenel(out, p, F, d) {
  const g = p.grade,
    mid = g + 5.61,
    body = ring(F, p.w * 0.81, p.d * 0.84);
  box(out, 'stone', F, p.w * 0.91, p.d * 0.895, p.foundation, g + 2.12, C.stone);
  box(out, 'wall', F, p.w * 0.81, p.d * 0.84, g + 2.07, mid, C.wall);
  roof(out, F, p.w, p.d, mid, g + 8.06, d, true);
  const W = facade(p.center, F.normal),
    a = p.w * 0.56,
    b = p.d * 0.51;
  box(out, 'wall', F, a, b, g + 6.55, g + 9.71, C.wall);
  roof(out, F, a * 1.29, b * 1.37, g + 9.61, g + p.height - 0.12, d);
  if (d) panels(out, body, g + 2.12, mid, d, true);
  if (d >= 2) panels(out, ring(W, b, a), g + 7.38, g + 9.62, d, true);
}

function gate(out, p, F, d) {
  const g = p.grade,
    fortified = p.type === 'fortified gate',
    ornate = p.type === 'ornate gate';
  const spring = g + (fortified ? p.height * 0.396 : ornate ? 4.14 : 3.24);
  const wide = p.w * (fortified ? 0.618 : ornate ? 0.635 : 0.678),
    depth = p.d * (fortified ? 0.82 : 0.64);
  const t = ornate ? spring + 0.25 : g + p.height * (fortified ? 0.714 : 0.672);
  if (d) box(out, 'stone', F, p.w * 0.94, depth, p.foundation, g + 0.032, C.stone);
  for (const sign of [-1, 1]) {
    const [a, b] = [sign * wide, sign * p.w * 0.94].sort((a, b) => a - b);
    fbox(
      out,
      fortified ? 'stone' : 'timber',
      F,
      a,
      b,
      p.foundation,
      spring,
      -depth,
      depth,
      fortified ? C.stone : C.wood,
    );
    if (d >= 2)
      for (const z of [-depth, depth]) {
        const u = sign * (wide + 0.097);
        fbox(
          out,
          'timber',
          F,
          u - 0.14,
          u + 0.14,
          g + 0.041,
          spring - 0.024,
          z - 0.126,
          z + 0.126,
          C.dark,
          { bottom: true },
        );
      }
  }
  box(
    out,
    fortified ? 'wall' : 'timber',
    F,
    p.w * 0.922,
    depth,
    spring - 0.015,
    t,
    fortified ? C.wall : C.wood,
  );
  if (ornate) {
    karaHafu(out, p, F, spring, t, d);
    return;
  }
  if (d && fortified)
    for (const W of faces(ring(F, p.w * 0.92, depth)).filter((q) => q.length > p.w * 1.32)) {
      fbox(
        out,
        'timber',
        W,
        W.length * 0.154,
        W.length * 0.846,
        spring + 0.72,
        t - 0.51,
        -0.02,
        0.167,
        C.dark,
      );
      if (d >= 2)
        for (let j = 0; j < 16; j++) {
          const u = W.length * (0.17 + (0.66 * j) / 15);
          fbox(
            out,
            'timber',
            W,
            u - 0.042,
            u + 0.042,
            spring + 0.68,
            t - 0.49,
            0.15,
            0.201,
            C.wood,
          );
        }
      const edge = wallFace(
        point(W.P(W.length * 0.145, 0, 0.096)),
        point(W.P(W.length * 0.859, 0, 0.096)),
      );
      fbox(out, 'roof', edge, 0, edge.length, spring + 0.34, spring + 0.61, -0.11, 0.83, C.tile);
    }
  roof(out, F, p.w, p.d, t, g + p.height - 0.12, d, fortified);
}

function karaHafu(out, p, F, spring, base, d) {
  const n = [2, 10, 18, 28][d],
    w = p.w,
    v = p.d;
  const apex = p.grade + p.height;
  const face = (u, z) =>
    F.P(
      u,
      base +
        0.53 +
        (apex - base - 0.43) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u / w), 1.83)), 1.57),
      z,
    );
  for (let i = 0; i < n; i++) {
    const a = w * (-1 + (2 * i) / n),
      b = w * (-1 + (2 * (i + 1)) / n);
    const A = face(a, v * 0.92),
      B = face(b, v * 0.92),
      C0 = face(b, -v * 0.94),
      D = face(a, -v * 0.94);
    quad4(out, 'bark', A, B, C0, D, C.bark);
    quad4(
      out,
      'timber',
      F.P(a, base - 0.042, v * 0.93),
      F.P(b, base - 0.042, v * 0.93),
      B,
      A,
      C.dark,
    );
    quad4(
      out,
      'timber',
      F.P(b, base - 0.042, -v * 0.95),
      F.P(a, base - 0.042, -v * 0.95),
      D,
      C0,
      C.dark,
    );
    if (d)
      quad4(
        out,
        'roof',
        A,
        F.P(a, A[1] - 0.15, v * 0.96),
        F.P(b, B[1] - 0.15, v * 0.96),
        B,
        C.tileRidge,
      );
    if (d >= 2) {
      const x = (a + b) * 0.5,
        z = v * 0.949,
        y = lerp(base + 0.13, Math.min(A[1], B[1]), 0.48);
      const r = Math.min(0.195, (b - a) * 0.35);
      quad4(
        out,
        'brass',
        F.P(x - r, y, z),
        F.P(x, y - r * 0.65, z),
        F.P(x + r, y, z),
        F.P(x, y + r * 0.65, z),
        C.gold,
      );
    }
  }
  if (d >= 2)
    for (const sign of [-1, 1])
      fbox(
        out,
        'brass',
        F,
        sign * p.w * 0.69 - 0.18,
        sign * p.w * 0.69 + 0.18,
        spring - 1.3,
        spring - 0.29,
        v * 0.62,
        v * 0.7,
        C.gold,
      );
}

function bridge(out, p, d) {
  const W = facade(p.center, p.axis),
    [low, high] = p.limits,
    [a, b] = p.grades;
  const h = ([x, z]) =>
    a +
    (b - a) *
      Math.max(
        0,
        Math.min(
          1,
          ((x - p.center[0]) * p.axis[0] + (z - p.center[1]) * p.axis[1] - low) / (high - low),
        ),
      );
  const r = outwardRing(p.ring),
    material = p.style === 'timber' ? 'timber' : 'stone';
  for (let i = 0; i < r.length; i++) {
    const [x, z] = r[i],
      [u, v] = r[(i + 1) % r.length],
      A = h(r[i]),
      B = h(r[(i + 1) % r.length]);
    quad4(out, material, [x, A - 0.33, z], [u, B - 0.33, v], [u, B, v], [x, A, z], C.plank);
  }
  if (
    !out.addCap(
      material,
      'palette:#ffffff',
      r,
      [],
      h,
      [0, 1, 0],
      (p) => p,
      p.style === 'timber' ? C.plank : C.stone,
    )
  )
    throw Error('Nijō bridge cap could not be triangulated');
  if (!d) return;
  const half =
    Math.max(
      ...r.map(([x, z]) =>
        Math.abs((x - p.center[0]) * W.normal[0] + (z - p.center[1]) * W.normal[1]),
      ),
    ) * 0.82;
  for (const side of [-1, 1]) {
    const z = side * half;
    quad4(
      out,
      material,
      W.P(low, a + 0.82, z),
      W.P(high, b + 0.82, z),
      W.P(high, b + 1.04, z),
      W.P(low, a + 1.04, z),
      C.plank,
    );
    quad4(
      out,
      material,
      W.P(high, b + 0.82, z - 0.08),
      W.P(low, a + 0.82, z - 0.08),
      W.P(low, a + 1.04, z - 0.08),
      W.P(high, b + 1.04, z - 0.08),
      C.plank,
    );
    const n = d === 3 ? 8 : 4;
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        u = lerp(low, high, t),
        g = lerp(a, b, t);
      fbox(
        out,
        material,
        W,
        u - 0.067,
        u + 0.067,
        g - 0.045,
        g + 1.08,
        z - 0.068,
        z + 0.068,
        C.plank,
      );
    }
  }
}

function stoneWall(out, segment, h, d) {
  const [a, b] = segment.endpoints,
    [nx, nz] = segment.inward;
  const p = ([x, z, low, high], t) => {
    const along = h * 0.245 * Math.pow(t, 0.65);
    return [x + nx * along, lerp(low, high, t), z + nz * along];
  };
  const [x, z] = a,
    [X, Z] = b;
  const forward = (X - x) * nz - (Z - z) * nx < 0,
    points = forward ? [a, b] : [b, a];
  const zones = d >= 2 ? [0, 0.29, 0.56, 1] : [0, 1];
  for (let i = 1; i < zones.length; i++) {
    const t = zones[i - 1],
      r = zones[i];
    quad4(
      out,
      'stone',
      p(points[0], t),
      p(points[1], t),
      p(points[1], r),
      p(points[0], r),
      C.stone,
    );
  }
  const [A, B] = points.map((q) => p(q, 1)),
    u = h * 0.27;
  quad4(
    out,
    'stone',
    A,
    B,
    [B[0] + nx * u, B[1] - 0.04, B[2] + nz * u],
    [A[0] + nx * u, A[1] - 0.04, A[2] + nz * u],
    C.stone,
  );
}

function keep(out, d) {
  const p = site.keep,
    a = outwardRing(p.foot),
    b = outwardRing(p.top);
  // A battered foundation holds the open terrace where the donjon stood.
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const P = (k, t) => [
      lerp(a[k][0], b[k][0], t),
      lerp(p.baseGrade, p.topGrade, t),
      lerp(a[k][1], b[k][1], t),
    ];
    const levels = d >= 2 ? [0, 0.28, 0.61, 1] : [0, 1];
    for (let k = 1; k < levels.length; k++) {
      const t = levels[k - 1],
        u = levels[k];
      quad4(out, 'stone', P(i, t), P(j, t), P(j, u), P(i, u), C.stone);
    }
  }
  if (
    !out.addCap(
      'stone',
      'palette:#ffffff',
      b,
      [],
      () => p.topGrade,
      [0, 1, 0],
      (p) => p,
      C.stone,
    )
  )
    throw Error('Donjon terrace cap could not be triangulated');
}

function build(mesh, d) {
  const out = withFootprintCaps(mesh);
  for (const p of site.buildings) {
    const F = facade(p.center, p.axis);
    if (p.type.endsWith('gate')) gate(out, p, F, d);
    else if (p.type === 'watchtower') crenel(out, p, F, d);
    else hall(out, p, F, d);
  }
  for (const b of site.bridges) bridge(out, b, d);
  for (const wall of site.walls)
    for (const segment of wall.segments) stoneWall(out, segment, wall.height, d);
  keep(out, d);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -7, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -7, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -7, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -7 });
export const buildMaster = buildCloseup;
