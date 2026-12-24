/** Cabin trim shared by the light aircraft with Garmin panels (Cessna 172S and 182T, Cirrus
 * SR22T, DA42, Baron G58, Bonanza G36): moulded and upholstered parts with real thickness, in
 * place of slabs and tubes. Model frame: +Y up, +Z forward, +X the pilot's left.
 *
 *  - `surface`        one smooth sheet through rows of points; everything below is made of these;
 *  - `coaming`        the padded glareshield lip round a panel, running on to the windscreen;
 *  - `glassSurround`  the moulded trim round a window or windscreen, seen from inside;
 *  - `wallPanel`      a side panel shaped by a depth function (armrest, bolster), `mapPocket`;
 *  - `headliner`      a ceiling from half profiles, mirrored;
 *  - `whiskyCompass`, `sunVisor`, `ventOutlet`, `breakers`, `rocker`, `panelScrews`, `knobs`.
 */
import '../../../worldgen/scripts/install-deterministic-math.mjs';
import { smoothSurface } from '../surface-normals.mjs';
import {
  bar,
  contour,
  lathe,
  loftUp,
  partPalette,
  place,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import { detailKit, group, mat, T } from './mesh-kit.mjs';

const vec = (p) => new T.Vector3(...p);
export const smoothstep = (a, b, v) => {
  const t = T.MathUtils.clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** A smooth sheet through `rows` of points (all the same length; an undefined point leaves a
 * gap). The sheet as a whole faces `toward`: a point, or a function of a face's middle giving a
 * direction. */
export function surface(d, rows, material, { toward, crease = 50, closed = false } = {}) {
  const faces = [],
    to = new T.Vector3();
  let facing = 0;
  const face = (...points) => {
    const [a, b, c] = points.map(vec);
    to.copy(a).add(b).add(c).divideScalar(3);
    if (typeof toward === 'function') to.set(...toward(to.x, to.y, to.z));
    else to.subVectors(vec(toward), to);
    const n = b.sub(a).cross(c.sub(a));
    if (n.lengthSq() < 1e-16) return;
    facing += n.dot(to.normalize());
    faces.push(points);
  };
  for (let i = 0; i < rows.length - 1; i++) {
    const n = rows[i].length;
    for (let j = 0; j < (closed ? n : n - 1); j++) {
      const p = rows[i][j],
        q = rows[i + 1][j],
        r = rows[i + 1][(j + 1) % n],
        s = rows[i][(j + 1) % n];
      if (!p || !q || !r || !s) continue;
      face(p, q, r);
      face(p, r, s);
    }
  }
  if (!faces.length) return undefined;
  const geometry = new T.BufferGeometry();
  geometry.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      faces.flatMap(([a, b, c]) => (facing >= 0 ? [...a, ...b, ...c] : [...a, ...c, ...b])),
      3,
    ),
  );
  const result = smoothSurface(geometry, crease);
  geometry.dispose();
  return d.add(result, material);
}

/** A panel's upper outline from the pilot's left foot over the arch to the right one, as
 * [x, y]: straight sides up from `base`, corners of radius `corner`, and a crown that rises
 * `arch` from the corners to the middle. */
export function archOutline({ half, base, top, corner = 0.12, arch = 0.02, taper = 0, n = 6 }) {
  const left = [[half - taper, base]],
    shoulder = top - arch;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * (Math.PI / 2);
    left.push([half - corner + corner * Math.cos(a), shoulder - corner + corner * Math.sin(a)]);
  }
  for (let i = 1; i < 4; i++) {
    const x = (half - corner) * (1 - i / 4),
      u = x / (half - corner);
    left.push([x, shoulder + arch * (1 - u * u)]);
  }
  return [...left, [0, top], ...left.toReversed().map(([x, y]) => [-x, y])];
}

/**
 * The padded lip of a glareshield round a panel's `outline` ([x, y] at station `z`, from the
 * pilot's left foot to the right one), overhanging the panel by `overhang(x, y)` toward the
 * pilot, then running forward to `sill(x, y)`, the foot of the windscreen or the wall. `fit`
 * keeps points inside the cabin wall.
 */
export function coaming(
  d,
  { outline, z, overhang = () => 0.05, thickness = 0.024, sill, fit = (p) => p, material, middle },
) {
  const inner = middle ?? [0, outline.reduce((s, [, y]) => s + y, 0) / outline.length];
  const columns = outline.map(([x, y], j) => {
    const [px, py] = outline[Math.max(0, j - 1)],
      [qx, qy] = outline[Math.min(outline.length - 1, j + 1)];
    let nx = -(qy - py),
      ny = qx - px;
    const l = Math.hypot(nx, ny) || 1;
    nx /= l;
    ny /= l;
    if (nx * (x - inner[0]) + ny * (y - inner[1]) < 0) [nx, ny] = [-nx, -ny];
    const o = overhang(x, y),
      t = thickness;
    const lip = [
      [-0.004, 0.004],
      [-0.004, -o],
      [t * 0.12, -o - t * 0.3],
      [t * 0.5, -o - t * 0.42],
      [t * 0.86, -o - t * 0.26],
      [t, -o + t * 0.2],
      [t, -o * 0.4],
    ].map(([out, dz]) => fit([x + nx * out, y + ny * out, z + dz]));
    return [...lip, sill(x + nx * t, y + ny * t)];
  });
  surface(
    d,
    columns[0].map((_, i) => columns.map((column) => column[i])),
    material,
    { toward: (x, y) => [x - inner[0], y - inner[1], 0] },
  );
}

/**
 * The moulded trim round a pane's edge, seen from inside: a lip off the glass, then a flat
 * band `width` wide standing `inset` inboard of the skin. `loop` is the pane's outline. The band
 * stands off along `normal` (a side window: [-side, 0, 0]) or toward the point `toward` (a
 * wrapped windscreen), which may be a function of the place on the pane (a domed side). `skip(i)` leaves out the side from point i to the next.
 */
export function glassSurround(
  d,
  loop,
  material,
  { normal, toward, inset = 0.016, lap = 0.007, width = 0.03, skip, open = false } = {},
) {
  const n = loop.length,
    p = loop.map(vec),
    inside = (q) => (typeof toward === 'function' ? toward(q) : toward),
    centre = p.reduce((s, q) => s.add(q), new T.Vector3()).divideScalar(n),
    frames = p.map((q, i) => {
      const before = open && i === 0 ? q : p[(i + n - 1) % n],
        after = open && i === n - 1 ? q : p[(i + 1) % n],
        t = after.clone().sub(before).normalize(),
        N = normal ? vec(normal) : vec(inside(q.toArray())).sub(q);
      N.addScaledVector(t, -N.dot(t)).normalize();
      return { q, N, A: t.clone().cross(N) };
    });
  // One side of the loop is away from the glass all the way round.
  const away = Math.sign(frames.reduce((s, { q, A }) => s + q.clone().sub(centre).dot(A), 0));
  const rows = frames.map(({ q, N, A }) =>
    [
      [-lap, 0.002],
      [-lap, inset * 0.62],
      [-lap * 0.3, inset],
      [width * 0.78, inset],
      [width, inset * 0.55],
    ].map(([out, up]) =>
      q
        .clone()
        .addScaledVector(A, out * away)
        .addScaledVector(N, up)
        .toArray(),
    ),
  );
  const runs = [];
  let run = [];
  const last = open ? n - 1 : n;
  for (let i = 0; i < last; i++) {
    if (skip?.(i)) {
      if (run.length) runs.push(run);
      run = [];
      continue;
    }
    if (!run.length) run.push(rows[i]);
    run.push(rows[(i + 1) % n]);
  }
  if (run.length) runs.push(run);
  const inward = normal
    ? () => normal
    : (x, y, z) => {
        const to = inside([x, y, z]);
        return [to[0] - x, to[1] - y, to[2] - z];
      };
  for (const piece of runs) surface(d, piece, material, { toward: inward, crease: 45 });
}

/**
 * A side panel standing off the wall by `depth(z, y)`: `wall(z, y)` is the skin's half width and
 * `inset` the space kept to it. `zs` runs along the cabin and `ys` (a list, or a function of z)
 * up it. `split` [index, material] gives the rows from that index up their own material.
 */
export function wallPanel(d, { side, wall, zs, ys, depth, inset = 0.012, material, split }) {
  const rows = zs.map((z) =>
    (typeof ys === 'function' ? ys(z) : ys).map((y) => {
      const w = wall(z, y);
      return w === undefined ? undefined : [side * (w - inset - depth(z, y)), y, z];
    }),
  );
  const toward = (x, y) => [-x, (1.2 - y) * 0.02, 0];
  if (!split) return surface(d, rows, material, { toward });
  surface(
    d,
    rows.map((r) => r.slice(0, split[0] + 1)),
    material,
    { toward },
  );
  return surface(
    d,
    rows.map((r) => r.slice(split[0])),
    split[1],
    { toward },
  );
}

/** The usual moulded side panel's depth: a rounded rim round the panel's edges and an armrest,
 * flat on top and falling away below, `reach` deep between stations `from` and `to`. */
export function armrestDepth({ base = 0.016, front, back, bottom, top, armrest }) {
  const { y: at, from, to, reach = 0.05, drop = 0.13 } = armrest;
  return (z, y) => {
    const low = typeof bottom === 'function' ? bottom(z) : bottom,
      high = typeof top === 'function' ? top(z) : top,
      edge = Math.min(front - z, z - back, y - low, high - y),
      rim = base * Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, Math.max(0, edge) / 0.016)) ** 2));
    const along = smoothstep(from, from + 0.07, z) * (1 - smoothstep(to - 0.07, to, z)),
      up =
        y > at
          ? 1 - smoothstep(at, at + 0.007, y)
          : 1 -
            0.85 * smoothstep(0.035, drop, at - y) -
            0.15 * smoothstep(drop, drop + 0.02, at - y);
    return rim + reach * along * Math.max(0, up);
  };
}
/** Heights up a panel with an armrest at `at`, dense where the armrest turns. */
export const armrestRows =
  (at, drop = 0.13) =>
  (bottom, top) =>
    [
      bottom,
      bottom + 0.005,
      bottom + 0.016,
      (bottom + at - drop) / 2,
      at - drop,
      at - drop * 0.72,
      at - drop * 0.45,
      at - 0.03,
      at - 0.004,
      at,
      at + 0.004,
      at + 0.008,
      (at + top) / 2,
      top - 0.016,
      top - 0.005,
      top,
    ].sort((a, b) => a - b);
/** Stations along a panel from `front` to `back`, dense at its ends and wherever `marks` are. */
export const panelStations = (front, back, marks = [], step = 0.13) => {
  const list = [front, front - 0.005, front - 0.016, back + 0.016, back + 0.005, back, ...marks],
    n = Math.max(1, Math.round((front - back) / step));
  for (let i = 1; i < n; i++) list.push(front + ((back - front) * i) / n);
  return list.sort((a, b) => b - a).filter((z, i, all) => i === 0 || all[i - 1] - z > 0.0025);
};

/** A stitched map pocket on a side panel: a flap bulging `bulge` at its open top. */
export function mapPocket(
  d,
  { side, wall, front, back, bottom, top, bulge = 0.035, inset, material, dark },
) {
  const n = 8,
    m = 5,
    at = (z, y, out) => [side * (wall(z, y) - inset - out), y, z],
    shape = (u, v) =>
      0.003 + bulge * Math.pow(1 - Math.pow(Math.abs(2 * u - 1), 3), 0.6) * Math.pow(v, 1.4);
  const row = (v, extra = 0) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n,
        dip = v === 1 ? -0.012 * Math.sin(Math.PI * u) : 0;
      return at(front + (back - front) * u, bottom + (top - bottom) * v + dip, shape(u, v) + extra);
    });
  const flap = Array.from({ length: m + 1 }, (_, j) => row(j / m));
  // The hem folds back into the pocket, where it is dark.
  flap.push(row(1, -0.005));
  surface(d, flap, material, { toward: (x) => [-x, 0.05, 0] });
  surface(
    d,
    [
      row(1, -0.005).map(([x, y, z]) => [x, y - 0.004, z]),
      row(1).map(([, y, z]) => at(z, y - 0.004, 0.002)),
    ],
    dark,
    { toward: (x) => [-x * 0.3, 1, 0] },
  );
}

/** A ceiling through `stations`, each { z, half } with `half` a list of [x, y] from the crown
 * (x = 0) out to the pilot's left wall; the right side mirrors it. */
export function headliner(d, stations, material) {
  surface(
    d,
    stations.map(({ z, half }) => [
      ...half.toReversed().map(([x, y]) => [x, y, z]),
      ...half.slice(half[0][0] === 0 ? 1 : 0).map(([x, y]) => [-x, y, z]),
    ]),
    material,
    { toward: (x) => [-x * 0.6, -1, 0], crease: 60 },
  );
}

/** A light aircraft's wet compass: a small black case hung from a bracket at the top of the
 * windscreen, its card behind a square window. `at` is the middle of the window; `mount` the
 * point its bracket reaches. */
export function whiskyCompass(
  parent,
  prefix,
  instruments,
  { at, size = 0.026, mount, source = 'trueHeading', bracket },
) {
  const frame = group(parent, `${prefix}-compass`, at),
    d = detailKit(frame, `${prefix}-compass-fixed`),
    r = size * 0.92,
    drum = group(frame, `${prefix}-compass-drum`, [0, 0, r + 0.004]),
    dd = detailKit(drum, drum.name),
    shell = mat(`${prefix}-compass-case`, '#1a1d1f', { roughness: 0.6 }),
    { ink, black, amber } = instruments;
  // The card: a drum with ticks and figures, printed as flat bars.
  dd.add(new T.CylinderGeometry(r, r, size * 0.78, 36), black);
  for (let deg = 0; deg < 360; deg += 10) {
    const a = (deg * Math.PI) / 180,
      long = deg % 30 === 0;
    dd.add(
      place(
        new T.PlaneGeometry(0.0009, size * (long ? 0.18 : 0.12)).rotateY(Math.PI),
        [-Math.sin(a) * (r + 0.0004), size * (long ? 0.24 : 0.27), -Math.cos(a) * (r + 0.0004)],
        [0, a, 0],
      ),
      ink,
    );
    if (long)
      dd.text(
        deg % 90 ? String(deg / 10) : ['N', 'E', 'S', 'W'][deg / 90],
        [-Math.sin(a) * (r + 0.0005), -size * 0.1, -Math.cos(a) * (r + 0.0005)],
        size * 0.3,
        Math.PI + a,
        ink,
        'dial',
      );
  }
  dd.finish();
  // Case: a round-cornered box open at the window, deepest at the middle.
  const w = size * 1.12,
    h = size * 1.05,
    ring = (k, z) => contour(0, 0, w * k, h * k, 24, 3.4).map(([x, y]) => [x, y, z]),
    hole = contour(0, 0, w * 0.74, h * 0.42, 24, 5).map(([x, y]) => [x, y, -0.0015]);
  surface(
    d,
    [ring(1, 0.0), ring(1.02, 0.004), ring(1, r * 1.7), ring(0.72, r * 2.25), ring(0.05, r * 2.4)],
    shell,
    {
      toward: (x, y, z) => [x, y, z > r * 1.8 ? 0.02 : 0],
      closed: true,
    },
  );
  surface(d, [ring(1, 0), hole, hole.map(([x, y]) => [x, y, r * 0.5])], shell, {
    toward: (x, y, z) => (z > 0.0005 ? [-x, -y, 0] : [0, 0, -1]),
    closed: true,
    crease: 30,
  });
  d.add(new T.PlaneGeometry(0.0009, size * 0.8).rotateY(Math.PI), amber, [0, 0, 0.0012]);
  // The correction card in its holder under the case.
  d.add(
    place(roundedBox([size * 1.5, size * 0.42, 0.0025], 0.001), [0, -h - size * 0.24, 0.002]),
    shell,
  );
  d.add(new T.PlaneGeometry(size * 1.34, size * 0.3).rotateY(Math.PI), ink, [
    0,
    -h - size * 0.24,
    0.0004,
  ]);
  if (mount) {
    const to = mount.map((v, i) => v - at[i]);
    d.add(bar([0, h * 0.8, r], to, size * 0.2, 10, size * 0.3), bracket ?? shell);
  }
  d.finish();
  instruments.bindings.push({
    node: drum.name,
    source,
    property: 'rotation',
    axis: 'y',
    scale: -1,
    period: 2 * Math.PI,
    responseSeconds: 0.15,
  });
  return frame;
}

/** A padded sun visor `size` [across, deep] from its hinge rod at `at`, turned by `rotation`
 * (at rest it hangs along -Z from the rod). */
export function sunVisor(d, { at, size = [0.34, 0.13], rotation = [0, 0, 0], material, metal }) {
  const [w, h] = size,
    put = (geometry) => place(geometry, at, rotation);
  d.add(
    put(
      place(
        roundedBox([w, h, 0.011], 0.005, 1, 4),
        [0, -0.004, -h / 2 - 0.006],
        [Math.PI / 2, 0, 0],
      ),
    ),
    material,
  );
  d.add(put(bar([-w * 0.56, 0, 0], [w * 0.56, 0, 0], 0.0045, 8)), metal);
  for (const s of [-1, 1])
    d.add(
      put(place(roundedBox([0.02, 0.012, 0.024], 0.004, 1, 1), [s * w * 0.53, 0.006, 0])),
      metal,
    );
}

/** A round fresh-air outlet facing -Z, turned by `rotation`: a trim ring, a swivelling ball and
 * its vanes. About 230 triangles. */
export function ventOutlet(d, { at, radius = 0.032, rotation = [0, 0, 0], ring, ball, vane }) {
  const r = radius,
    put = (geometry) => place(geometry, at, rotation);
  d.add(
    put(
      lathe(
        [
          [r * 1.06, 0],
          [r * 1.04, r * 0.1],
          [r * 0.94, r * 0.2],
          [r * 0.84, r * 0.16],
          [r * 0.8, -r * 0.05],
        ],
        20,
      ).rotateX(-Math.PI / 2),
    ),
    ring,
  );
  d.add(
    put(
      lathe(
        [
          [r * 0.82, -r * 0.02],
          [r * 0.62, r * 0.18],
          [r * 0.52, r * 0.2],
          [r * 0.5, r * 0.02],
          [0, r * 0.02],
        ],
        18,
      ).rotateX(-Math.PI / 2),
    ),
    ball,
  );
  for (const k of [-1, 0, 1])
    d.add(
      put(
        place(new T.BoxGeometry(r * 0.98 * (k ? 0.86 : 1), r * 0.07, r * 0.2), [
          0,
          k * r * 0.27,
          -r * 0.1,
        ]),
      ),
      vane ?? ring,
    );
}

/** Push-pull circuit breakers at `points` [x, y] on a panel facing -Z at `z`: a collar, a black
 * button and its white figure. 34 triangles each. */
export function breakers(d, points, z, { collar, button, ink, radius = 0.0048 }) {
  for (const [x, y] of points) {
    d.add(new T.CircleGeometry(radius * 1.35, 8).rotateY(Math.PI), collar, [x, y, z - 0.0008]);
    d.add(new T.CylinderGeometry(radius, radius, 0.007, 8, 1, true).rotateX(Math.PI / 2), button, [
      x,
      y,
      z - 0.0035,
    ]);
    d.add(new T.CircleGeometry(radius, 8).rotateY(Math.PI), button, [x, y, z - 0.007]);
    d.add(new T.PlaneGeometry(radius * 0.9, radius * 0.45).rotateY(Math.PI), ink, [
      x,
      y,
      z - 0.0074,
    ]);
  }
}

/** A rocker switch facing -Z in its dark surround, `size` [w, h]. */
export function rocker(
  d,
  { at: [x, y, z], size: [w, h] = [0.02, 0.036], colour, frame, tip = 0.2 },
) {
  d.add(place(roundedBox([w * 1.35, h * 1.18, 0.004], 0.0015, 1, 1), [x, y, z - 0.001]), frame);
  d.add(place(roundedBox([w, h, 0.009], 0.002, 1, 1), [x, y, z - 0.006], [tip, 0, 0]), colour);
}

/** Domed panel screws at `points` [x, y], on a face at `z` toward the pilot. */
export function panelScrews(d, points, z, material, radius = 0.0042) {
  for (const [x, y] of points)
    d.add(new T.ConeGeometry(radius, 0.0016, 7, 1, true).rotateX(-Math.PI / 2), material, [
      x,
      y,
      z - 0.0008,
    ]);
}

/** Black rotary knobs with a pointer line, at `points` [x, y]. */
export function rotaryKnobs(d, points, z, { knob, ink, radius = 0.011, height = 0.014 }) {
  for (const [x, y] of points) {
    d.add(
      place(new T.CylinderGeometry(radius * 0.84, radius, height, 14).rotateX(-Math.PI / 2), [
        x,
        y,
        z - height / 2,
      ]),
      knob,
    );
    d.add(new T.PlaneGeometry(0.0014, radius * 0.8).rotateY(Math.PI), ink, [
      x,
      y + radius * 0.4,
      z - height - 0.0004,
    ]);
  }
}

/** Toggle switches at `points` [x, y]: a bushing and a bat handle tipped up. */
export function toggles(d, points, z, { metal, length = 0.016, tip = 0.4 }) {
  for (const [x, y] of points) {
    d.add(new T.CylinderGeometry(0.0055, 0.006, 0.005, 6).rotateX(-Math.PI / 2), metal, [
      x,
      y,
      z - 0.0025,
    ]);
    d.add(
      bar(
        [x, y, z - 0.004],
        [x, y + Math.sin(tip) * length, z - 0.004 - Math.cos(tip) * length],
        0.0017,
        6,
        0.0029,
      ),
      metal,
    );
  }
}

/** The audio panel between two Garmin displays (GMA 1347): two rows of keys and two knobs. */
export function audioPanel(d, { at: [x, y, z], colour, key, ink, warn, height = 0.19558 }) {
  d.add(place(roundedBox([0.03302, height, 0.012], 0.002, 1, 1), [x, y, z - 0.006]), colour);
  const top = height / 2 - 0.012;
  for (let i = 0; i < 11; i++)
    for (const s of [-1, 1]) {
      const kx = x + s * 0.0072,
        ky = y + top - i * 0.0124;
      d.add(new T.BoxGeometry(0.0108, 0.0068, 0.003), key, [kx, ky, z - 0.0132]);
      d.add(new T.PlaneGeometry(0.0058, 0.0012).rotateY(Math.PI), ink, [kx, ky, z - 0.0151]);
    }
  rotaryKnobs(d, [[x, y - height / 2 + 0.034]], z - 0.012, { knob: key, ink, radius: 0.009 });
  // The red display-reversion button.
  d.add(new T.CylinderGeometry(0.0055, 0.006, 0.005, 12).rotateX(-Math.PI / 2), warn, [
    x,
    y - height / 2 + 0.012,
    z - 0.0145,
  ]);
}

/** A console from its side view: `profile` is [z, y] points round its outline, `width` across,
 * centred on `x`, its edges rounded by `bevel`. */
export function consoleBlock(d, { profile, x = 0, width, bevel = 0.008, material }) {
  const shape = new T.Shape(profile.map(([z, y]) => new T.Vector2(z, y))),
    geometry = new T.ExtrudeGeometry(shape, {
      depth: width - 2 * bevel,
      steps: 1,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelOffset: -bevel,
      bevelSegments: 2,
      curveSegments: 1,
    });
  // Drawn in (z, y) and extruded along x.
  geometry.rotateY(-Math.PI / 2).translate(x + width / 2 - bevel, 0, 0);
  geometry.deleteAttribute('uv');
  const result = smoothSurface(geometry, 40);
  geometry.dispose();
  return d.add(result, material);
}

/** A ridged trim wheel standing in a console, turning about X. */
export function trimWheel(d, { at: [x, y, z], radius = 0.07, width = 0.02, material, mark }) {
  const teeth = 28,
    rim = (r) =>
      Array.from({ length: teeth * 2 }, (_, i) => {
        const a = (i / (teeth * 2)) * Math.PI * 2,
          k = i % 2 ? r : r * 0.965;
        return [Math.cos(a) * k, Math.sin(a) * k];
      }),
    rows = [
      [-width / 2, radius * 0.9],
      [-width / 2 + 0.002, radius],
      [width / 2 - 0.002, radius],
      [width / 2, radius * 0.9],
    ].map(([dx, r]) => rim(r).map(([a, b]) => [x + dx, y + a, z + b]));
  surface(d, rows, material, {
    toward: (_, yy, zz) => [0, yy - y, zz - z],
    closed: true,
    crease: 25,
  });
  for (const s of [-1, 1])
    d.add(new T.CircleGeometry(radius * 0.9, 24).rotateY((s * Math.PI) / 2), material, [
      x + (s * width) / 2,
      y,
      z,
    ]);
  if (mark)
    d.add(new T.BoxGeometry(width * 0.5, 0.0012, 0.004), mark, [
      x,
      y + radius * 0.5,
      z - radius * 0.87,
    ]);
}

/** The control wheel of the restart Cessnas (172S, 182T), from the two panel photographs: a
 * broad flat-bottomed U whose horns lean inward to square switch heads, a padded hub standing in
 * the middle with its oval badge. Origin at the hub, facing -Z, `column` running forward. */
export function cessnaYoke(d, { width = 0.245, column = 0, columnRadius = 0.0125, badge } = {}) {
  const P = partPalette(),
    half = width / 2;
  for (const s of [-1, 1]) {
    d.add(
      place(
        tube(
          [
            [0, -0.056, 0],
            [s * (half - 0.032), -0.056, -0.004],
            [s * (half - 0.006), -0.044, -0.008],
            [s * half, -0.02, -0.01],
            [s * (half - 0.014), 0.05, -0.012],
            [s * (half - 0.031), 0.1, -0.012],
          ],
          0.0148,
          12,
        ),
        [0, 0, 0],
        [0, 0, 0],
        [1, 1, 1.15],
      ),
      P.grip,
    );
    // Switch head: chamfered toward the pilot, its keys on the face.
    d.add(
      place(
        roundedBox([0.036, 0.034, 0.044], 0.008, 1, 2),
        [s * (half - 0.034), 0.107, -0.016],
        [0.3, 0, s * 0.2],
      ),
      P.grip,
    );
    d.add(
      place(
        roundedBox([0.013, 0.015, 0.006], 0.002),
        [s * (half - 0.034), 0.107, -0.041],
        [0.3, 0, s * 0.2],
      ),
      s > 0 ? P.red : P.black,
    );
  }
  const pad = (y, rx, rz) => ({ y, points: contour(0, -0.004, rx, rz, 18, 3.4) });
  d.add(
    loftUp([
      pad(-0.074, 0.034, 0.016),
      pad(-0.068, 0.046, 0.022),
      pad(-0.03, 0.052, 0.026),
      pad(0.045, 0.043, 0.025),
      pad(0.062, 0.038, 0.02),
      pad(0.066, 0.03, 0.014),
    ]),
    P.black,
  );
  d.add(
    place(new T.TorusGeometry(0.021, 0.0026, 5, 22), [0, -0.034, -0.03], [0, 0, 0], [1, 0.72, 1]),
    badge ?? P.alloy,
  );
  if (column > 0) d.add(bar([0, 0, 0.015], [0, 0, column], columnRadius, 14), P.alloy);
}

/** Values read off between `points` [at, value] given in rising order of `at`. */
export const graph = (points) => (at) => {
  if (at <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++)
    if (at <= points[i][0]) {
      const [a, u] = points[i - 1],
        [b, v] = points[i];
      return u + ((v - u) * (at - a)) / (b - a);
    }
  return points.at(-1)[1];
};

/** One headliner station under a rounded roof: along the skin's crown `top(x)` out to the wall
 * `wall(y)`, then down to the window tops at `low`. */
export function roofStation(z, { top, wall, low }) {
  const w = wall(low);
  return {
    z,
    half: [
      ...[0, 0.3, 0.55, 0.74, 0.86, 0.94].map((k) => [k * w, Math.max(low, top(k * w))]),
      [w, low + 0.012],
      [w, low],
    ].map(([x, y]) => [Math.min(x, wall(y)), y]),
  };
}
