/** Fittings the utility and military helicopters' cockpits share: rail-mounted switch panels,
 * breaker panels, the padded frames of their roofs, and sling seats.
 *
 * `switchPanel` prints a panel's face (its plate, quarter-turn fasteners and legends) in the
 * cockpit's one gauge picture and stands low toggles, knobs, buttons and breakers on it in flat
 * colours of the same picture, so an overhead console full of switches is still one mesh. Frames
 * face local -Z, as the instruments do: turn the parent (or `rotation`) to lay a panel on a
 * pedestal or hang it from a roof. Rows read left to right as the crew sees them.
 */
import '../../../worldgen/scripts/install-deterministic-math.mjs';
import { wallAt } from './cockpit-fit.mjs';
import { batch, emit, place, roundedBox } from './cockpit-parts.mjs';
import { cushion } from './cockpit-seats.mjs';
import {
  artBox,
  artDisc,
  artLine,
  artText,
  artTextWidth,
  facePlate,
  printed,
  swatchedParts,
} from './gauge-atlas.mjs';
import { group, quad, sheet, T } from './mesh-kit.mjs';

/** A control's part turned from local +Y to stand out of the panel, at millimetres [x, y] as the
 * crew reads the face (x right, y down). */
const standing = (geometry, x, y, tip = 0) =>
  geometry
    .rotateX(-Math.PI / 2)
    .rotateX(tip)
    .translate(-x / 1000, -y / 1000, 0);
const post = (r, h, sides, r2 = r) =>
  new T.CylinderGeometry(r2, r, h, sides, 1, true).translate(0, h / 2, 0);
const cap = (r, h, sides) =>
  new T.CircleGeometry(r, sides).rotateX(-Math.PI / 2).translate(0, h, 0);

const METAL = '#a7aeae',
  NUT = '#6f7779',
  KNOB = '#33393c',
  RED = '#b03328';

/** Low relief of each control kind, at millimetres [x, y]: [geometry, colour] parts. */
const CONTROLS = {
  // A bat toggle, up (T) or down (D); G wears a red guard.
  T: (x, y, tip = 0.42) => [
    [standing(post(0.0042, 0.003, 6), x, y), NUT],
    [standing(cap(0.0042, 0.003, 6), x, y), NUT],
    [standing(post(0.0015, 0.014, 6, 0.0025), x, y, tip).translate(0, 0, -0.0025), METAL],
    [standing(cap(0.0025, 0.014, 6), x, y, tip).translate(0, 0, -0.0025), METAL],
  ],
  D: (x, y) => CONTROLS.T(x, y, -0.42),
  G: (x, y) => [
    ...CONTROLS.T(x, y, 0.1),
    [
      new T.BoxGeometry(0.012, 0.024, 0.003)
        .rotateX(0.28)
        .translate(-x / 1000, -y / 1000 + 0.003, -0.018),
      RED,
    ],
    ...[-1, 1].map((s) => [
      new T.BoxGeometry(0.0016, 0.02, 0.016).translate(
        -x / 1000 + s * 0.0062,
        -y / 1000 + 0.003,
        -0.008,
      ),
      RED,
    ]),
  ],
  // Rotary selectors, large and small, with a white pointer line.
  K: (x, y, r = 0.0085, turn = 0.5) => [
    [standing(post(r, 0.012, 12, r * 0.82), x, y), KNOB],
    [standing(cap(r * 0.82, 0.012, 12), x, y), KNOB],
    [
      new T.PlaneGeometry(r * 0.2, r * 0.8)
        .rotateY(Math.PI)
        .translate(0, r * 0.36, -0.0123)
        .rotateZ(turn)
        .translate(-x / 1000, -y / 1000, 0),
      '#e9e8dc',
    ],
  ],
  k: (x, y) => CONTROLS.K(x, y, 0.0056, -0.4),
  // Square push button.
  B: (x, y) => [
    [new T.BoxGeometry(0.0125, 0.0095, 0.005).translate(-x / 1000, -y / 1000, -0.0025), '#3f4649'],
  ],
  // Breaker: a black button with its white collar showing.
  C: (x, y) => [
    [standing(post(0.0036, 0.0065, 6), x, y), '#14181a'],
    [standing(cap(0.0036, 0.0065, 6), x, y), '#2b3033'],
  ],
  // T-handle with a lit body: fire pull, parking brake.
  H: (x, y) => [
    [standing(post(0.004, 0.022, 8), x, y), METAL],
    [new T.BoxGeometry(0.046, 0.013, 0.013).translate(-x / 1000, -y / 1000, -0.028), RED],
  ],
  // Slide lever on a short stalk with a round knob (fuel selectors, crossfeed).
  L: (x, y) => [
    [
      new T.BoxGeometry(0.006, 0.006, 0.034)
        .rotateX(0.5)
        .translate(-x / 1000, -y / 1000 - 0.006, -0.015),
      METAL,
    ],
    [
      new T.BoxGeometry(0.019, 0.013, 0.013).translate(-x / 1000, -y / 1000 - 0.013, -0.031),
      '#1c2022',
    ],
  ],
};

/**
 * A panel of `size` [width, height] metres. `rows` are lists of cells, each 'KIND LEGEND':
 * T toggle up, D down, G guarded, K and k knobs, B button, C breaker, H fire handle, L lever,
 * A an annunciator (a caution, or `!LEGEND` a warning, both dark; `*LEGEND` lit green), N figures in a
 * mechanical window, P plain lettering, and '-' an empty cell. `weights` share the height out.
 * `detail` scales the printed resolution (1 = as sharp as a gauge face).
 */
export function switchPanel(
  parent,
  name,
  {
    at = [0, 0, 0],
    rotation = [0, 0, 0],
    size: [w, h],
    rows = [],
    weights,
    title,
    colour = '#2b3033',
    ink = '#dcdfd3',
    detail = 0.62,
    depth = 0.012,
    screws = true,
  },
) {
  const frame = group(parent, name, at);
  frame.rotation.set(...rotation);
  const W = w * 1000,
    H = h * 1000,
    art = [artBox(0, 0, W, H, '#0e1112'), artBox(0, 0, W - 1.6, H - 1.6, colour)],
    parts = [[new T.BoxGeometry(w, h, depth).translate(0, 0, depth / 2 + 0.0004), '#1b1f21']];
  const side = screws ? 6.5 : 2.5;
  if (screws)
    for (const x of [-1, 1])
      for (const y of [-1, 1]) {
        const sx = x * (W / 2 - 4.2),
          sy = y * (H / 2 - 4.6);
        art.push(
          artDisc(2.3, '#8c9496', sx, sy),
          artLine([sx - 1.4, sy - 1.2], [sx + 1.4, sy + 1.2], 0.7, '#2a2f31'),
        );
      }
  let top = -H / 2 + 2.2;
  if (title) {
    const size = Math.min(2.7, (2.7 * (W - 4 * side)) / artTextWidth(title, 2.7));
    art.push(artText(title, 0, top + 2.2, size, { fill: ink }));
    top += 5;
  }
  const share = weights ?? rows.map(() => 1),
    all = share.reduce((a, b) => a + b, 0) || 1,
    room = H / 2 - 2 - top;
  let y0 = top;
  rows.forEach((row, r) => {
    const high = (room * share[r]) / all,
      wide = (W - 2 * side) / row.length;
    row.forEach((cell, i) => {
      const kind = cell[0],
        label = cell.slice(2),
        x = -W / 2 + side + wide * (i + 0.5),
        mid = y0 + high / 2,
        most = Math.min(2.5, high * 0.2);
      const legend = (text, y, size, fill = ink) => {
        if (!text) return;
        art.push(
          artText(text, x, y, Math.min(size, (size * wide * 0.92) / artTextWidth(text, size)), {
            fill,
          }),
        );
      };
      if (kind === '-') return;
      if (kind === 'A') {
        const [text, fill] =
          label[0] === '!'
            ? [label.slice(1), '#8a4a40']
            : label[0] === '*'
              ? [label.slice(1), '#57c46a']
              : [label, '#86714a'];
        art.push(
          artBox(x, mid, wide * 0.92, high * 0.84, '#4a5155'),
          artBox(x, mid, wide * 0.92 - 0.8, high * 0.84 - 0.8, '#0c0f10'),
        );
        legend(text, mid, Math.min(3, high * 0.42), fill);
        return;
      }
      if (kind === 'N') {
        const size = Math.min(5, high * 0.42, (5 * wide * 0.8) / artTextWidth(label, 5));
        art.push(
          artBox(x, mid, artTextWidth(label, size) + 3.4, size + 3, '#7a8284'),
          artBox(x, mid, artTextWidth(label, size) + 2.4, size + 2, '#0b0d0e'),
          artText(label, x, mid, size, { fill: '#f1efe2' }),
        );
        return;
      }
      if (kind === 'P') {
        legend(label, mid, Math.min(3.4, high * 0.5));
        return;
      }
      const control = CONTROLS[kind];
      if (!control) throw Error(`Unknown switch panel cell: ${cell}`);
      const y = label ? mid + high * 0.13 : mid;
      legend(label, y0 + Math.max(1.6, high * 0.13), most);
      if (kind === 'K' || kind === 'k') {
        // The selector's stops round its skirt.
        const r = kind === 'K' ? 11 : 8;
        for (const a of [-1.1, -0.5, 0.1, 0.7, 1.3])
          if (r + 1.4 < high / 2)
            art.push(
              artLine(
                [x + Math.sin(a) * r, y - Math.cos(a) * r],
                [x + Math.sin(a) * (r + 1.6), y - Math.cos(a) * (r + 1.6)],
                0.5,
                ink,
              ),
            );
      }
      if (kind === 'C') art.push(artDisc(4.6, '#c9cdc4', x, y), artDisc(4, '#14181a', x, y));
      parts.push(...control(x, y));
    });
    y0 += high;
  });
  frame.add(
    printed(facePlate(w, h), `<g transform="scale(${2 / W} ${2 / H})">${art.join('')}</g>`, [
      w * detail,
      h * detail,
    ]),
  );
  frame.add(swatchedParts(parts));
  return frame;
}

/** `rows` of `columns` breakers, with the bus names printed over the rows. */
export const breakers = (buses, columns, names = []) =>
  buses.map((bus, r) =>
    Array.from(
      { length: columns },
      (_, i) => `C ${names[(r * columns + i) % Math.max(1, names.length)] ?? bus}`,
    ),
  );

/** Distance from [cx, cy] to the nearest skin along `angle` (0 straight up, positive toward +X). */
function reachOf(segments, cx, cy, angle) {
  const dx = Math.sin(angle),
    dy = Math.cos(angle);
  let best;
  for (const [[x1, y1], [x2, y2]] of segments) {
    const ex = x2 - x1,
      ey = y2 - y1,
      det = dx * -ey + ex * dy;
    if (Math.abs(det) < 1e-9) continue;
    const t = ((x1 - cx) * -ey + ex * (y1 - cy)) / det,
      u = (dx * (y1 - cy) - dy * (x1 - cx)) / det;
    if (t < 0.1 || u < -1e-6 || u > 1 + 1e-6) continue;
    if (best === undefined || t < best) best = t;
  }
  return best;
}

/**
 * Padded frames across the cabin: at each station of `at` [z, ...] a band `width` long and `deep`
 * into the cabin follows the skin's own section from one side's `down` angle over the roof to the
 * other's. `sectionAt(z)` gives the skin's segments (skinSection); where a window or a door
 * leaves no skin, the band stops. `centre` is the point [x, y] the section is seen from.
 */
export function cabinFrames(
  d,
  sectionAt,
  material,
  {
    at,
    centre,
    down = 1.9,
    up = 0,
    width = 0.06,
    deep = 0.028,
    steps = 28,
    inset = 0.006,
    most = 2,
  },
) {
  const [cx, cy] = centre;
  for (const z of at) {
    const segments = sectionAt(z);
    for (const side of [-1, 1]) {
      let last;
      for (let i = 0; i <= steps; i++) {
        const a = side * (up + ((down - up) * i) / steps),
          far = reachOf(segments, cx, cy, a);
        const point = (r) => [cx + Math.sin(a) * r, cy + Math.cos(a) * r];
        const here =
          far === undefined || far > most ? undefined : [point(far - inset), point(far - deep)];
        if (last && here) {
          const [o0, i0] = last,
            [o1, i1] = here,
            facing = [cx - i0[0], cy - i0[1], 0];
          const P = (p, k) => [p[0], p[1], z + k * (width / 2)];
          quad(d, P(i0, -1), P(i1, -1), P(i1, 1), P(i0, 1), material, facing);
          for (const k of [-1, 1])
            quad(d, P(o0, k), P(o1, k), P(i1, k), P(i0, k), material, [0, 0, k]);
        }
        last = here;
      }
    }
  }
}

/**
 * A transverse sling seat: canvas pan and back on a tube frame, for cabins with rows of them. Its
 * origin is where the pan meets the back, `floor` metres above the deck; it faces +Z. A `plain`
 * one is flat panels, for benches down a cargo cabin that are only seen in passing.
 */
export function slingSeat(
  d,
  {
    at = [0, 0, 0],
    rotation,
    floor = 0.42,
    width = 0.44,
    back = 0.62,
    canvas,
    tube: metal,
    belt,
    plain = false,
  },
) {
  const b = batch(),
    lean = -0.14,
    half = width / 2 - 0.012,
    panel = (size, options) => (plain ? new T.BoxGeometry(...size) : cushion(size, options));
  b.add(
    canvas,
    place(
      panel([width - 0.03, 0.036, 0.4], {
        radius: 0.012,
        across: 3,
        along: 3,
        shape: (u, v) => -0.02 * (1 - u * u) * (1 - v * v),
      }),
      [0, -0.018, 0.2],
    ),
    place(
      panel([width - 0.03, 0.032, back], {
        radius: 0.012,
        across: 3,
        along: 3,
        shape: (u) => -0.012 * (1 - u * u),
      }),
      [0, back / 2 + 0.01, -0.02 - back * 0.07],
      [Math.PI / 2 + lean, 0, 0],
    ),
  );
  const rod = (a, c, r = 0.011) => {
    const from = new T.Vector3(...a),
      along = new T.Vector3(...c).sub(from),
      g = new T.CylinderGeometry(r, r, along.length(), 5, 1, true);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), along.clone().normalize()),
    );
    return g.translate(...from.addScaledVector(along, 0.5).toArray());
  };
  for (const s of [-1, 1])
    b.add(
      metal,
      rod([s * half, -floor, -0.03], [s * half, back + 0.02, -0.04 - back * 0.14]),
      rod([s * half, -0.03, 0.0], [s * half, -0.03, 0.4]),
      rod([s * half, -0.03, 0.38], [s * half, -floor, 0.3]),
    );
  b.add(
    metal,
    rod([-half, -0.03, 0.4], [half, -0.03, 0.4]),
    rod([-half, back + 0.02, -0.04 - back * 0.14], [half, back + 0.02, -0.04 - back * 0.14]),
  );
  if (belt)
    for (const s of [-1, 1])
      b.add(
        belt,
        place(
          new T.PlaneGeometry(0.045, back * 0.9),
          [s * 0.09, back * 0.52, 0.004 - back * 0.07],
          [lean, 0, s * 0.08],
        ),
        place(
          new T.PlaneGeometry(0.045, half),
          [s * half * 0.5, 0.012, 0.13],
          [-Math.PI / 2, 0, Math.PI / 2 + s * 0.3],
        ),
      );
  return emit(d, b.map, at, rotation);
}

/**
 * A centre console: the closed body under `profile` ([y, z] corners from the foot of the panel
 * back between the seats), `half` wide each side, standing on `floor`; `front` [y, z] is its
 * hidden forward edge under the panel. Returns, for each sloping face, a group with its origin in
 * the face's middle, local -Z out of it and +Y up the slope, and the face's length: panels
 * placed there lie on the console.
 */
export function centreConsole(d, parent, name, profile, { half, floor, front, material }) {
  const aft = profile.at(-1),
    outline = [...profile, [floor, aft[1]], [floor, front[1]], front];
  for (const s of [-1, 1])
    sheet(
      d,
      outline.map(([y, z]) => [s * half, y, z]),
      material,
      [s, 0, 0],
    );
  quad(
    d,
    [-half, ...aft],
    [half, ...aft],
    [half, floor, aft[1]],
    [-half, floor, aft[1]],
    material,
    [0, 0, -1],
  );
  return profile.slice(1).map(([yb, zb], i) => {
    const [ya, za] = profile[i];
    quad(d, [-half, ya, za], [half, ya, za], [half, yb, zb], [-half, yb, zb], material, [
      0,
      za - zb,
      yb - ya,
    ]);
    const face = group(parent, i ? `${name}-${i + 1}` : name, [0, (ya + yb) / 2, (za + zb) / 2]);
    face.rotation.x = Math.atan2(za - zb, ya - yb);
    return [face, Math.hypot(za - zb, ya - yb)];
  });
}

/**
 * A fixed passenger seat for the rows behind the crew: stitched pan and back, headrest and legs,
 * about 300 triangles (200 with `segments` 2). Origin where the pan meets the back, facing +Z,
 * `floor` above the deck.
 */
export function rowSeat(
  d,
  {
    at = [0, 0, 0],
    rotation,
    floor = 0.4,
    width = 0.46,
    back = 0.62,
    fabric,
    metal,
    belt,
    segments = 3,
  },
) {
  const b = batch(),
    lean = -0.16,
    pad = (size, bulge) =>
      cushion(size, {
        radius: 0.028,
        across: segments,
        along: segments,
        shape: (u, v) => bulge * (1 - u * u) * (1 - v * v),
      });
  b.add(
    fabric,
    place(pad([width, 0.1, 0.44], -0.012), [0, -0.05, 0.21], [-0.06, 0, 0]),
    place(
      pad([width, 0.09, back + 0.07], 0.01),
      [0, back / 2 - 0.035, -0.04 - back * 0.08],
      [Math.PI / 2 + lean, 0, 0],
    ),
    place(
      pad([width * 0.6, 0.07, 0.15], 0.008),
      [0, back + 0.055, -0.05 - (back + 0.055) * 0.16],
      [Math.PI / 2 + lean, 0, 0],
    ),
  );
  for (const s of [-1, 1])
    b.add(
      metal,
      place(new T.BoxGeometry(0.03, floor - 0.1, 0.03), [
        s * (width / 2 - 0.05),
        -(floor + 0.1) / 2,
        0.05,
      ]),
      place(new T.BoxGeometry(0.03, floor - 0.1, 0.03), [
        s * (width / 2 - 0.05),
        -(floor + 0.1) / 2,
        0.36,
      ]),
    );
  if (belt)
    b.add(
      belt,
      place(new T.BoxGeometry(width * 0.9, 0.003, 0.045), [0, 0.006, 0.14], [-0.06, 0, 0]),
    );
  return emit(d, b.map, at, rotation);
}

/** A soft pocket or bin on a side wall: a box with a lid line, `size` [out, high, long]. */
export function wallBox(d, side, segments, [y, z], size, material, inset = 0.004) {
  const x = wallAt(segments, y, side, 0.3);
  if (x === undefined) return undefined;
  const at = [x - side * (size[0] / 2 + inset), y, z];
  d.add(roundedBox(size, 0.012, 1, 1), material, at);
  return at;
}
