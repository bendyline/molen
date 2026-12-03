import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  roundArch,
  tower,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  rock: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.95 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  copper: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
  skylight: { slot: 'window', localRef: 'palette:#859696', roughness: 0.68 },
  opening: { slot: 'window', localRef: 'palette:#302e27', roughness: 0.98 },
};
const sand = rgb('b3a48a');
const tuff = rgb('938e7e');
const rock = rgb('827e70');
const course = rgb('bfb29c');
const blueSlate = rgb('6e756f');
const dark = rgb('393831');
const iron = rgb('5c6a65');
const copper = rgb('759587');
const glazing = rgb('a0b0af');
const shift = ([x, z], [dx, dz], v) => [x + dx * v, z + dz * v];
const dot = ([x, z], [a, b], [u, v]) => (x - a) * u + (z - b) * v;
const at = ([x, z], y) => [Math.fround(x), Math.fround(y), Math.fround(z)];
const resize = (ring, [x, z], k) => ring.map(([a, b]) => [x + (a - x) * k, z + (b - z) * k]);
const faces = (ring) => ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
const cap = (out, slot, ring, y, tint, holes = []) =>
  out.addCap(
    slot,
    'metric:uv',
    ring,
    holes,
    typeof y === 'number' ? () => y : y,
    [0, 1, 0],
    (p) => p,
    tint,
  );

function simplify(ring, tolerance) {
  const r = ring.slice();
  for (let i = r.length - 1; i >= 0 && r.length > 8; i--) {
    const p = r[i],
      a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length];
    const edge = wallFace(a, b);
    const u = dot(p, a, edge.along);
    if (u >= 0 && u <= edge.length && Math.abs(dot(p, a, edge.normal)) < tolerance) r.splice(i, 1);
  }
  return r;
}

function facadeBays(out, ring, y, stories, detail, style) {
  if (!detail) return;
  for (const f of faces(ring)) {
    if (f.length < 2.5) continue;
    const n = Math.max(
      1,
      Math.round(f.length / (detail === 1 ? 6.9 : style === 'palace' ? 3.85 : 4.8)),
    );
    const w = Math.min(1.43, (f.length / n) * 0.45);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < stories; j++) {
        opening(out, f, (f.length * (i + 0.5)) / n, y + 1.12 + j * 3.63, w, j === 0 ? 2.02 : 2.39, {
          head: style === 'palace' ? 'flat' : 'round',
          glassSlot: 'opening',
          glass: dark,
          frameSlot: 'ashlar',
          frame: course,
          frameWidth: detail > 2 ? 0.16 : 0,
          frameDepth: 0.11,
          sill: detail > 2,
        });
      }
    }
  }
}

function cornice(out, ring, low, top, depth, tint) {
  for (const f of faces(outwardRing(ring))) {
    if (f.length > 0.14) fbox(out, 'ashlar', f, 0, f.length, low, top, -0.045, depth, tint);
  }
}

function tube(out, slot, a, b, radius, ends, sides, tint) {
  const along = b.map((v, i) => v - a[i]);
  const l = Math.hypot(...along);
  const [x, y, z] = along.map((v) => v / l);
  const h = Math.hypot(x, z);
  const u = h > 0.0001 ? [-z / h, 0, x / h] : [1, 0, 0];
  const v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]];
  const angle = (r, i) =>
    u.map(
      (p, j) =>
        r * (p * Math.cos((i * 2 * Math.PI) / sides) + v[j] * Math.sin((i * 2 * Math.PI) / sides)),
    );
  const point = (o, r, i) => angle(r, i).map((t, j) => o[j] + t);
  for (let i = 0; i < sides; i++) {
    quad4(
      out,
      slot,
      point(a, radius, i),
      point(a, radius, i + 1),
      point(b, ends, i + 1),
      point(b, ends, i),
      tint,
    );
  }
}

function statue(out, s, base, detail) {
  const n = detail > 1 ? 12 : 6;
  const facing = s.runs[0].axis;
  const F = facade(s.statue, [-facing[1], facing[0]]);
  const p = (u, h, d = 0) => F.P(u, base + h, d);
  const limbs = [
    [p(-0.95, 0.06), p(-0.84, 2.03, 0.18), p(-0.73, 4.42, -0.04), 0.46, 0.52, 0.71],
    [p(0.68, 0.28, 0.73), p(1.06, 2.09, 0.27), p(0.67, 4.48), 0.43, 0.5, 0.71],
    [p(-1.02, 6.35), p(-1.7, 5, -0.41), p(-2.37, 4.76, -0.31), 0.52, 0.46, 0.33],
    [p(1.03, 6.12), p(1.42, 4.86, 0.19), p(0.51, 4.75, 0.91), 0.47, 0.38, 0.31],
  ];
  for (const [a, b, c, r, t, u] of limbs) {
    tube(out, 'copper', a, b, r, t, n, copper);
    tube(out, 'copper', b, c, t, u, n, copper);
  }
  tube(out, 'copper', p(-2.53, 0.18, -0.34), p(-2.24, 4.88, -0.32), 0.95, 0.34, n, copper);
  const body = [
    [3.99, 1, 0.62],
    [4.72, 1.26, 0.81],
    [5.31, 1.13, 0.73],
    [6.18, 1.51, 0.84],
    [6.67, 1.06, 0.68],
    [6.98, 0.43, 0.42],
    [7.21, 0.52, 0.51],
    [7.82, 0.62, 0.57],
    [8.19, 0.4, 0.38],
    [s.statueHeight, 0, 0],
  ];
  lathe(
    out,
    'copper',
    s.statue,
    body.map(([y, x, z]) => [base + y, x, z]),
    n,
    copper,
    { rotation: Math.atan2(F.along[1], F.along[0]) },
  );
}

function terraceFlight(out, F, length, width, first, last, detail) {
  if (length < 0.8) return;
  const n = Math.min(detail > 1 ? 30 : detail ? 8 : 3, Math.max(2, Math.floor(length / 1.4)));
  for (let i = 0; i < n; i++) {
    const start = (i * length) / n;
    const end = ((i + 1) * length) / n;
    const y = first + ((last - first) * (i + 0.5)) / n;
    fbox(
      out,
      'rock',
      F,
      start,
      end,
      y - Math.abs(first - last) / n - 0.86,
      y,
      -width * 0.5,
      width * 0.5,
      rock,
    );
    if (!detail) continue;
    for (const z of [-width * 0.5, width * 0.5])
      fbox(out, 'ashlar', F, start, end, y - 0.51, y + 0.54, z - 0.47, z + 0.47, tuff);
  }
}

function grotto(out, v, detail) {
  const top = v.grade + v.height;
  extrude(out, 'rock', v.ring, v.foundation, top, rock);
  facadeBays(out, simplify(outwardRing(v.ring), 0.29), v.grade - 0.53, 1, detail, 'grotto');
  if (detail > 1)
    extrude(out, 'masonry', resize(v.ring, v.center, 0.83), top - 0.025, top + 0.73, tuff);
}

function hercules(out, s, detail) {
  const y = s.monumentGrade;
  const outer = simplify(s.outline, detail ? 0.24 : 0.55);
  const plinth = resize(outer, s.statue, 0.93);
  const upper = resize(outer, s.statue, 0.83);
  const floor = y + 32.65;
  extrude(out, 'rock', outer, s.foundation, y + 9.35, rock);
  extrude(out, 'masonry', plinth, y + 8.8, y + 22.8, tuff);
  extrude(out, 'masonry', upper, y + 22.23, floor, sand);
  const start = floor + 1.42;
  const profile = [
    [start - 1.47, 1],
    [start, 0.96],
    [start + 26.4, 0.25],
    [start + 28.18, 0.25],
  ];
  for (let i = 0; i + 1 < profile.length; i++) {
    const [a, k] = profile[i],
      [b, j] = profile[i + 1];
    const r = outwardRing(s.octagon);
    const u = resize(r, s.statue, k),
      v = resize(r, s.statue, j);
    for (let p = 0; p < r.length; p++) {
      const q = (p + 1) % r.length;
      quad4(out, 'masonry', at(u[p], a), at(u[q], a), at(v[q], b), at(v[p], b), sand);
    }
  }
  const figureBase = start + 28.18;
  cap(out, 'ashlar', resize(s.octagon, s.statue, 0.25), figureBase, course);
  statue(out, s, figureBase, detail);
  for (const run of [...s.runs, ...s.flights]) {
    terraceFlight(
      out,
      facade(run.begin, run.axis),
      Math.hypot(run.end[0] - run.begin[0], run.end[1] - run.begin[1]),
      run.width,
      run.first,
      run.last,
      detail,
    );
  }
  if (!detail) return;
  for (const [r, base, h] of [
    [plinth, y + 9.4, y + 22.8],
    [upper, y + 23.12, floor],
  ]) {
    facadeBays(out, outwardRing(r), base + 0.18, detail > 1 ? 2 : 1, detail, 'monument');
    cornice(out, r, h - 0.55, h + 0.19, 0.27, course);
  }
  for (const v of s.volumes) grotto(out, v, detail);
  for (const b of s.terrainRun.slice(0, 2)) {
    const r = simplify(outwardRing(b.ring), 0.28);
    for (const f of faces(r)) {
      if (f.length < 0.38) continue;
      const a = b.elevation + dot(f.origin, b.c, s.runs[0].axis) * b.slope;
      const p = f.P(f.length, 0);
      const h = b.elevation + dot([p[0], p[2]], b.c, s.runs[0].axis) * b.slope;
      quad4(
        out,
        'ashlar',
        f.P(0, a - 1.15, 0.32),
        f.P(f.length, h - 1.15, 0.32),
        f.P(f.length, h + 0.34, 0.32),
        f.P(0, a + 0.34, 0.32),
        tuff,
      );
      quad4(
        out,
        'ashlar',
        f.P(0, a + 0.34, 0.32),
        f.P(f.length, h + 0.34, 0.32),
        f.P(f.length, h + 0.34, -0.16),
        f.P(0, a + 0.34, -0.16),
        sand,
      );
    }
  }
}

function palace(out, s, detail) {
  const walls = s.volumes.filter((v) => v.base === 0 && v.kind !== 'column' && v.band === 'main');
  const eave = s.grade + 15.87;
  for (const [boundary, ...holes] of s.shell) {
    const ring = simplify(boundary, detail ? 0.13 : 0.42);
    extrude(out, 'masonry', ring, s.foundation, eave, sand, {
      holes,
      topSlot: 'slate',
      topColor: blueSlate,
    });
    facadeBays(out, outwardRing(simplify(ring, 0.52)), s.grade + 0.55, 3, detail, 'palace');
    if (detail > 1)
      ribbon(out, 'ashlar', ring, s.grade + 5.06, s.grade + 5.3, course, { offset: 0.076 });
  }
  for (const v of walls) {
    const ring = simplify(v.ring, detail ? 0.08 : 0.38);
    const top = v.height + s.grade;
    extrude(out, 'masonry', ring, eave, top, sand, {
      topSlot: 'slate',
      topColor: blueSlate,
    });
  }
  const central = s.volumes.find((v) => v.id === s.centerPart);
  const F = facade(central.origin, central.axis);
  const [[l, h], [a, b]] = central.bounds;
  const y = central.height + s.grade;
  const u = l + (h - l) * 0.159,
    v = h - (h - l) * 0.159;
  const z = (a + b) * 0.5,
    width = (b - a) * 0.59;
  const p = (i) => [F.P(i, 0, z)[0], F.P(i, 0, z)[2]];
  fbox(out, 'ashlar', F, u, v, y - 0.019, y + 0.55, z - width * 0.5, z + width * 0.5, course);
  gableRoof(out, 'skylight', p(u), p(v), width, y + 0.55, y + 3.08, glazing, {
    overhang: 0.18,
    endSlot: 'ashlar',
    endColor: course,
  });
  if (!detail) return;
  for (const v of walls) {
    const ring = outwardRing(simplify(v.ring, detail > 1 ? 0.38 : 0.7));
    const top = v.height + s.grade;
    if (detail > 1) {
      cornice(out, ring, top - 0.34, top + 0.16, 0.28, course);
    }
  }
  for (const cl of s.volumes.filter((v) => v.kind === 'column')) {
    const w = (cl.bounds[1][1] - cl.bounds[1][0]) * 0.5;
    const o = cl.base + s.grade,
      h = cl.height + s.grade;
    lathe(
      out,
      'ashlar',
      cl.center,
      [
        [o, w * 1.1, w * 1.1],
        [o + 0.28, w, w],
        [h - 0.34, w * 0.82, w * 0.82],
        [h, w * 1.15, w * 1.15],
      ],
      detail > 1 ? 8 : 4,
      course,
    );
  }
  const porticoes = s.volumes.filter((v) => v.kind === 'gabled');
  for (const v of porticoes) {
    const [[a, b], [l, h]] = v.bounds;
    const side = facade(v.origin, v.axis);
    const rim = v.height + s.grade - 2.1;
    const lift = (d) => {
      const q = side.P((a + b) * 0.5, 0, d);
      return [q[0], q[2]];
    };
    extrude(out, 'ashlar', v.ring, rim - 0.75, rim, course);
    gableRoof(out, 'slate', lift(l), lift(h), b - a, rim, rim + 2.1, blueSlate, {
      overhang: 0.23,
      endSlot: 'ashlar',
      endColor: course,
    });
  }
  if (detail > 1) {
    for (let i = 0; i <= 14; i++) {
      const x = u + ((v - u) * i) / 14;
      for (const side of [-1, 1])
        tube(
          out,
          'iron',
          F.P(x, y + 0.54, z + side * width * 0.5),
          F.P(x, y + 3.11, z),
          0.066,
          0.066,
          4,
          iron,
        );
    }
  }
}

function crenellations(out, ring, y, detail, tint) {
  for (const f of faces(outwardRing(ring))) {
    if (f.length < 1.08) continue;
    const n = Math.max(1, Math.floor(f.length / (detail > 1 ? 1.59 : 2.91)));
    for (let i = 0; i < n; i++) {
      const u = (f.length * (i + 0.19)) / n,
        v = (f.length * (i + 0.75)) / n;
      fbox(out, 'ashlar', f, u, v, y - 0.055, y + 0.69, -0.48, 0.06, tint);
    }
  }
}

function lionCastle(out, s, detail) {
  const ring = simplify(s.outline, detail ? 0.28 : 0.76);
  const court = simplify(s.court, detail ? 0.12 : 0.53);
  const y = s.grade;
  extrude(out, 'masonry', ring, s.foundation, y + 9.4, tuff, {
    holes: [court],
    topSlot: 'slate',
    topColor: blueSlate,
  });
  for (const [i, t] of s.towers.entries()) {
    const y1 = t.base + t.height;
    if (!detail && i > 4) continue;
    const sides = detail > 1 ? 16 : detail ? 12 : 8;
    const r = tower(out, 'masonry', t.anchor, t.radius, sides, t.base, y1, i === 0 ? sand : tuff, {
      topSlot: 'slate',
      topColor: blueSlate,
    });
    if (i === 0) {
      if (detail) {
        cornice(out, r, y1 - 0.89, y1 - 0.54, 0.18, course);
        crenellations(out, r, y1, detail, course);
        facadeBays(out, outwardRing(r), y1 - 9.22, 2, detail, 'castle');
      }
      lathe(
        out,
        'slate',
        t.anchor,
        [
          [y1, t.radius * 0.77, t.radius * 0.77],
          [y1 + 0.44, t.radius * 0.73, t.radius * 0.73],
          [y1 + 0.69, 0, 0],
        ],
        sides,
        rgb('a5aaa4'),
      );
    } else {
      const w = t.radius * 1.044;
      lathe(
        out,
        'slate',
        t.anchor,
        [
          [y1 - 0.04, w, w],
          [y1 + w * 0.22, w * 0.84, w * 0.84],
          [y1 + w * 0.91, w * 0.25, w * 0.25],
          [y1 + w * 1.31, 0, 0],
        ],
        sides,
        blueSlate,
      );
      if (detail > 1) facadeBays(out, outwardRing(r), y1 - 4, 1, detail, 'castle');
    }
  }
  for (const roof of s.rangeRoofs) {
    gableRoof(out, 'slate', roof.begin, roof.end, roof.width, y + 9.38, y + roof.ridge, blueSlate, {
      overhang: 0.31,
      endSlot: 'masonry',
      endColor: tuff,
    });
  }
  if (!detail) return;
  facadeBays(out, outwardRing(ring), y + 0.74, 2, detail, 'castle');
  facadeBays(out, outwardRing(court).reverse(), y + 0.04, 2, detail, 'castle');
  for (const v of s.volumes) {
    const top = v.grade + v.height;
    const [[u, w], [a, b]] = v.bounds;
    const p = (x) => shift(v.origin, v.axis, x);
    extrude(out, 'masonry', v.ring, v.foundation, top, tuff);
    gableRoof(out, 'slate', p(u), p(w), b - a, top, top + 1.42, blueSlate, {
      overhang: 0.22,
      endSlot: 'masonry',
      endColor: sand,
    });
  }
  if (detail > 1) {
    crenellations(out, ring, y + 9.39, detail, tuff);
    cornice(out, ring, y + 8.94, y + 9.22, 0.17, course);
  }
  for (const run of s.runs) {
    for (let i = 0; i + 1 < run.profile.length; i++) {
      const [x, z, a, b] = run.profile[i],
        [u, v, c, d] = run.profile[i + 1];
      const f = wallFace([x, z], [u, v]);
      if (f.length < 0.12) continue;
      for (const side of [-1, 1]) {
        const q = [
          f.P(0, a, 0.48 * side),
          f.P(f.length, c, 0.48 * side),
          f.P(f.length, d, 0.48 * side),
          f.P(0, b, 0.48 * side),
        ];
        quad4(out, 'rock', ...(side === 1 ? q : q.reverse()), rock);
      }
      quad4(
        out,
        'rock',
        f.P(0, b, 0.48),
        f.P(f.length, d, 0.48),
        f.P(f.length, d, -0.48),
        f.P(0, b, -0.48),
        rock,
      );
    }
  }
}

function stoneArcade(out, { begin, end, width, ground, eave: top }, detail, terminal) {
  const f = wallFace(begin, end);
  const cell = f.length;
  const radius = cell * 0.316;
  const spring = top - radius - 0.84;
  const u = cell / 2;
  const arch = roundArch(radius, detail > 1 ? 14 : detail ? 8 : 2);
  fbox(out, 'masonry', f, -0.08, u - radius, ground, top, -width / 2, width / 2, tuff);
  fbox(out, 'masonry', f, u + radius, cell + 0.08, ground, top, -width / 2, width / 2, tuff);
  for (let j = 0; j + 1 < arch.length; j++) {
    const [a, b] = arch[j],
      [c, d] = arch[j + 1];
    const A = u + a,
      B = u + c,
      low = spring + b,
      high = spring + d;
    for (const side of [-1, 1]) {
      const z = side * width * 0.5;
      const p = [f.P(A, low, z), f.P(B, high, z), f.P(B, top, z), f.P(A, top, z)];
      quad4(out, 'masonry', ...(side > 0 ? p : p.reverse()), tuff);
      if (detail > 1) {
        const delta = side * 0.105;
        const trim = [
          f.P(A, low, z + delta),
          f.P(B, high, z + delta),
          f.P(B, high + 0.44, z + delta),
          f.P(A, low + 0.44, z + delta),
        ];
        quad4(out, 'ashlar', ...(side > 0 ? trim : trim.reverse()), course);
      }
    }
    quad4(
      out,
      'masonry',
      f.P(B, high, width * 0.5),
      f.P(A, low, width * 0.5),
      f.P(A, low, -width * 0.5),
      f.P(B, high, -width * 0.5),
      tuff,
    );
    quad4(
      out,
      'masonry',
      f.P(A, top, width * 0.5),
      f.P(B, top, width * 0.5),
      f.P(B, top, -width * 0.5),
      f.P(A, top, -width * 0.5),
      tuff,
    );
  }
  if (!detail) return;
  const rim = detail ? 0.24 : 0.07;
  fbox(
    out,
    'rock',
    f,
    -0.075,
    f.length + 0.075,
    top - 0.28,
    top + rim,
    -width / 2 - 0.14,
    width / 2 + 0.14,
    rock,
  );
  if (terminal && detail)
    fbox(
      out,
      'ashlar',
      f,
      f.length - 1.18,
      f.length + 0.11,
      spring - 0.83,
      top + 1.03,
      -width * 0.68,
      width * 0.68,
      tuff,
    );
}

function ironBridge(out, b, detail) {
  const f = wallFace(b.line[0], b.line.at(-1));
  const { length } = f;
  const deck = b.deck;
  extrude(out, 'iron', b.outline, deck - 0.39, deck, iron, { bottom: true });
  if (!detail) {
    tube(out, 'iron', f.P(0, deck - 3.92), f.P(length * 0.5, deck - 0.68), 0.16, 0.16, 4, iron);
    tube(
      out,
      'iron',
      f.P(length * 0.5, deck - 0.68),
      f.P(length, deck - 3.92),
      0.16,
      0.16,
      4,
      iron,
    );
    return;
  }
  const n = detail > 1 ? 16 : detail ? 9 : 5;
  for (const z of [-1.16, 1.16]) {
    fbox(out, 'iron', f, 0, length, deck + 0.91, deck + 1.06, z - 0.069, z + 0.069, iron);
    for (let i = 0; i < n; i++) {
      const a = i / n,
        c = (i + 1) / n;
      const arc = (x) => deck - 4.34 + 3.62 * Math.sin(Math.PI * x);
      tube(
        out,
        'iron',
        f.P(a * length, arc(a), z),
        f.P(c * length, arc(c), z),
        0.18,
        0.18,
        4,
        iron,
      );
      const u = ((a + c) * length) / 2;
      fbox(
        out,
        'iron',
        f,
        u - 0.054,
        u + 0.054,
        arc((a + c) / 2),
        deck + 0.98,
        z - 0.054,
        z + 0.054,
        iron,
      );
    }
  }
  for (const u of [0.08, length - 1.51])
    fbox(out, 'rock', f, u, u + 1.42, b.ground, deck - 0.25, -1.76, 1.76, rock);
}

function waterworks(out, s, detail) {
  for (const [i, arch] of s.aqueduct.arches.entries())
    stoneArcade(out, arch, detail, i === s.aqueduct.arches.length - 1);
  ironBridge(out, s.bridge, detail);
  for (const v of s.volumes) grotto(out, v, detail);
  for (const r of s.rocks) {
    const ring = simplify(r.ring, detail ? 0.16 : 0.45);
    if (ring.length < 3) continue;
    extrude(out, 'rock', ring, r.base - 2.23, r.base + r.rise * 0.49, rock);
    if (detail)
      extrude(
        out,
        'rock',
        resize(ring, r.center, 0.72),
        r.base + r.rise * 0.48,
        r.base + r.rise,
        tuff,
      );
  }
}

const builders = {
  bergHercules: hercules,
  bergPalace: palace,
  bergLowenburg: lionCastle,
  bergWaterworks: waterworks,
};
export function buildBergpark(mesh, site, detail) {
  builders[site.kind](withFootprintCaps(mesh), site, detail);
}
