import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  glass: { slot: 'window', name: 'accademia-glass', localRef: 'palette:#ffffff', roughness: 0.55 },
};

const color = {
  lime: rgb('e6dec9'),
  courtyard: rgb('d3c1a5'),
  skirt: rgb('a29a87'),
  casing: rgb('a29d8b'),
  ledge: rgb('b5ac93'),
  iron: rgb('626768'),
  soot: rgb('645b50'),
  glass: rgb('59676a'),
  dome: rgb('8b9f9e'),
  slate: rgb('818b87'),
  wood: rgb('79634a'),
  shade: rgb('635740'),
  clay: rgb('a66d52'),
  darkClay: rgb('925f4e'),
  paleClay: rgb('b98163'),
};
const clay = [color.clay, color.darkClay, color.paleClay];
const frame = facade(site.frame.origin, site.frame.along);
const world = (u, v) => {
  const p = frame.P(u, 0, v);
  return [p[0], p[2]];
};
const project = (p, basis) =>
  (p[0] - basis.origin[0]) * basis.along[0] + (p[1] - basis.origin[1]) * basis.along[1];
const at = (p, y) => [p[0], y, p[1]];
const ref = 'palette:#ffffff';
const eaveBase = 10.54;
const { pitch: roofPitch, maxRise: roofRise } = site.roof;
const rings = [
  outwardRing(site.outline),
  ...site.courtyards.map((c) => outwardRing(c.ring).reverse()),
];
// Generic roof (site.roof): one uniform slope rises from every eave line of the OSM multipolygon,
// street and courtyard walls alike, until the slope from another wall is higher; so the roof at
// any point stands pitch × (distance to the nearest wall) above the eave, capped at maxRise as a
// level deck. Ridges, hips and valleys fall wherever that distance peaks, not where the real ones
// are. Each wall's slope is meshed out to where another wall becomes nearer, and each inside
// corner gets a cone.
const roofRings = [site.outline, ...site.courtyards.map((c) => c.ring)].map((ring, i) => {
  const r = ring.slice();
  if (r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1]) r.pop();
  const area = r.reduce((s, p, j) => {
    const q = r[(j + 1) % r.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  // The solid lies to the left of every edge: outline counterclockwise, courtyards clockwise.
  return (i === 0) === area > 0 ? r : r.reverse();
});
const roofEdges = roofRings.flatMap((ring) =>
  ring.map((a, j) => {
    const b = ring[(j + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    return { a, b, d, n: [-d[1], d[0]], length };
  }),
);
roofEdges.forEach((edge, i) => (edge.tint = clay[i % 3]));

function wallDistance(p) {
  let best = Infinity;
  for (const { a, d, length } of roofEdges) {
    const t = Math.max(0, Math.min(length, (p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]));
    best = Math.min(best, Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]));
  }
  return best;
}

// How far the ray p + r·dir stays nearest to the wall it starts from (distance r).
function reach(p, dir) {
  let lo = 0,
    hi = 80;
  for (let i = 0; i < 34; i++) {
    const r = (lo + hi) / 2;
    if (wallDistance([p[0] + dir[0] * r, p[1] + dir[1] * r]) >= r - 1e-6) lo = r;
    else hi = r;
  }
  return lo;
}

// Samples s0..s1 of a ray family, refined until the slope top and deck edge are straight between
// neighbours to `tol` metres, and no step exceeds `step`. A distant level (`coarse` > 0) then keeps
// only the samples whose slope top or deck edge stands more than `coarse` metres off the chord
// between the samples kept round it, or whose height does by more than `coarse` × pitch
// (Douglas-Peucker over the refined samples). The kept rays then run up to `coarse` metres (never
// more than their own length) past the meeting line, so the chords of neighbouring slopes overlap
// there instead of leaving slits.
function sampleRays(s0, s1, ray, tol, step, coarse = 0) {
  const sample = (s, past = 0) => {
    const { p, dir } = ray(s);
    let far = reach(p, dir);
    far += Math.min(past, far);
    const top = Math.min(far, roofRise / roofPitch);
    return {
      s,
      p,
      top: [p[0] + dir[0] * top, p[1] + dir[1] * top],
      far: [p[0] + dir[0] * far, p[1] + dir[1] * far],
      y: eaveBase + top * roofPitch,
    };
  };
  const miss = (m, a, b, k, key) =>
    Math.hypot(
      m[key][0] - a[key][0] - (b[key][0] - a[key][0]) * k,
      m[key][1] - a[key][1] - (b[key][1] - a[key][1]) * k,
    );
  const off = (m, a, b, k) => ['top', 'far'].some((key) => miss(m, a, b, k, key) > tol);
  const refine = (a, sa, b, sb) => {
    const ks = [0.25, 0.5, 0.75];
    const split =
      sb - sa > step ||
      (sb - sa > 1e-3 && ks.some((k) => off(sample(sa + (sb - sa) * k), a, b, k)));
    if (!split) return [a];
    const sm = (sa + sb) / 2,
      m = sample(sm);
    return [...refine(a, sa, m, sm), ...refine(m, sm, b, sb)];
  };
  const last = sample(s1);
  const samples = [...refine(sample(s0), s0, last, s1), last];
  if (!coarse) return samples;
  const keep = new Set([0, samples.length - 1]);
  const split = (i, j) => {
    const a = samples[i],
      b = samples[j];
    let worst = coarse,
      pick = -1;
    for (let m = i + 1; m < j; m++) {
      const c = samples[m],
        k = (c.s - a.s) / (b.s - a.s);
      const off = Math.max(
        miss(c, a, b, k, 'top'),
        miss(c, a, b, k, 'far'),
        Math.abs(c.y - a.y - (b.y - a.y) * k) / roofPitch,
      );
      if (off > worst) [worst, pick] = [off, m];
    }
    if (pick < 0) return;
    keep.add(pick);
    split(i, pick);
    split(pick, j);
  };
  split(0, samples.length - 1);
  return samples.filter((_, i) => keep.has(i)).map(({ s }) => sample(s, coarse));
}

function roofTri(out, a, b, c, tint) {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const up = ab[2] * ac[0] - ab[0] * ac[2];
  if (Math.abs(up) < 1e-4) return;
  if (up > 0) tri(out, 'roof', a, b, c, tint);
  else tri(out, 'roof', a, c, b, tint);
}

function genericRoof(out, level) {
  const tol = [0.06, 0.04, 0.03, 0.02][level];
  const turn = [Math.PI / 8, Math.PI / 12, Math.PI / 16, Math.PI / 24][level];
  const coarse = [0.8, 0.3, 0, 0][level];
  const strip = (samples, tint, apex) => {
    for (let i = 0; i + 1 < samples.length; i++) {
      const a = samples[i],
        b = samples[i + 1];
      const base = (s) => at(s.p, eaveBase);
      const top = (s) => at(s.top, s.y);
      const far = (s) => at(s.far, s.y);
      if (apex) roofTri(out, base(a), top(b), top(a), tint);
      else {
        roofTri(out, base(a), base(b), top(b), tint);
        roofTri(out, base(a), top(b), top(a), tint);
      }
      roofTri(out, top(a), top(b), far(b), color.clay);
      roofTri(out, top(a), far(b), far(a), color.clay);
    }
  };
  for (const [i, edge] of roofEdges.entries()) {
    const { a, d, n, length, tint } = edge;
    strip(
      sampleRays(
        0,
        length,
        (s) => ({ p: [a[0] + d[0] * s, a[1] + d[1] * s], dir: n }),
        tol,
        8,
        coarse,
      ),
      tint,
      false,
    );
    // Inside corner at the edge's end: the slope turns round it as a cone.
    const next = roofEdges[i + 1]?.a === edge.b ? roofEdges[i + 1] : roofEdges.find((e) => e.a === edge.b);
    const cross = d[0] * next.d[1] - d[1] * next.d[0];
    if (cross >= -1e-9) continue;
    const angle = Math.atan2(-cross, d[0] * next.d[0] + d[1] * next.d[1]);
    const ray = (s) => ({
      p: edge.b,
      dir: [n[0] * Math.cos(s) + n[1] * Math.sin(s), n[1] * Math.cos(s) - n[0] * Math.sin(s)],
    });
    strip(sampleRays(0, angle, ray, tol, turn, coarse), tint, true);
  }
}

function inset(out, f, u, y, width, height, level, { barred = false, deep = false } = {}) {
  const left = u - width / 2,
    right = u + width / 2,
    top = y + height;
  const d = 0.026,
    w = barred ? 0.153 : 0.169;
  const p = f.P;
  quad4(
    out,
    'glass',
    p(left, y, d),
    p(right, y, d),
    p(right, top, d),
    p(left, top, d),
    color.glass,
  );
  const surround = (a, b, c, e) => fbox(out, 'stone', f, a, b, c, e, 0.016, 0.126, color.casing);
  if (level < 3 && (!deep || level === 1)) {
    const strip = (a, b, c, e) =>
      quad4(out, 'stone', p(a, c, d), p(b, c, d), p(b, e, d), p(a, e, d), color.casing);
    if (level > 0) {
      strip(left - w, left, y, top);
      strip(right, right + w, y, top);
      strip(left - w, right + w, y - w, y);
      strip(left - w, right + w, top, top + w);
    }
    return;
  }
  surround(left - w, left, y, top);
  surround(right, right + w, y, top);
  surround(left - w, right + w, top, top + w);
  fbox(out, 'stone', f, left - w - 0.08, right + w + 0.08, y - 0.15, y, 0.02, 0.229, color.ledge);
  if (barred) {
    const n = level === 3 ? 7 : 5;
    const crossbars = level === 3 ? 5 : 3;
    const bar = (a, b, c, e) => {
      if (deep && level === 3) fbox(out, 'iron', f, a, b, c, e, 0.15, 0.184, color.iron);
      else
        quad4(
          out,
          'iron',
          p(a, c, 0.174),
          p(b, c, 0.174),
          p(b, e, 0.174),
          p(a, e, 0.174),
          color.iron,
        );
    };
    for (let i = 0; i <= n; i++) {
      const x = left + (width * i) / n;
      bar(x - 0.024, x + 0.024, y + 0.015, top + 0.062);
    }
    for (let i = 0; i <= crossbars; i++) {
      const h = y + 0.08 + ((height - 0.18) * i) / crossbars;
      bar(left - 0.032, right + 0.032, h - 0.023, h + 0.023);
    }
  } else {
    const pane = (a, b, c, e) =>
      quad4(
        out,
        'timber',
        p(a, c, 0.092),
        p(b, c, 0.092),
        p(b, e, 0.092),
        p(a, e, 0.092),
        color.wood,
      );
    pane(u - 0.035, u + 0.035, y, top);
    pane(left, right, y + height * 0.53, y + height * 0.53 + 0.05);
  }
}

function doorway(out, f, { u, width, height, arch, museum }, level) {
  const a = u - width / 2,
    b = u + width / 2,
    depth = level === 0 ? 0.16 : 0.44;
  const cornice = arch ? 0.21 : 0.17,
    spring = arch ? height - width / 2 : height;
  const p = f.P;
  const stone = (lo, hi, y0, y1, d0 = 0.0, d1 = 0.13) =>
    fbox(out, 'stone', f, lo, hi, y0, y1, d0, d1, color.casing);
  stone(a - cornice, a, 0, spring);
  stone(b, b + cornice, 0, spring);
  quad4(
    out,
    'stone',
    p(a, 0, 0),
    p(a, 0, -depth),
    p(a, spring, -depth),
    p(a, spring, 0),
    color.ledge,
  );
  quad4(
    out,
    'stone',
    p(b, 0, -depth),
    p(b, 0, 0),
    p(b, spring, 0),
    p(b, spring, -depth),
    color.ledge,
  );
  quad4(
    out,
    'timber',
    p(a, 0.02, -depth),
    p(b, 0.02, -depth),
    p(b, spring, -depth),
    p(a, spring, -depth),
    color.shade,
  );
  if (arch) {
    const steps = level >= 2 ? 12 : 6,
      radius = width / 2;
    const arc = (r, i, d) =>
      p(u - r * Math.cos((i * Math.PI) / steps), spring + r * Math.sin((i * Math.PI) / steps), d);
    for (let i = 0; i < steps; i++) {
      const inner = arc(radius, i, 0.04),
        next = arc(radius, i + 1, 0.04);
      const outer = arc(radius + cornice, i, 0.144),
        end = arc(radius + cornice, i + 1, 0.144);
      quad4(out, 'stone', inner, next, end, outer, color.casing);
      quad4(
        out,
        'stone',
        next,
        inner,
        arc(radius, i, -depth),
        arc(radius, i + 1, -depth),
        color.ledge,
      );
      quad4(
        out,
        'plaster',
        outer,
        end,
        [end[0], height + cornice + 0.03, end[2]],
        [outer[0], height + cornice + 0.03, outer[2]],
        color.lime,
      );
      tri(
        out,
        'timber',
        p(u, spring, -depth),
        arc(radius, i + 1, -depth),
        arc(radius, i, -depth),
        color.shade,
      );
    }
    return;
  }
  stone(a - cornice, b + cornice, height, height + cornice);
  quad4(
    out,
    'stone',
    p(a, height, -depth),
    p(b, height, -depth),
    p(b, height, 0),
    p(a, height, 0),
    color.ledge,
  );
  if (level >= 1 && museum) {
    inset(out, f, u, height + 0.31, width * 0.87, 1.26, level, { barred: true, deep: true });
    fbox(out, 'stone', f, a - 0.18, b + 0.18, -0.06, 0.06, -0.44, 0.22, color.ledge);
    fbox(out, 'stone', f, b + 0.34, b + 0.66, 1.5, 1.72, 0.012, 0.066, color.ledge);
    fbox(out, 'timber', f, b + 0.35, b + 1.43, 1.14, 1.4, 0.015, 0.068, color.soot);
  }
  if (level >= 2) {
    for (const mid of [a + width * 0.25, b - width * 0.25]) {
      for (const [y, h] of [
        [0.24, 0.91],
        [1.34, 1.17],
      ])
        fbox(
          out,
          'timber',
          f,
          mid - width * 0.18,
          mid + width * 0.18,
          y,
          Math.min(y + h, height - 0.04),
          -0.441,
          -depth + 0.045,
          color.wood,
        );
    }
    fbox(out, 'iron', f, u - 0.058, u + 0.058, 1.07, 1.19, -depth, -depth + 0.12, color.iron);
  }
}

function facadeShell(out, f, level, court) {
  const p = f.P,
    L = f.length;
  const v = project(
    p(L / 2, 0).filter((_, i) => i !== 1),
    { origin: frame.origin, along: frame.normal },
  );
  const front =
    !court &&
    Math.abs(v) < 0.28 &&
    f.along[0] * frame.along[0] + f.along[1] * frame.along[1] > 0.998;
  const doors = (front ? site.doorStreet : [])
    .map((door) => ({ ...door, u: project(world(door.u, 0), f) }))
    .filter((door) => door.u - door.width / 2 > 0.001 && door.u + door.width / 2 < L - 0.001);
  const fill = (u0, u1, y0, y1, slot, tint) =>
    quad4(out, slot, p(u0, y0), p(u1, y0), p(u1, y1), p(u0, y1), tint);
  const wall = court ? color.courtyard : color.lime;
  if (level === 0) {
    fill(0, L, -1.15, eaveBase, 'plaster', wall);
    return;
  }
  let cursor = 0;
  for (const door of doors) {
    const width = door.width + (door.arch ? 0.42 : 0);
    const end = door.u + width / 2;
    const lintel = door.height + (door.arch ? 0.24 : 0);
    fill(cursor, door.u - width / 2, 0, eaveBase, 'plaster', color.lime);
    fill(door.u - width / 2, end, lintel, eaveBase, 'plaster', color.lime);
    doorway(out, f, door, level);
    cursor = end;
  }
  fill(cursor, L, 0, eaveBase, 'plaster', wall);
  fill(0, L, -1.15, 0, 'plaster', color.skirt);
  if (L < 1.12) return;
  const count = Math.max(1, Math.round(L / (front ? 3.65 : court ? 3.43 : 4.25)));
  const bay = L / count,
    base = front ? 0.46 : 1.11;
  if (front) {
    fbox(out, 'timber', f, 0, L, 10.38, 10.66, -0.05, 0.44, color.soot, { bottom: true });
    fbox(out, 'roof', f, 0, L, 10.66, 10.83, -0.04, 0.51, color.clay);
    fbox(out, 'stone', f, 0, L, 4.69, 4.777, -0.018, 0.104, color.ledge);
  }
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * bay,
      w = Math.min(front ? 1.2 : 1.05, bay * 0.43),
      door = doors.find((d) => Math.abs(d.u - u) < (d.width + w) * 0.5 + 0.28);
    const decorative = front ? level : level === 3 ? 2 : 0;
    if (!door)
      inset(out, f, u, base, w, front ? 3.21 : 1.61, decorative, { barred: front, deep: front });
    if (level >= 2 || front) {
      inset(out, f, u, front ? 5.63 : 4.78, w * 0.94, front ? 1.2 : 1.49, decorative);
      if (!court || i % 2 === 0) inset(out, f, u, front ? 8.65 : 8.04, w * 0.89, 1.16, decorative);
    }
    if (
      front &&
      level >= 2 &&
      i % 3 === 0 &&
      i > 0 &&
      !doors.some((d) => Math.abs(d.u - i * bay) < 1.3)
    ) {
      fbox(out, 'iron', f, i * bay - 0.055, i * bay + 0.055, 0.61, 10.62, 0.081, 0.209, color.iron);
      fbox(out, 'iron', f, i * bay - 0.067, i * bay + 0.067, 0.56, 0.74, 0.081, 0.295, color.iron);
    }
  }
}

function tribuna(out, level) {
  const { center, radius: r, base, drum, top } = site.tribuna;
  const c = world(...center),
    theta = Math.atan2(frame.along[1], frame.along[0]) + Math.PI / 8;
  lathe(
    out,
    'plaster',
    c,
    [
      [base, r, r],
      [drum - 0.47, r, r],
      [drum, r + 0.19, r + 0.19],
    ],
    8,
    color.courtyard,
    { rotation: theta, capTop: false },
  );
  const profile = [
    [drum, r + 0.23, r + 0.23],
    [drum + 0.22, r + 0.21, r + 0.21],
    [top - 0.65, r * 0.4, r * 0.4],
    [top, r * 0.16, r * 0.16],
  ];
  lathe(out, 'iron', c, profile, 8, color.slate, { rotation: theta });
  const glass = (r, y, i) =>
    at(
      [
        c[0] + r * Math.cos(theta + (i * Math.PI) / 4),
        c[1] + r * Math.sin(theta + (i * Math.PI) / 4),
      ],
      y,
    );
  if (level >= 1) {
    for (let i = 0; i < 8; i++) {
      const a = glass(r, drum - 0.47, i),
        b = glass(r, drum - 0.47, i + 1);
      const f = wallFace([b[0], b[2]], [a[0], a[2]]);
      inset(out, f, f.length * 0.5, drum - 1.89, f.length * 0.64, 0.94, level);
      const near = i + 0.12,
        far = i + 0.88,
        bottom = drum + 0.63,
        crown = top - 0.76;
      const between = (x, y, t) => x.map((v, j) => v + (y[j] - v) * t);
      const panel = (rad, y, t) => between(glass(rad, y, i), glass(rad, y, i + 1), t - i);
      const rb =
        r +
        0.21 -
        ((r + 0.21 - r * 0.4) * (bottom - drum - 0.22)) / (top - 0.65 - drum - 0.22) +
        0.035;
      const rt =
        r +
        0.21 -
        ((r + 0.21 - r * 0.4) * (crown - drum - 0.22)) / (top - 0.65 - drum - 0.22) +
        0.035;
      quad4(
        out,
        'glass',
        panel(rb, bottom, far),
        panel(rb, bottom, near),
        panel(rt, crown, near),
        panel(rt, crown, far),
        color.dome,
      );
      if (level >= 2) {
        const strips = level === 3 ? [0.3, 0.5, 0.7] : [0.5];
        for (const t of strips)
          quad4(
            out,
            'iron',
            panel(rb + 0.025, bottom, i + t + 0.014),
            panel(rb + 0.025, bottom, i + t - 0.014),
            panel(rt + 0.025, crown, i + t - 0.017),
            panel(rt + 0.025, crown, i + t + 0.017),
            color.slate,
          );
      }
    }
  }
  lathe(
    out,
    'iron',
    c,
    [
      [top - 0.01, r * 0.167, r * 0.167],
      [top + 0.28, r * 0.115, r * 0.115],
      [top + 0.44, 0.075, 0.075],
    ],
    8,
    color.slate,
    { rotation: theta },
  );
}

function roofDetails(out, level) {
  for (const [i, [u, v, y]] of site.stacks.entries()) {
    if (level === 0 && i % 4 !== 0) continue;
    const w = i % 3 === 0 ? 0.56 : 0.38,
      h = y + 0.54 + (i % 4) * 0.22;
    fbox(out, 'plaster', frame, u - w, u + w, y - 0.63, h, v - w, v + w, color.courtyard);
    if (level >= 1)
      fbox(
        out,
        'roof',
        frame,
        u - w - 0.13,
        u + w + 0.13,
        h - 0.1,
        h + 0.14,
        v - w - 0.14,
        v + w + 0.14,
        color.clay,
      );
  }
  for (const {
    center: [u, v],
    width,
    depth,
    height,
  } of site.skyLights) {
    const a = u - width / 2,
      b = u + width / 2,
      c = v - depth / 2,
      d = v + depth / 2;
    fbox(out, 'iron', frame, a, b, height - 0.6, height, c, d, color.slate);
    const p = frame.P;
    quad4(
      out,
      'glass',
      p(a + 0.09, height + 0.015, d - 0.09),
      p(b - 0.09, height + 0.015, d - 0.09),
      p(b - 0.09, height + 0.015, c + 0.09),
      p(a + 0.09, height + 0.015, c + 0.09),
      color.dome,
    );
    if (level >= 2)
      for (const t of [0.25, 0.5, 0.75])
        fbox(
          out,
          'iron',
          frame,
          a + (b - a) * t - 0.022,
          a + (b - a) * t + 0.022,
          height,
          height + 0.071,
          c,
          d,
          color.slate,
        );
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  for (const [i, ring] of rings.entries())
    for (const [j, a] of ring.entries())
      facadeShell(out, wallFace(a, ring[(j + 1) % ring.length]), level, i !== 0);
  genericRoof(out, level);
  tribuna(out, level);
  roofDetails(out, level);
}

export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
