/** Windows, lining and cabin furniture of the pressurised turboprops whose skins are rings of
 * fourteen points (King Air 350i, PC-12). Model frame: +Y up, +Z forward, +X the pilot's left.
 *
 *  - `ringSkin`       the skin as a surface: a point is a station z and `v`, the section point k
 *                     (0 at the crown, 7 at the keel) plus the fraction toward point k + 1;
 *  - `facetsAround`   part of that surface round convex window openings, `lay` draws it;
 *  - `paneLoop`       a rounded opening, `aperture` its edge on the skin, `paneTrim` its reveal;
 *  - `liningStrip`    plain trim between two lines along the skin;
 *  - `panelHood`      the instrument panel's padded hood, run on to the foot of the windscreen;
 *  - `cabinDivider`   the bulkhead behind the crew with its doorway, `tiedCurtain`, `clubSeat`.
 */
import { smoothSurface } from '../surface-normals.mjs';
import { roundedBox } from './cockpit-parts.mjs';
import { cushion } from './cockpit-seats.mjs';
import { coaming, glassSurround, surface } from './ga-interior.mjs';
import { sheet, T } from './mesh-kit.mjs';
import { ringAt, rounded } from './utility-cabin.mjs';

const lerp = (a, b, t) => a + (b - a) * t;
export const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));

export function ringSkin(rings) {
  const cache = new Map();
  /** The pilot's half of the section at z, crown to keel, moved `inset` inboard. */
  const section = (z, inset = 0) => {
    const key = `${z}|${inset}`;
    if (cache.has(key)) return cache.get(key);
    let q = ringAt(rings, z).slice(0, 8);
    if (inset) {
      const out = q.slice(1).map(([x, y], k) => {
        const dx = x - q[k][0],
          dy = y - q[k][1],
          l = Math.hypot(dx, dy) || 1;
        return [-dy / l, dx / l];
      });
      q = q.map(([x, y], k) => {
        // Mirrored neighbours on the centreline keep the crown and the keel at x = 0.
        const a = k ? out[k - 1] : [-out[0][0], out[0][1]],
          b = k < 7 ? out[k] : [-out[6][0], out[6][1]],
          s = inset / (1 + a[0] * b[0] + a[1] * b[1]);
        return [x - (a[0] + b[0]) * s, y - (a[1] + b[1]) * s];
      });
    }
    cache.set(key, q);
    return q;
  };
  const toV = (z, y, inset = 0) => {
    const q = section(z, inset);
    for (let k = 0; k < 7; k++)
      if (y <= q[k][1] && y >= q[k + 1][1]) return k + (y - q[k][1]) / (q[k + 1][1] - q[k][1] || 1);
    return y > q[0][1] ? 0 : 7;
  };
  const point = (side, z, v, inset = 0) => {
    const q = section(z, inset),
      k = Math.min(6, Math.floor(v)),
      f = v - k;
    return [side * lerp(q[k][0], q[k + 1][0], f), lerp(q[k][1], q[k + 1][1], f), z];
  };
  return {
    rings,
    section,
    toV,
    point,
    /** Half width at a height. */
    wall: (z, y, inset = 0) => point(1, z, toV(z, y, inset), inset)[0],
    /** Height of the crown over an offset from the centreline. */
    roof(z, x, inset = 0) {
      const q = section(z, inset),
        a = Math.abs(x);
      for (let k = 0; k < 4; k++)
        if (a <= q[k + 1][0])
          return lerp(q[k][1], q[k + 1][1], (a - q[k][0]) / (q[k + 1][0] - q[k][0]));
      return q[4][1];
    },
  };
}

/** A convex opening with rounded corners from its corners [z, v] or [z, y] (each may carry its own
 * radius as a third number). `scale(v)` and `back(s)` turn v into metres along the section and
 * back, or a round corner in [z, v] is no round corner on the skin. */
export function paneLoop(corners, radius, { n = 3, scale = (v) => v, back = (s) => s } = {}) {
  return rounded(
    corners.map(([z, v, r]) => [z, scale(v), r]),
    radius,
    n,
  ).map(([z, s]) => [z, back(s)]);
}

/** Quads of the skin between stations `from` (forward) and `to` and section points k0 to k1,
 * round the convex [z, v] `openings`, by vertical decomposition: every quad lies on one facet. */
export function facetsAround(skin, side, { from, to, k0, k1, openings = [], inset = 0 }) {
  const quads = [],
    edges = openings.flatMap((w) => w.map((a, n) => [a, w[(n + 1) % w.length]])),
    stations = [
      from,
      ...skin.rings.map(({ z }) => z).filter((z) => z < from - 1e-6 && z > to + 1e-6),
      to,
    ];
  for (let i = 0; i < stations.length - 1; i++)
    for (let k = k0; k < k1; k++) {
      const z0 = stations[i + 1],
        z1 = stations[i],
        cuts = [z0, z1];
      for (const [[sa, va], [sb, vb]] of edges) {
        if (sa > z0 && sa < z1) cuts.push(sa);
        for (const level of [k, k + 1])
          if ((va - level) * (vb - level) < 0) {
            const s = sa + ((sb - sa) * (level - va)) / (vb - va);
            if (s > z0 && s < z1) cuts.push(s);
          }
      }
      cuts.sort((a, b) => a - b);
      for (let c = 0; c < cuts.length - 1; c++) {
        const sa = cuts[c],
          sb = cuts[c + 1],
          sm = (sa + sb) / 2;
        if (sb - sa < 1e-6) continue;
        const spans = [];
        for (const w of openings) {
          const lines = w
            .map((a, n) => [a, w[(n + 1) % w.length]])
            .filter(([[s0], [s1]]) => (s0 - sm) * (s1 - sm) < 0)
            .map(
              ([[s0, v0], [s1, v1]]) =>
                (s) =>
                  v0 + ((v1 - v0) * (s - s0)) / (s1 - s0),
            );
          if (lines.length !== 2) continue;
          const [f, g] = lines[0](sm) < lines[1](sm) ? lines : [lines[1], lines[0]];
          if (g(sm) > k && f(sm) < k + 1) spans.push([f, g]);
        }
        spans.sort((a, b) => a[0](sm) - b[0](sm));
        const clamp = (fn) => (s) => Math.min(k + 1, Math.max(k, fn(s)));
        let low = () => k;
        for (const [f, g] of [...spans, [() => k + 1, () => k + 1]]) {
          if (f(sm) > low(sm) + 1e-9) {
            const lo = clamp(low),
              hi = clamp(f);
            quads.push(
              [
                [sa, lo(sa)],
                [sb, lo(sb)],
                [sb, hi(sb)],
                [sa, hi(sa)],
              ].map(([z, v]) => skin.point(side, z, v, inset)),
            );
          }
          if (g(sm) > low(sm)) low = g;
        }
      }
    }
  return quads;
}

/** Draw quads from `facetsAround` as one smooth sheet facing out of the aircraft, or in. */
export function lay(d, quads, material, { inward = false, middle = 1.9, crease = 50 } = {}) {
  const positions = [];
  for (const [a, b, c, e] of quads)
    for (const [p, q, r] of [
      [a, b, c],
      [a, c, e],
    ]) {
      const n = new T.Vector3()
        .subVectors(new T.Vector3(...q), new T.Vector3(...p))
        .cross(new T.Vector3().subVectors(new T.Vector3(...r), new T.Vector3(...p)));
      if (n.lengthSq() < 1e-16) continue;
      const out = n.x * (p[0] + q[0] + r[0]) + n.y * (p[1] + q[1] + r[1] - 3 * middle);
      positions.push(...p, ...(out > 0 !== inward ? [...q, ...r] : [...r, ...q]));
    }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  const result = smoothSurface(geometry, crease);
  geometry.dispose();
  return d.add(result, material);
}

/** The edge of a [z, v] opening on the skin, split where it crosses section points and rings. */
export const aperture = (skin, side, loop, inset = 0) =>
  loop.flatMap(([s0, v0], n) => {
    const [s1, v1] = loop[(n + 1) % loop.length],
      ts = [0];
    for (let k = 1; k <= 6; k++) if ((v0 - k) * (v1 - k) < 0) ts.push((k - v0) / (v1 - v0));
    for (const r of skin.rings) if ((s0 - r.z) * (s1 - r.z) < 0) ts.push((r.z - s0) / (s1 - s0));
    return ts
      .sort((a, b) => a - b)
      .map((t) => skin.point(side, lerp(s0, s1, t), lerp(v0, v1, t), inset));
  });

/** The moulded reveal of a window seen from inside, from its edge `loop` on the skin. */
export function paneTrim(d, loop, material, { width = 0.028, inset = 0.022, lap = 0.006 } = {}) {
  const middle = [0, 1, 2].map((k) => loop.reduce((s, q) => s + q[k], 0) / loop.length);
  glassSurround(d, loop, material, {
    toward: [0, middle[1] - 0.1, middle[2] - 0.15],
    inset,
    lap,
    width,
  });
}

/** Plain lining along the skin from line `v0` to line `v1` (numbers, or functions of z) between
 * stations `from` and `to`; `across` takes it over the crown to the other side in one piece. */
export function liningStrip(
  d,
  skin,
  { from, to, v0 = 0, v1, n = 4, inset = 0.014, across = false, middle = 1.9, stations = [] },
  material,
) {
  const at = (v, z) => (typeof v === 'function' ? v(z) : v),
    zs = [from, ...skin.rings.map(({ z }) => z), ...stations, to]
      .filter((z) => z <= from && z >= to)
      .sort((a, b) => b - a)
      .filter((z, i, all) => i === 0 || all[i - 1] - z > 1e-4),
    // The section's own corners stay in the rows, so the trim never cuts across one.
    vs = (z) => steps(at(v0, z), at(v1, z), n);
  for (const side of across ? [1] : [-1, 1])
    surface(
      d,
      zs.map((z) => {
        const half = vs(z).map((v) => skin.point(side, z, v, inset));
        return across
          ? [
              ...half.toReversed(),
              ...vs(z)
                .slice(1)
                .map((v) => skin.point(-1, z, v, inset)),
            ]
          : half;
      }),
      material,
      { toward: (x, y) => [-x, middle - y, 0], crease: 60 },
    );
}

/** The hood over an instrument panel with `outline` [x, y] at station `z`: a padded lip toward the
 * crew, then a dark deck to the windscreen's foot at station `foot`, inside `wall(z, y)`. */
export function panelHood(
  d,
  skin,
  { outline, z, foot, wall, low, overhang = 0.045, thickness = 0.022, squeeze = 0.86, material },
) {
  const base = skin.section(foot, 0.012),
    // The deck meets the skin at the windscreen's lower corner, section point 2.
    corner = base[2][0];
  coaming(d, {
    outline,
    z,
    overhang: (_, y) => (y > low ? overhang : overhang * 0.4),
    thickness,
    material,
    middle: [0, low - 0.2],
    fit: ([x, y, zz]) => [Math.sign(x) * Math.min(Math.abs(x), wall(zz, y) - 0.003), y, zz],
    sill: (x, y) => {
      const side = Math.sign(x);
      if (y < low) return [side * (wall(z + 0.06, y) - 0.003), y, z + 0.06];
      const across = Math.min(Math.abs(x) * squeeze, corner);
      return [side * across, skin.roof(foot, across, 0.012), foot];
    },
  });
}

/** The divider behind the crew at `z`: veneer on both faces round an open doorway `half` wide
 * each side of the centreline up to `top`, its edge in `trim`. */
export function cabinDivider(
  d,
  skin,
  { z, floor, half, top, radius = 0.1, material, trim, inset = 0.012, thick = 0.028 },
) {
  const jamb = [
      [half, floor],
      ...steps(0, 1, 4).map((t) => {
        const a = (t * Math.PI) / 2;
        return [half - radius + radius * Math.cos(a), top - radius + radius * Math.sin(a)];
      }),
    ],
    opening = [...jamb, ...jamb.toReversed().map(([x, y]) => [-x, y])],
    vFloor = skin.toV(z, floor, inset),
    side = [vFloor, ...[4, 3, 2, 1].filter((k) => k < vFloor)].map((v) =>
      skin.point(1, z, v, inset),
    ),
    crown = skin.point(1, z, 0, inset),
    wall = [...side, crown, ...side.toReversed().map(([x, y]) => [-x, y])],
    face = (at) => [
      ...opening.map(([x, y]) => [x, y, at]),
      ...wall.toReversed().map(([x, y]) => [x, y, at]),
    ];
  sheet(d, face(z), material, [0, 0, 1]);
  sheet(d, face(z - thick), material, [0, 0, -1]);
  surface(
    d,
    [z + 0.004, z - thick - 0.004].map((at) => opening.map(([x, y]) => [x, y, at])),
    trim,
    { toward: (x, y) => [-x, (floor + top) / 2 - y, 0], crease: 40 },
  );
}

/** A curtain tied back beside a doorway: folds hanging from `top` to `bottom` at `x`, drawn in to
 * `waist` of their width where the tie holds them. */
export function tiedCurtain(d, { x, z, top, bottom, width = 0.16, waist = 0.45, tie }, material) {
  const height = (t) => lerp(top, bottom, t);
  surface(
    d,
    steps(0, 1, 7).map((t) => {
      const y = height(t),
        pinch = 1 - (1 - waist) * Math.exp(-(((y - tie) / 0.22) ** 2));
      return steps(0, 1, 14).map((u) => [
        x + (u - 0.5) * width * pinch,
        y,
        z + 0.014 * Math.sin(u * Math.PI * 7) * (0.5 + pinch / 2),
      ]);
    }),
    material,
    { toward: () => [0, 0, 1], crease: 80 },
  );
}

/** A passenger seat of an executive cabin: broad rounded cushions, a soft headrest and closed
 * armrests on a skirted base. Origin at the floor, facing +Z; about 850 triangles. */
export function clubSeat(d, { at, turned = false, width = 0.46, leather, trim }) {
  const facing = turned ? Math.PI : 0,
    put = (geometry, [x, y, z], material, lean = 0) => {
      const m = new T.Matrix4()
        .makeRotationY(facing)
        .setPosition(...at)
        .multiply(new T.Matrix4().makeTranslation(x, y, z))
        .multiply(new T.Matrix4().makeRotationX(lean));
      d.add(geometry.applyMatrix4(m), material);
    };
  const soft = { across: 4, along: 4 },
    bolstered = (u) => 0.018 * Math.pow(Math.abs(u), 3);
  put(
    cushion([width, 0.14, 0.52], { ...soft, radius: 0.045, shape: bolstered }),
    [0, 0.4, 0.02],
    leather,
    -0.07,
  );
  // The backrest is a cushion stood on its end: its top faces the sitter.
  put(
    cushion([width, 0.13, 0.62], { ...soft, radius: 0.05, shape: bolstered }),
    [0, 0.75, -0.27],
    leather,
    Math.PI / 2 - 0.16,
  );
  put(
    cushion([width * 0.72, 0.12, 0.18], { ...soft, radius: 0.045 }),
    [0, 1.11, -0.325],
    leather,
    Math.PI / 2 - 0.16,
  );
  for (const side of [-1, 1]) {
    put(
      roundedBox([0.065, 0.2, 0.42], 0.028, 1, 2),
      [side * (width / 2 + 0.03), 0.47, 0.0],
      leather,
    );
    put(
      roundedBox([0.05, 0.012, 0.3], 0.005, 1, 1),
      [side * (width / 2 + 0.03), 0.574, 0.03],
      trim,
    );
  }
  put(roundedBox([width * 0.86, 0.3, 0.4], 0.02, 1, 1), [0, 0.17, 0], trim);
}
