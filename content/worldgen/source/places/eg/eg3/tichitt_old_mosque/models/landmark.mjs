import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.99 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  dressed: { slot: 'trim', graph: 'stone_limestone', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.95 },
  poles: { slot: 'trim', graph: 'wood_log', roughness: 0.96 },
  soil: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
};
const { axis, front, shape } = site;
const X = ([u, v]) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const R = (ring) => outwardRing(ring.map(X));
const rect = (u, v, a, b) =>
  R([
    [u - a, v - b],
    [u + a, v - b],
    [u + a, v + b],
    [u - a, v + b],
  ]);
const dot = ([x, y], [u, v]) => x * u + y * v;
const tuff = rgb('918374'),
  chalk = rgb('bfb297'),
  pale = rgb('aa9d83'),
  grey = rgb('8d9296');
const sand = rgb('b3977a'),
  deep = rgb('514a3d'),
  wood = rgb('5d4e44');
const tint = (c, t) => c.map((x) => Math.max(0, Math.min(1, x + t)));
const wp = (out, slot, F, a, b, lo, hi, d, c, reverse = false) => {
  const q = [F.P(a, lo, d), F.P(b, lo, d), F.P(b, hi, d), F.P(a, hi, d)];
  quad4(out, slot, ...(reverse ? q.toReversed() : q), c);
};
const box = (out, slot, F, a, b, lo, hi, d, e, c) => fbox(out, slot, F, a, b, lo, hi, d, e, c);

function walling(out, tier, F, from, to, y, offset, seed, material = 'stone') {
  const n = tier < 2 ? 1 : Math.max(2, Math.ceil((to - from) / 2.9));
  for (let j = 0; j < n; j++) {
    const a = from + ((to - from) * j) / n,
      b = from + ((to - from) * (j + 1)) / n;
    const base = tint(seed % 3 ? tuff : chalk, (((j * 13 + seed * 17) % 9) - 4) * 0.014);
    wp(out, material, F, a, b, offset - 0.91, offset + y, 0, base);
    if (tier > 1 && b - a > 1.1) {
      for (let row = 1; row < y / 0.31; row++) {
        const h = offset + row * 0.31;
        const lead = a + 0.025 + ((j * 7 + row * 3) % 5) * 0.034;
        const tail = b - 0.029 - ((j * 3 + row * 11) % 7) * 0.031;
        wp(
          out,
          material,
          F,
          lead,
          tail,
          h,
          h + 0.021,
          0.008,
          tint(base, (row + j) % 4 < 2 ? 0.042 : -0.041),
        );
      }
      for (let m = 0; m < (tier === 2 ? 3 : 5); m++) {
        const u = a + 0.13 + ((m * 7 + seed) % 13) * 0.039;
        const h = offset + 0.18 + ((m * 113 + seed * 7) % 19) * 0.093;
        wp(
          out,
          'rubble',
          F,
          u,
          Math.min(b - 0.012, u + 0.22 + (m % 3) * 0.123),
          h,
          h + 0.07 + (m % 3) * 0.028,
          0.01,
          tint(pale, -0.07 + ((m + seed) % 5) * 0.023),
        );
      }
    }
  }
}

function flatHall(out, tier, zone) {
  const { outline, doorFace, height, base, doors } = zone;
  const ring = R(outline);
  const faces = ring.map((point, i) => wallFace(point, ring[(i + 1) % ring.length]));
  const entry = faces
    .filter((face) => face.length > 3.4 && dot(face.normal, front) * doorFace > 0.85)
    .sort((a, b) => b.length - a.length)[0];
  for (const [i, F] of faces.entries()) {
    const open = F === entry;
    const edges = open
      ? doors.map(([fraction, width, top]) => ({
          location: F.length * fraction,
          half: width * 0.5,
          top,
        }))
      : [];
    let begin = 0;
    for (const d of edges) {
      walling(out, tier, F, begin, d.location - d.half, height - 0.07, base, i * 17);
      const a = d.location - d.half,
        b = d.location + d.half,
        y = base + d.top;
      wp(out, 'stone', F, a, b, y, base + height - 0.065, 0, pale);
      quad4(out, 'dressed', F.P(a, y, -0.46), F.P(b, y, -0.46), F.P(b, y, 0), F.P(a, y, 0), deep);
      const low = base - 0.36;
      quad4(
        out,
        'stone',
        F.P(a, low, 0),
        F.P(a, low, -0.46),
        F.P(a, y, -0.46),
        F.P(a, y, 0),
        shadeFor(i),
      );
      quad4(
        out,
        'stone',
        F.P(b, low, -0.46),
        F.P(b, low, 0),
        F.P(b, y, 0),
        F.P(b, y, -0.46),
        shadeFor(i),
      );
      if (tier > 0) {
        box(out, 'dressed', F, a - 0.13, b + 0.13, y - 0.045, y + 0.097, -0.19, 0.107, chalk);
        if (tier > 1) {
          box(out, 'dressed', F, a - 0.095, a, low, y, 0, 0.034, pale);
          box(out, 'dressed', F, b, b + 0.082, low, y, 0, 0.034, pale);
        }
      }
      begin = b;
    }
    walling(out, tier, F, begin, F.length, height - 0.065, base, i * 17 + 3);
    if (!open)
      wp(out, 'stone', F, 0, F.length, base - 0.86, base + height - 0.06, -0.074, deep, true);
    if (tier && F.length > 2.5) {
      const y = base + height - 0.52;
      for (const a of tier === 1 ? [0.38, 0.74] : [0.22, 0.56, 0.81]) {
        const u = F.length * a;
        box(out, 'poles', F, u - 0.069, u + 0.069, y - 0.13, y, -0.02, 0.23 + (i % 3) * 0.04, wood);
      }
    }
  }
  if (
    !out.addCap(
      'soil',
      'palette:#ffffff',
      ring,
      [],
      () => base + 0.03,
      [0, 1, 0],
      (s) => s,
      tint(deep, -0.08),
    )
  )
    throw new Error('Could not cap hall floor');
  extrude(out, 'stone', ring, base + height - 0.07, base + height + 0.16, pale, {
    topSlot: 'roof',
    topColor: grey,
  });
  if (tier > 0)
    for (let i = 0; i < ring.length; i++) {
      const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
      box(
        out,
        'dressed',
        F,
        0,
        F.length,
        base + height + 0.14,
        base + height + 0.34,
        -0.16,
        0.012,
        tint(pale, ((i % 3) - 1) * 0.014),
      );
    }
}
const shadeFor = (i) => tint(deep, ((i % 4) - 1.5) * 0.017);
function yardWall(out, tier, { from, to, height, base, gateway }) {
  const a = X(from),
    b = X(to),
    d = b.map((v, i) => v - a[i]),
    r = Math.hypot(...d);
  const F = facade(a, d),
    t = 0.39;
  const z = base;
  if (!gateway) {
    box(out, 'rubble', F, 0, r, z - 0.46, z + height, -t, t, sand);
    if (tier)
      box(
        out,
        'dressed',
        F,
        0,
        r,
        z + height - 0.03,
        z + height + 0.097,
        -t * 0.96,
        t * 0.96,
        pale,
      );
    return;
  }
  const c = r * 0.57,
    w = 0.54,
    y = z + 1.875,
    peak = y + 0.53;
  box(out, 'rubble', F, 0, c - w, z - 0.46, z + height, -t, t, sand);
  box(out, 'rubble', F, c + w, r, z - 0.46, z + height, -t, t, sand);
  box(out, 'dressed', F, c - w, c + w, y, z + height, -t, t, chalk);
  for (const sign of [-1, 1]) {
    const p = [
      F.P(c - w, z + height, sign * t),
      F.P(c + w, z + height, sign * t),
      F.P(c, peak + 0.41, sign * t),
    ];
    tri(out, 'rubble', ...(sign < 0 ? p.toReversed() : p), sand);
    const band = (p, q) => {
      const [x, y] = p,
        [a, b] = q;
      const v = [
        F.P(x, y, sign * (t + 0.018)),
        F.P(a, b, sign * (t + 0.018)),
        F.P(a, b + 0.13, sign * (t + 0.018)),
        F.P(x, y + 0.13, sign * (t + 0.018)),
      ];
      quad4(out, 'dressed', ...(sign < 0 ? v.toReversed() : v), pale);
    };
    if (tier) {
      band([c - 0.85, y], [c, peak]);
      band([c, peak], [c + 0.85, y]);
    }
  }
  for (const [l, r] of [
    [
      [c - w, z + height],
      [c, peak + 0.41],
    ],
    [
      [c, peak + 0.41],
      [c + w, z + height],
    ],
  ]) {
    quad4(
      out,
      'rubble',
      F.P(l[0], l[1], t),
      F.P(r[0], r[1], t),
      F.P(r[0], r[1], -t),
      F.P(l[0], l[1], -t),
      sand,
    );
  }
}

function minaret(out, tier, m) {
  const {
    center: [u, v],
    half,
    height,
    base,
  } = m;
  const rectAt = (r) => rect(u, v, r, r);
  const levels = [
    [-0.87, half + 0.055],
    [0.55, half],
    [3.25, half - 0.04],
    [6.89, half - 0.075],
    [height - 0.42, half - 0.103],
  ];
  for (let j = 0; j < levels.length - 1; j++) {
    const [lo, r] = levels[j],
      [hi, upper] = levels[j + 1];
    const p = rectAt(r),
      q = rectAt(upper);
    for (let k = 0; k < 4; k++) {
      const l = (k + 1) % 4,
        F = wallFace(p[k], p[l]);
      const [a, b] = p[k],
        [c, d] = p[l],
        [x, z] = q[k],
        [X, Z] = q[l];
      const color = tint(tuff, (((j * 11 + k * 17) % 9) - 4) * 0.014);
      const mesa = (u, y, n = 0) => {
        const p = [a + (c - a) * u, b + (d - b) * u],
          q = [x + (X - x) * u, z + (Z - z) * u];
        return [
          p[0] + (q[0] - p[0]) * y + F.normal[0] * n,
          base + lo + (hi - lo) * y,
          p[1] + (q[1] - p[1]) * y + F.normal[1] * n,
        ];
      };
      const panel = (l, r, low, high, depth, tone) =>
        quad4(
          out,
          'stone',
          mesa(l, low, depth),
          mesa(r, low, depth),
          mesa(r, high, depth),
          mesa(l, high, depth),
          tone,
        );
      if (tier > 0 && j === 2 && k % 2 === 0) {
        const left = 0.463,
          right = 0.537,
          bottom = 0.69,
          top = 0.81,
          inside = -0.205;
        panel(0, left, 0, 1, 0, color);
        panel(right, 1, 0, 1, 0, color);
        panel(left, right, 0, bottom, 0, color);
        panel(left, right, top, 1, 0, color);
        panel(left, right, bottom, top, inside, deep);
        quad4(
          out,
          'rubble',
          mesa(left, bottom, 0),
          mesa(left, bottom, inside),
          mesa(left, top, inside),
          mesa(left, top, 0),
          deep,
        );
        quad4(
          out,
          'rubble',
          mesa(right, bottom, inside),
          mesa(right, bottom, 0),
          mesa(right, top, 0),
          mesa(right, top, inside),
          deep,
        );
        quad4(
          out,
          'rubble',
          mesa(left, bottom, 0),
          mesa(right, bottom, 0),
          mesa(right, bottom, inside),
          mesa(left, bottom, inside),
          deep,
        );
        quad4(
          out,
          'rubble',
          mesa(right, top, 0),
          mesa(left, top, 0),
          mesa(left, top, inside),
          mesa(right, top, inside),
          deep,
        );
      } else panel(0, 1, 0, 1, 0, color);
      if (tier && j !== 0) {
        const y = base + lo + (hi - lo) * 0.52;
        if (tier > 1) {
          for (let c = 1; c < (hi - lo) / 0.26; c++) {
            const g = (c * 0.26) / (hi - lo);
            const a = 0.02 + ((k * 13 + c * 7) % 9) * 0.016,
              b = 0.989 - ((c * 3 + k) % 7) * 0.021;
            const steps =
              j === 2 && k % 2 === 0 && g >= 0.685 && g <= 0.818
                ? [
                    [a, 0.453],
                    [0.547, b],
                  ]
                : [[a, b]];
            for (const [l, r] of steps)
              panel(l, r, g, g + 0.018 / (hi - lo), 0.014, tint(color, c % 4 < 2 ? 0.044 : -0.04));
          }
          for (let i = 0; i < (tier === 2 ? 5 : 8); i++) {
            const u = 0.19 + (((i * 73 + k * 11) % 137) / 137) * (F.length - 0.48);
            const n = base + lo + ((hi - lo) * (i + 0.21)) / (tier === 2 ? 6 : 9);
            wp(
              out,
              'rubble',
              F,
              u,
              Math.min(F.length - 0.02, u + 0.23 + (i % 3) * 0.052),
              n,
              n + 0.099,
              -0.004 - (n - base - lo) * 0.009,
              tint(chalk, ((i % 3) - 1) * 0.036),
            );
          }
        }
        if (j === 2 && tier > 1 && k % 2 === 0)
          wp(out, 'rubble', F, F.length * 0.466, F.length * 0.579, y, y + 0.1, -0.012, shadeFor(k));
      }
    }
  }
  const rim = rectAt(half - 0.023),
    inner = rectAt(half - 0.43);
  extrude(out, 'dressed', rectAt(half + 0.026), base + height - 0.63, base + height - 0.43, chalk, {
    bottom: true,
  });
  extrude(out, 'stone', rim, base + height - 0.45, base + height - 0.19, pale, {
    topSlot: 'roof',
    topColor: shadeFor(0),
  });
  extrude(out, 'dressed', rim, base + height - 0.21, base + height, chalk, {
    holes: [inner],
    topSlot: 'dressed',
    topColor: chalk,
  });
  if (tier > 1) {
    const q = rect(u + 0.17, v - 0.11, 0.215, 0.218);
    extrude(out, 'rubble', q, base + height - 0.22, base + height + 0.174, tuff);
  }
}
function geometry(sink, tier) {
  const out = withFootprintCaps(sink);
  for (const z of shape.zones) flatHall(out, tier, z);
  for (const z of shape.perimeter) yardWall(out, tier, z);
  minaret(out, tier, shape.tower);
}
export const buildSkyline = (out) => geometry(out, 0);
export const buildDistrict = (out) => geometry(out, 1);
export const buildStreet = (out) => geometry(out, 2);
export const buildCloseup = (out) => geometry(out, 3);
export const buildMaster = buildCloseup;
