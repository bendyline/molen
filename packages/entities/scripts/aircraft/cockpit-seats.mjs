/** Crew and passenger seats: upholstered cushions with real thickness and shape, on the frame,
 * shell or rails each kind of aircraft uses, with belts that lie on them.
 *
 * `crewSeat(d, style, options)` draws one seat into a detail kit. Frame: the origin is the
 * seat reference point, where the top of the cushion meets the backrest on the centreline; +Y
 * up, +Z forward, +X the occupant's left. A pilot's eye stands about 0.78 m above it (0.8 m in a
 * reclined fighter seat), so it can be placed from the eye. Styles:
 *
 *  - 'airline'  flight-deck seat: bolstered cushions, lumbar and headrest, folding armrests,
 *               a pedestal on floor tracks, five-point harness;
 *  - 'light'    light aircraft: stitched cushions, headrest on posts, tubular frame on rails,
 *               lap belt and one shoulder strap;
 *  - 'bench'    light aircraft rear bench for `places` people;
 *  - 'bucket'   light helicopter: thin cushions in a moulded shell, four-point harness;
 *  - 'armoured' military helicopter: a deep armoured bucket with side wings on struts;
 *  - 'vintage'  pressed-metal pan with loose cushions on a tube frame, lap belt;
 *  - 'aces'     ACES II: side ejection handles, headbox with the drogue and pitot horns;
 *  - 'martin'   Martin-Baker (NACES, Mk 10, Mk 16): twin gun rails, a loop handle between the
 *               thighs, a rounded parachute headbox;
 *  - 'zvezda'   K-36: a broad headrest, arm paddles, twin loop handles.
 *
 * Options: `width`, `depth`, `back` (backrest height), `recline` radians, `floor` (metres from
 * the origin down to what the seat stands on), `rake` of the cushion, `armrests` ('both',
 * 'left', 'right', 'none'), `places`, `headrest` false to leave it off, and `palette`
 * { cushion, trim, shell, metal, strap, buckle, handle, pad }. About 700 to 1,900 triangles.
 */
import '../../../worldgen/scripts/install-deterministic-math.mjs';
import { smoothSurface } from '../surface-normals.mjs';
import { bar, batch, emit, place, roundedBox, tube } from './cockpit-parts.mjs';
import { mat, T } from './mesh-kit.mjs';

/** Frames and shells are seen in passing: one chamfer on their edges is enough. */
const rounded = (size, radius) => roundedBox(size, radius, 1, 1);

let shared;
function seatPalette(overrides = {}) {
  shared ??= {
    cushion: mat('seat-cushion', '#4a4f52', { roughness: 0.92 }),
    trim: mat('seat-trim', '#383c3f', { roughness: 0.9 }),
    shell: mat('seat-shell', '#565c5f', { roughness: 0.7 }),
    metal: mat('seat-metal', '#8d9596', { metalness: 0.6, roughness: 0.42 }),
    strap: mat('seat-strap', '#6b6c5e', { roughness: 0.95 }),
    buckle: mat('seat-buckle', '#a9b0af', { metalness: 0.7, roughness: 0.35 }),
    handle: mat('seat-handle', '#e0b52a', { roughness: 0.55 }),
    pad: mat('seat-pad', '#2c3033', { roughness: 0.92 }),
  };
  return { ...shared, ...overrides };
}

/**
 * An upholstered block: `size` [across, thick, long], rounded by `radius`, lying flat with its
 * worked face up. `shape(u, v)` lifts that face, u and v from -1 to 1 across and along.
 */
export function cushion([w, h, l], { radius = 0.03, shape = () => 0, across = 8, along = 7 } = {}) {
  const geometry = new T.BoxGeometry(w, h, l, across, 2, along),
    p = geometry.getAttribute('position'),
    r = Math.min(radius, h / 2 - 1e-4, w / 2 - 1e-4, l / 2 - 1e-4),
    point = new T.Vector3(),
    core = new T.Vector3();
  // Gather the outer rows toward the edges, where the rounding is.
  const gather = (v, half) => half * Math.sign(v) * Math.pow(Math.abs(v / half), 0.8);
  for (let i = 0; i < p.count; i++) {
    point.set(gather(p.getX(i), w / 2), p.getY(i), gather(p.getZ(i), l / 2));
    const top = p.getY(i) > 0,
      u = (2 * point.x) / w,
      v = (2 * point.z) / l;
    core.set(
      T.MathUtils.clamp(point.x, -w / 2 + r, w / 2 - r),
      T.MathUtils.clamp(point.y, -h / 2 + r, h / 2 - r),
      T.MathUtils.clamp(point.z, -l / 2 + r, l / 2 - r),
    );
    point.sub(core);
    if (point.lengthSq() > 1e-12) point.setLength(r);
    point.add(core);
    if (top) point.y += shape(u, v);
    p.setXYZ(i, point.x, point.y, point.z);
  }
  geometry.deleteAttribute('uv');
  const result = smoothSurface(geometry, 65);
  geometry.dispose();
  return result;
}
const smooth = (a, b, v) => {
  const t = T.MathUtils.clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
/** Side bolsters, a hollow to sit in, and stitched channels across. */
const seated =
  ({ bolster = 0.02, hollow = 0.012, droop = 0.012, channels = 0 } = {}) =>
  (u, v) =>
    bolster * smooth(0.55, 0.92, Math.abs(u)) -
    hollow * (1 - Math.abs(u) ** 2) * (1 - v * v * 0.5) -
    droop * smooth(0.4, 1, v) -
    (channels && Math.abs(u) < 0.62
      ? 0.004 * (Math.cos(u * Math.PI * channels) > 0.55 ? 1 : 0)
      : 0);

/** A flat strap along a polyline, `width` wide, lying on whatever is under `up`. */
export function strap(points, width, up = [0, 1, 0], thick = 0.004, segments = undefined) {
  const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      false,
      'centripetal',
    ),
    n = segments ?? Math.max(4, Math.round(points.length * 1.7)),
    face = new T.Vector3(...up),
    positions = [],
    index = [];
  const tangent = new T.Vector3(),
    side = new T.Vector3(),
    lift = new T.Vector3(),
    at = new T.Vector3();
  for (let i = 0; i <= n; i++) {
    curve.getPoint(i / n, at);
    curve.getTangent(i / n, tangent);
    side.crossVectors(tangent, face).setLength(width / 2);
    lift.crossVectors(side, tangent).setLength(thick);
    for (const [s, k] of [
      [-1, 0],
      [-0.9, 1],
      [0.9, 1],
      [1, 0],
    ])
      positions.push(
        at.x + side.x * s + lift.x * k,
        at.y + side.y * s + lift.y * k,
        at.z + side.z * s + lift.z * k,
      );
    if (i === n) break;
    for (let k = 0; k < 3; k++) {
      const a = i * 4 + k,
        b = a + 1,
        c = a + 4,
        e = a + 5;
      index.push(a, b, c, b, e, c);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  // Whichever way the strip was wound, it faces `up`.
  const normal = geometry.getAttribute('normal');
  let faces = 0;
  for (let i = 0; i < normal.count; i++)
    faces += normal.getX(i) * up[0] + normal.getY(i) * up[1] + normal.getZ(i) * up[2];
  if (faces < 0) {
    for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
    geometry.setIndex(index);
    geometry.computeVertexNormals();
  }
  return geometry;
}

const STYLES = {
  airline: { width: 0.47, depth: 0.46, back: 0.66, recline: 0.16, rake: 0.08, floor: 0.42 },
  light: { width: 0.45, depth: 0.46, back: 0.56, recline: 0.2, rake: 0.12, floor: 0.3 },
  bench: { width: 0.44, depth: 0.45, back: 0.54, recline: 0.2, rake: 0.1, floor: 0.28 },
  bucket: { width: 0.44, depth: 0.44, back: 0.62, recline: 0.16, rake: 0.09, floor: 0.32 },
  armoured: { width: 0.46, depth: 0.45, back: 0.74, recline: 0.13, rake: 0.08, floor: 0.38 },
  vintage: { width: 0.44, depth: 0.42, back: 0.5, recline: 0.16, rake: 0.08, floor: 0.34 },
  aces: { width: 0.44, depth: 0.42, back: 0.7, recline: 0.26, rake: 0.12, floor: 0.34 },
  martin: { width: 0.42, depth: 0.42, back: 0.68, recline: 0.33, rake: 0.14, floor: 0.34 },
  zvezda: { width: 0.45, depth: 0.42, back: 0.7, recline: 0.3, rake: 0.12, floor: 0.34 },
};

/** The size a style is drawn at, for fitting it to a cockpit. */
export const seatSize = (style) => ({ ...STYLES[style] });

/** Draw one seat into `d` at `at` (its reference point), turned by `rotation`. */
export function crewSeat(d, style, { at = [0, 0, 0], rotation, palette, ...given } = {}) {
  const base = STYLES[style];
  if (!base) throw Error(`Unknown seat style: ${style}`);
  const o = { ...base, armrests: 'both', headrest: true, places: 1, harness: true, ...given },
    P = seatPalette(palette),
    { map, add } = batch(),
    ejects = ['aces', 'martin', 'zvezda'].includes(style),
    span = style === 'bench' ? o.width * o.places + 0.02 * (o.places - 1) : o.width;
  // Everything on the backrest is built upright on the reference point, then leans back.
  const lean = (geometry) => place(geometry, [0, 0, 0], [-o.recline, 0, 0]),
    tilt = (geometry) => place(geometry, [0, 0, 0], [-o.rake, 0, 0]),
    onBack = (x, y, z) => {
      const c = Math.cos(o.recline),
        s = Math.sin(o.recline);
      return [x, y * c + z * s, z * c - y * s];
    },
    onSeat = (x, y, z) => {
      const c = Math.cos(o.rake),
        s = Math.sin(o.rake);
      return [x, y * c + z * s, z * c - y * s];
    };
  const thin = ejects || style === 'bucket' || style === 'armoured',
    pan = thin ? 0.075 : style === 'vintage' ? 0.09 : 0.12,
    pad = thin ? 0.06 : style === 'vintage' ? 0.075 : 0.105;
  const places = style === 'bench' ? o.places : 1,
    soft = { seat: [], back: [] };
  for (let k = 0; k < places; k++) {
    const x = (k - (places - 1) / 2) * (o.width + 0.02),
      w = o.width - (thin ? 0.05 : 0);
    // The cushions run into each other behind the reference point, so no daylight shows there.
    soft.seat.push(
      tilt(
        place(
          cushion([w, pan, o.depth + 0.045], {
            radius: thin ? 0.022 : 0.036,
            shape: seated({
              bolster: thin ? 0.008 : 0.022,
              hollow: thin ? 0.006 : 0.012,
              channels: style === 'light' || style === 'bench' ? 5 : 0,
            }),
          }),
          [x, -pan / 2, o.depth / 2 - 0.0325],
        ),
      ),
    );
    soft.back.push(
      lean(
        place(
          cushion([w, pad, o.back + 0.03], {
            radius: thin ? 0.022 : 0.034,
            across: 8,
            along: 8,
            shape: (u, v) =>
              seated({
                bolster: thin ? 0.008 : 0.024,
                hollow: 0.012,
                droop: 0,
                channels: style === 'light' || style === 'bench' ? 5 : 0,
              })(u, v) +
              // Lumbar support a third of the way up.
              0.014 * Math.exp(-(((v - 0.42) / 0.3) ** 2)) * (1 - u * u),
          }),
          [x, o.back / 2 - 0.005, -pad / 2],
          [Math.PI / 2, 0, 0],
        ),
      ),
    );
    add(P.cushion, soft.seat[k], soft.back[k]);
    if (o.headrest && ['airline', 'light', 'bench'].includes(style)) {
      const high = style === 'airline' ? 0.17 : 0.15,
        y = o.back + (style === 'airline' ? 0.045 : 0.06) + high / 2;
      add(
        P.cushion,
        lean(
          place(
            cushion([o.width * (style === 'airline' ? 0.62 : 0.56), 0.085, high], {
              radius: 0.032,
              across: 6,
              along: 4,
              shape: (u) => 0.012 * u * u,
            }),
            [x, y, -0.05],
            [Math.PI / 2, 0, 0],
          ),
        ),
      );
      for (const s of [-1, 1])
        add(
          P.metal,
          lean(bar([x + s * 0.055, o.back - 0.02, -0.055], [x + s * 0.055, y, -0.055], 0.0065, 8)),
        );
    }
  }

  // What holds the cushions.
  const under = -pan - 0.012;
  if (style === 'airline') {
    add(
      P.shell,
      lean(
        place(rounded([o.width + 0.03, o.back + 0.02, 0.035], 0.016), [
          0,
          o.back / 2,
          -pad - 0.012,
        ]),
      ),
      tilt(
        place(rounded([o.width + 0.02, 0.04, o.depth + 0.02], 0.014), [
          0,
          under - 0.01,
          o.depth / 2 - 0.02,
        ]),
      ),
    );
    const drop = o.floor + under - 0.03;
    add(
      P.trim,
      place(rounded([o.width * 0.62, drop, o.depth * 0.6], 0.02), [
        0,
        -o.floor + drop / 2,
        o.depth * 0.42,
      ]),
      place(rounded([o.width * 0.86, 0.05, o.depth * 0.96], 0.014), [
        0,
        -o.floor + 0.035,
        o.depth * 0.42,
      ]),
    );
    for (const s of [-1, 1]) {
      add(
        P.metal,
        place(rounded([0.03, 0.018, 0.82], 0.004), [
          s * o.width * 0.34,
          -o.floor + 0.009,
          o.depth * 0.42,
        ]),
      );
      // Recline and height levers on the seat pan's front corners.
      add(
        P.pad,
        tilt(
          place(rounded([0.022, 0.018, 0.07], 0.007), [
            s * (o.width / 2 - 0.06),
            under - 0.02,
            o.depth - 0.015,
          ]),
        ),
      );
    }
    if (o.armrests !== 'none')
      for (const s of [-1, 1]) {
        if (o.armrests === 'left' && s < 0) continue;
        if (o.armrests === 'right' && s > 0) continue;
        const x = s * (o.width / 2 + 0.045),
          hinge = onBack(x, 0.235, -0.05);
        add(
          P.pad,
          place(cushion([0.062, 0.05, 0.32], { radius: 0.02, across: 3, along: 5 }), [
            x,
            hinge[1] + 0.005,
            hinge[2] + 0.16,
          ]),
        );
        add(
          P.shell,
          place(rounded([0.03, 0.03, 0.27], 0.01), [x, hinge[1] - 0.028, hinge[2] + 0.14]),
          lean(place(rounded([0.03, 0.3, 0.05], 0.012), [x - s * 0.015, 0.13, -0.08])),
        );
      }
  } else if (style === 'light' || style === 'bench') {
    add(
      P.trim,
      lean(
        place(rounded([span - 0.01, o.back - 0.01, 0.03], 0.013), [0, o.back / 2, -pad - 0.005]),
      ),
      tilt(
        place(rounded([span - 0.02, 0.026, o.depth - 0.02], 0.01), [0, under, o.depth / 2 - 0.02]),
      ),
    );
    if (style === 'bench')
      add(
        P.trim,
        place(rounded([span - 0.02, o.floor + under, o.depth * 0.8], 0.02), [
          0,
          (under - o.floor) / 2,
          o.depth * 0.42,
        ]),
      );
    else
      for (const s of [-1, 1]) {
        const x = s * (o.width / 2 - 0.05),
          rail = -o.floor + 0.022;
        add(
          P.metal,
          tube(
            [
              onSeat(x, under - 0.008, 0.02),
              [x, rail, 0.0],
              [x, rail, o.depth * 0.86],
              onSeat(x, under - 0.008, o.depth - 0.07),
            ],
            0.0095,
            8,
          ),
          place(rounded([0.024, 0.02, 0.86], 0.004), [x, -o.floor + 0.01, o.depth * 0.42]),
        );
      }
  } else if (style === 'bucket' || style === 'armoured') {
    const wings = style === 'armoured' ? 0.17 : 0.075,
      thick = style === 'armoured' ? 0.024 : 0.012,
      half = o.width / 2 + thick / 2,
      high = style === 'armoured' ? o.back + 0.04 : o.back + 0.02;
    add(
      P.shell,
      lean(
        place(rounded([o.width + thick * 2, high, thick], thick / 2.2), [
          0,
          high / 2 - 0.02,
          -pad - thick / 2,
        ]),
      ),
      tilt(
        place(rounded([o.width + thick * 2, thick, o.depth], thick / 2.2), [
          0,
          -pan - thick / 2,
          o.depth / 2 - 0.02,
        ]),
      ),
    );
    for (const s of [-1, 1]) {
      // One side: up from the pan, along the thigh, and up the ribs as a wing.
      const outline = new T.Shape(
        [
          [-0.05 - pad, -pan - thick],
          [o.depth * 0.86, -pan - thick - o.rake * o.depth * 0.86 + o.rake * o.depth],
          [o.depth * 0.86, 0.02 + o.rake * o.depth * 0.7],
          [o.depth * 0.38, 0.06 + wings * 0.35],
          [wings * 0.9, 0.24],
          [wings * 0.72 - 0.34 * o.recline, o.back * 0.62],
          [-pad - o.recline * o.back * 0.72, o.back * 0.74],
          [-pad - 0.03, 0.06],
        ].map(([z, y]) => new T.Vector2(z, y)),
      );
      const side = new T.ExtrudeGeometry(outline, {
        depth: thick * 0.7,
        bevelEnabled: true,
        bevelThickness: thick * 0.15,
        bevelSize: thick * 0.3,
        bevelSegments: 1,
      });
      side.deleteAttribute('uv');
      // Drawn in (z, y): stand it across the seat.
      side.rotateY(-Math.PI / 2);
      add(P.shell, place(side, [s * half + thick * 0.35, 0, 0]));
      if (style === 'armoured')
        add(
          P.metal,
          tube(
            [
              [s * (half - 0.05), -o.floor, -0.2],
              onBack(s * (half - 0.05), 0.2, -pad - 0.06),
              onBack(s * (half - 0.05), o.back * 0.96, -pad - 0.05),
            ],
            0.016,
            8,
          ),
          bar(
            [s * (half - 0.05), -o.floor, o.depth * 0.8],
            [s * (half - 0.05), -pan - 0.02, o.depth * 0.3],
            0.013,
            8,
          ),
        );
    }
    if (style === 'bucket')
      add(
        P.trim,
        place(rounded([o.width * 0.8, o.floor - pan - 0.01, o.depth * 0.7], 0.018), [
          0,
          -(o.floor + pan) / 2,
          o.depth * 0.4,
        ]),
      );
    if (o.headrest)
      add(
        P.cushion,
        lean(
          place(
            cushion([o.width * 0.6, 0.05, 0.14], { radius: 0.02, across: 5, along: 3 }),
            [0, o.back + (style === 'armoured' ? -0.02 : 0.05), -0.012],
            [Math.PI / 2, 0, 0],
          ),
        ),
      );
  } else if (style === 'vintage') {
    add(
      P.shell,
      lean(
        place(rounded([o.width + 0.012, o.back * 0.94, 0.012], 0.005), [
          0,
          o.back * 0.47,
          -pad - 0.004,
        ]),
      ),
      tilt(
        place(rounded([o.width + 0.02, 0.014, o.depth + 0.01], 0.006), [
          0,
          -pan - 0.004,
          o.depth / 2 - 0.02,
        ]),
      ),
    );
    for (const s of [-1, 1]) {
      const x = s * (o.width / 2 + 0.004);
      add(
        P.shell,
        tilt(place(rounded([0.012, 0.11, o.depth], 0.005), [x, -0.035, o.depth / 2 - 0.02])),
      );
      add(
        P.metal,
        tube(
          [
            onBack(x, o.back * 0.98, -pad - 0.012),
            onBack(x, 0.02, -pad - 0.012),
            [x, -o.floor, -0.06],
          ],
          0.011,
          8,
        ),
        tube([onSeat(x, -pan - 0.01, o.depth - 0.05), [x, -o.floor, o.depth * 0.95]], 0.011, 8),
        tube([onSeat(x, -pan - 0.01, 0.04), [x, -o.floor + 0.02, o.depth * 0.9]], 0.008, 6),
      );
    }
    add(
      P.metal,
      tube(
        [-1, 1].map((s) => onBack(s * (o.width / 2 + 0.004), o.back * 0.98, -pad - 0.012)),
        0.011,
        8,
      ),
    );
  } else {
    // Ejection seats: a pan with the survival kit, side panels, rails and a headbox.
    const half = o.width / 2 + 0.012,
      box = style === 'martin' ? 0.27 : style === 'zvezda' ? 0.23 : 0.2,
      headY = o.back + box / 2 + 0.01,
      wide = style === 'zvezda' ? o.width * 0.86 : o.width * (style === 'martin' ? 0.8 : 0.92);
    add(
      P.shell,
      tilt(
        place(rounded([o.width - 0.02, 0.13, o.depth - 0.01], 0.014), [
          0,
          -pan - 0.066,
          o.depth / 2 - 0.02,
        ]),
      ),
      lean(place(rounded([o.width - 0.01, o.back, 0.05], 0.012), [0, o.back / 2, -pad - 0.022])),
      lean(
        place(
          rounded([wide, box, style === 'martin' ? 0.2 : 0.17], style === 'martin' ? 0.05 : 0.018),
          [0, headY, -0.1],
        ),
      ),
    );
    add(
      P.pad,
      lean(
        place(
          cushion([wide * 0.8, 0.04, box * 0.72], { radius: 0.016, across: 4, along: 3 }),
          [0, headY - box * 0.06, 0.0],
          [Math.PI / 2, 0, 0],
        ),
      ),
    );
    for (const s of [-1, 1]) {
      add(
        P.shell,
        tilt(
          place(rounded([0.02, 0.2, o.depth - 0.02], 0.007), [s * half, -0.1, o.depth / 2 - 0.02]),
        ),
        lean(place(rounded([0.02, o.back * 0.9, 0.1], 0.007), [s * half, o.back * 0.45, -pad])),
      );
      add(
        P.metal,
        lean(
          place(rounded([0.035, o.back + box + 0.36, 0.045], 0.006), [
            s * (style === 'martin' ? 0.1 : half - 0.05),
            (o.back + box) / 2 - 0.12,
            -pad - (style === 'martin' ? 0.13 : 0.1),
          ]),
        ),
      );
      if (style === 'aces') {
        // Yellow handles at each side of the pan, and the pitot horns on the headbox.
        add(
          P.handle,
          tilt(
            tube(
              [
                [s * (half + 0.004), 0.005, o.depth * 0.62],
                [s * (half + 0.004), 0.062, o.depth * 0.66],
                [s * (half + 0.004), 0.066, o.depth * 0.86],
                [s * (half + 0.004), 0.005, o.depth * 0.9],
              ],
              0.0095,
              8,
            ),
          ),
        );
        add(
          P.metal,
          lean(
            bar(
              [s * wide * 0.44, headY + box / 2, -0.09],
              [s * wide * 0.52, headY + box / 2 + 0.075, -0.07],
              0.007,
              8,
            ),
          ),
        );
      } else if (style === 'zvezda') {
        add(
          P.handle,
          tilt(
            tube(
              [
                [s * 0.018, 0.0, o.depth - 0.02],
                [s * 0.02, 0.06, o.depth + 0.015],
                [s * 0.075, 0.06, o.depth + 0.015],
                [s * 0.075, 0.0, o.depth - 0.02],
              ],
              0.008,
              8,
            ),
          ),
        );
        add(
          P.shell,
          lean(place(rounded([0.018, 0.26, 0.11], 0.007), [s * (half + 0.012), 0.33, 0.0])),
        );
      }
    }
    if (style === 'martin')
      // The striped loop between the thighs.
      add(
        P.handle,
        tilt(
          tube(
            [
              [-0.045, -0.02, o.depth - 0.03],
              [-0.042, 0.05, o.depth + 0.005],
              [0, 0.066, o.depth + 0.012],
              [0.042, 0.05, o.depth + 0.005],
              [0.045, -0.02, o.depth - 0.03],
            ],
            0.0085,
            8,
          ),
        ),
      );
    add(P.metal, place(rounded([o.width * 0.5, 0.05, 0.05], 0.01), [0, -o.floor + 0.03, -0.04]));
  }

  if (o.harness) belts(style, o, P, add, { onBack, onSeat, soft });
  return emit(d, map, at, rotation);
}

/** Straps lying on the cushions, with their buckles, as an empty seat's are left. */
function belts(style, o, P, add, { onBack, onSeat, soft }) {
  const places = style === 'bench' ? o.places : 1,
    wide = ['light', 'bench', 'vintage'].includes(style) ? 0.044 : 0.046,
    forward = new T.Vector3(0, Math.sin(o.recline), Math.cos(o.recline)),
    up = new T.Vector3(0, Math.cos(o.rake), -Math.sin(o.rake)),
    // Between the two: a shoulder strap turns from the back onto the seat without twisting.
    across = forward.clone().add(up).normalize(),
    ray = new T.Raycaster();
  /** Where the padding is under `point`, seen along `out`; the point itself off its edge. */
  const rest = (geometries, out, point) => {
    const from = new T.Vector3(...point);
    ray.set(from.clone().addScaledVector(out, 0.3), out.clone().negate());
    const hits = geometries.flatMap((geometry) =>
      ray.intersectObject(new T.Mesh(geometry), false).map((hit) => hit.point),
    );
    if (!hits.length) return point;
    hits.sort((a, b) => b.dot(out) - a.dot(out));
    return hits[0].addScaledVector(out, 0.0015).toArray();
  };
  const seat = (x, z) => rest(soft.seat, up, onSeat(x, 0, z)),
    back = (x, y) => rest(soft.back, forward, onBack(x, y, 0));
  /** `count` steps along a run of [a, b] places, each laid on the padding. */
  const run = (lay, places, count) =>
    Array.from({ length: count + 1 }, (_, i) => {
      const t = (i / count) * (places.length - 1),
        k = Math.min(places.length - 2, Math.floor(t)),
        f = t - k;
      return lay(
        places[k][0] + (places[k + 1][0] - places[k][0]) * f,
        places[k][1] + (places[k + 1][1] - places[k][1]) * f,
      );
    });
  const lay = (points, width, out) =>
    add(P.strap, strap(points, width, out.toArray(), 0.0035, points.length - 1));
  for (let k = 0; k < places; k++) {
    const x = (k - (places - 1) / 2) * (o.width + 0.02),
      half = o.width / 2 - 0.045,
      clasp = seat(x, 0.205);
    // Lap straps from the hips in to the buckle.
    for (const s of [-1, 1])
      lay(
        run(
          seat,
          [
            [x + s * half, 0.05],
            [x + s * half * 0.66, 0.13],
            [x + s * 0.028, 0.2],
          ],
          6,
        ),
        wide,
        up,
      );
    add(
      P.buckle,
      place(
        rounded([0.062, 0.014, 0.05], 0.006),
        [clasp[0], clasp[1] + 0.005, clasp[2]],
        [-o.rake, 0, 0],
      ),
    );
    if (style === 'vintage') continue;
    if (style === 'light' || style === 'bench') {
      // One shoulder strap, hanging from the outboard side to the buckle.
      lay(
        [
          ...run(
            back,
            [
              [x + half * 0.86, o.back * 0.965],
              [x + half * 0.55, o.back * 0.5],
              [x + half * 0.3, 0.09],
            ],
            7,
          ),
          seat(x + half * 0.2, 0.1),
          seat(x + 0.025, 0.18),
        ],
        0.04,
        across,
      );
      continue;
    }
    for (const s of [-1, 1])
      lay(
        [
          ...run(
            back,
            [
              [x + s * 0.075, o.back * 0.97],
              [x + s * 0.09, o.back * 0.5],
              [x + s * 0.066, 0.085],
            ],
            7,
          ),
          seat(x + s * 0.045, 0.1),
          seat(x + s * 0.022, 0.175),
        ],
        0.042,
        across,
      );
    if (style !== 'bucket')
      lay(
        run(
          seat,
          [
            [x, 0.22],
            [x, o.depth - 0.05],
          ],
          4,
        ),
        0.036,
        up,
      );
  }
}
