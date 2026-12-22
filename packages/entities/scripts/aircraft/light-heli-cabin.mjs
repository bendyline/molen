/** Cabin parts the light helicopters share (Bell 206B and 407, H125, H145, R44): what stands
 * between the instruments and the skin. Model frame, metres: +Y up, +Z forward, +X the left.
 *
 *  - `postTrim`       a moulded cover over a window post, bow or header, seen from inside;
 *  - `shellTrim`      the moulded frame of a window in a rounded `cabinShell`;
 *  - `doorLining`     a cabin side as one panel set in from the skin, its window reveals with it;
 *  - `doorCard`, `doorFittings`   what is screwed to it: pull handle, latch lever, map pocket;
 *  - `instrumentCase` a panel board in its housing, the hood deep over it and down its sides;
 *  - `placard`        a printed notice;
 *  - `overheadPanel`  a switch panel hung from the headliner;
 *  - `footPedals`, `crewControl` the moving controls, each on its own node with its binding;
 *  - `heliSignals`, `heliDials`  the engine and flight readings an Allison or Arriel panel shows.
 */
import '../../../worldgen/scripts/install-deterministic-math.mjs';
import { bar, pedalGeometry, place, roundedBox, tube } from './cockpit-parts.mjs';
import { coaming, mapPocket, surface } from './ga-interior.mjs';
import { artBox, artText, artTextWidth, facePlate, printed } from './gauge-atlas.mjs';
import { switchPanel } from './heli-cockpit.mjs';
import { detailKit, group, quad, sheet, T } from './mesh-kit.mjs';

const vec = (p) => new T.Vector3(...p);
/** A closed polygon of [a, b] points with its corners rounded by `radius`. */
export function filleted(points, radius, n = 4) {
  return points.flatMap((q, i) => {
    const p = points[(i + points.length - 1) % points.length],
      r = points[(i + 1) % points.length],
      toward = (e) => {
        const l = Math.hypot(e[0] - q[0], e[1] - q[1]),
          k = Math.min(radius, l * 0.45) / l;
        return [q[0] + (e[0] - q[0]) * k, q[1] + (e[1] - q[1]) * k];
      },
      a = toward(p),
      b = toward(r);
    return Array.from({ length: n + 1 }, (_, k) => {
      const t = k / n;
      return [0, 1].map((c) => (1 - t) ** 2 * a[c] + 2 * t * (1 - t) * q[c] + t * t * b[c]);
    });
  });
}
/** A polygon drawn in (or out, below zero) by `by` along its corners' bisectors. */
export function shrunk(points, by) {
  const turn = Math.sign(
    points.reduce((sum, p, i) => {
      const q = points[(i + 1) % points.length];
      return sum + p[0] * q[1] - q[0] * p[1];
    }, 0),
  );
  return points.map((q, i) => {
    const p = points[(i + points.length - 1) % points.length],
      r = points[(i + 1) % points.length],
      a = [q[0] - p[0], q[1] - p[1]],
      b = [r[0] - q[0], r[1] - q[1]],
      la = Math.hypot(...a) || 1,
      lb = Math.hypot(...b) || 1,
      n = [-(a[1] / la + b[1] / lb), a[0] / la + b[0] / lb],
      l = Math.hypot(...n) || 1,
      // Along the bisector the edge moves less than the corner does.
      half = Math.max(0.35, (n[0] * -a[1] + n[1] * a[0]) / la / l);
    return [q[0] + ((turn * n[0]) / l) * (by / half), q[1] + ((turn * n[1]) / l) * (by / half)];
  });
}

/**
 * A moulded trim over the inside of a post: `path` lies on the glass line, `eye` is the side it is
 * seen from. `width` across and `depth` off the glass may each be a function of the share along.
 */
export function postTrim(d, path, eye, material, { width = 0.055, depth = 0.026, inward } = {}) {
  const of = (v, t) => (typeof v === 'function' ? v(t) : v),
    points = path.map(vec);
  const rows = points.map((q, i) => {
    const t = i / (points.length - 1),
      along = points[Math.min(points.length - 1, i + 1)]
        .clone()
        .sub(points[Math.max(0, i - 1)])
        .normalize(),
      up = inward ? vec(inward(t)) : vec(eye).sub(q);
    up.addScaledVector(along, -up.dot(along)).normalize();
    const across = along.clone().cross(up),
      w = of(width, t) / 2,
      h = of(depth, t);
    return [
      [-w, -0.003],
      [-w, h * 0.45],
      [-w * 0.86, h * 0.86],
      [-w * 0.6, h],
      [w * 0.6, h],
      [w * 0.86, h * 0.86],
      [w, h * 0.45],
      [w, -0.003],
    ].map(([a, b]) => q.clone().addScaledVector(across, a).addScaledVector(up, b).toArray());
  });
  return surface(d, rows, material, { toward: eye, crease: 40 });
}

/**
 * The moulded frame of a window cut in a `cabinShell`, seen from the cabin: it stands on the
 * lining `inset` inside the skin and rolls over its edge back to the glass, with round corners
 * over the skin's square ones. `path` is the opening's (z, v) corners, or with `open` a run of
 * its edge (a windscreen's sill in another colour than its posts). The lining's facets lie a little
 * inboard of the true curve: `raise` keeps the frame over them, and one frame over another. A path
 * whose corners are round already takes `round` 0: rounding them again only multiplies its points.
 */
export function shellTrim(
  d,
  shell,
  path,
  material,
  {
    inset = 0.03,
    lap = 0.012,
    width = 0.036,
    raise = 0.01,
    round = 0.07,
    open = false,
    eye,
    centre,
  } = {},
) {
  // Ring parameters stand for about five metres of girth: round the corners at that scale.
  const G = 5,
    flat = path.map(([z, v]) => [z, v * G]),
    corners = round ? filleted(flat, round) : flat,
    n = corners.length / flat.length,
    soft = open ? [flat[0], ...corners.slice(n, -n), flat.at(-1)] : corners,
    points = shell.trace(
      soft.map(([z, v]) => [z, v / G]),
      !open,
      0,
      0.006,
      true,
    ),
    skin = points.map((q) => vec(shell.at(...q))),
    middle = centre
      ? vec(centre)
      : skin.reduce((sum, q) => sum.add(q), new T.Vector3()).divideScalar(skin.length),
    last = skin.length - 1;
  const frames = skin.map((q, i) => {
    const before = open ? skin[Math.max(0, i - 1)] : skin[(i + last) % skin.length],
      after = open ? skin[Math.min(last, i + 1)] : skin[(i + 1) % skin.length],
      inward = vec(shell.normal(...points[i])).negate();
    return { q, inward, out: after.clone().sub(before).normalize().cross(inward) };
  });
  const away = Math.sign(
    frames.reduce((sum, { q, out }) => sum + q.clone().sub(middle).dot(out), 0),
  );
  return surface(
    d,
    [
      [-lap, 0.001],
      [-lap, inset * 0.72],
      [-lap * 0.45, inset + raise],
      [width, inset + raise],
      [width + 0.006, inset - 0.003],
    ].map(([across, deep]) =>
      frames.map(({ q, inward, out }) =>
        q
          .clone()
          .addScaledVector(out, across * away)
          .addScaledVector(inward, deep)
          .toArray(),
      ),
    ),
    material,
    { toward: eye, closed: !open, crease: 50 },
  );
}

/**
 * One cabin side: a flat panel `inset` inside the wall `wall(z, y)` over `edge` ([z, y] points),
 * (give a plane, or the seams dip behind it; `skin` is then the glass's own half width) open at
 * each of `holes` with a reveal running back to the glass. The openings are drawn in a
 * little and rounded, so the skin's square corners and seals stay behind the lining. `seams` are
 * the doors' own outlines, a dark shut line (`gap`) on the lining.
 */
export function doorLining(
  d,
  {
    side,
    wall,
    edge,
    holes = [],
    seams = [],
    inset = 0.03,
    lap = 0.012,
    round = 0.055,
    skin = wall,
    material,
    reveal,
    gap,
  },
) {
  const at = ([z, y], off) => [side * (wall(z, y) - off), y, z],
    openings = holes.map((hole) => filleted(shrunk(hole, lap), round));
  sheet(
    d,
    edge.map((q) => at(q, inset)),
    material,
    [-side, 0, 0],
    openings.map((hole) => hole.map((q) => at(q, inset))),
  );
  for (const hole of openings) {
    const mid = hole.reduce(
      (s, q) => [s[0] + q[0] / hole.length, s[1] + q[1] / hole.length],
      [0, 0],
    );
    surface(
      d,
      [
        hole.map((q) => at(q, inset)),
        // A soft edge into the reveal, then straight back to the glass.
        shrunk(hole, 0.005).map((q) => at(q, inset - 0.006)),
        shrunk(hole, 0.006).map(([z, y]) => [side * (skin(z, y) + 0.001), y, z]),
      ],
      reveal ?? material,
      { toward: (_, y, z) => [0, mid[1] - y, mid[0] - z], closed: true, crease: 45 },
    );
  }
  for (const seam of seams) {
    const line = filleted(seam, round);
    surface(
      d,
      [line, shrunk(line, 0.008)].map((loop) => loop.map((q) => at(q, inset + 0.003))),
      gap,
      { toward: () => [-side, 0, 0], closed: true },
    );
  }
}
/** A raised card on the lining's lower half, its edges rolled: `corners` [z, y] round it. */
export function doorCard(d, { side, wall, inset, corners, raise = 0.012, round = 0.03, material }) {
  const at = ([z, y], off) => [side * (wall(z, y) - inset - off), y, z],
    line = filleted(corners, round),
    inner = shrunk(line, raise * 0.7);
  surface(
    d,
    [
      line.map((q) => at(q, 0)),
      line.map((q) => at(q, raise * 0.6)),
      inner.map((q) => at(q, raise)),
    ],
    material,
    { toward: () => [-side, 0, 0], closed: true, crease: 60 },
  );
  sheet(
    d,
    inner.map((q) => at(q, raise)),
    material,
    [-side, 0, 0],
  );
}

/** What is screwed to a front door's lining: a pull bar, the latch lever and a map pocket. */
export function doorFittings(
  d,
  { side, wall, inset, pull, latch, pocket, metal, dark, material, handle = metal },
) {
  const at = (z, y, off) => [side * (wall(z, y) - inset - off), y, z];
  if (pull) {
    const [[z0, y0], [z1, y1]] = pull;
    d.add(
      tube(
        [at(z0, y0, -0.002), at(z0, y0, 0.034), at(z1, y1, 0.034), at(z1, y1, -0.002)],
        0.0085,
        8,
      ),
      dark,
    );
  }
  if (latch) {
    const [z, y, aft = -0.12] = latch;
    d.add(place(roundedBox([0.012, 0.07, 0.07], 0.004, 1, 1), at(z, y, 0.004)), dark);
    d.add(bar(at(z, y, 0.006), at(z, y, 0.034), 0.0115, 10), metal);
    d.add(
      place(roundedBox([0.012, 0.019, Math.abs(aft)], 0.005, 1, 2), at(z + aft / 2, y, 0.036)),
      handle,
    );
  }
  if (pocket)
    mapPocket(d, {
      side,
      wall,
      inset,
      front: pocket[0],
      back: pocket[1],
      bottom: pocket[2],
      top: pocket[3],
      bulge: 0.03,
      material,
      dark,
    });
}

/**
 * An instrument panel in its case. `outline` is the board's [x, y] points from its lower left
 * corner over the top to its lower right (the crew's left is +X), closed along the foot. `z` is
 * the board's face; the case runs `deep` forward of it and the hood stands `over(x, y)` aft of it.
 */
export function instrumentCase(
  d,
  { outline, z, deep = 0.14, over, thickness = 0.014, face, hood, back = 0.8, middle },
) {
  const cx = outline.reduce((s, [x]) => s + x, 0) / outline.length,
    cy = outline.reduce((s, [, y]) => s + y, 0) / outline.length,
    behind = ([x, y]) => [cx + (x - cx) * back, cy + (y - cy) * back, z + deep];
  sheet(
    d,
    outline.map(([x, y]) => [x, y, z]),
    face,
    [0, 0, -1],
  );
  coaming(d, {
    outline,
    z,
    overhang: over,
    thickness,
    sill: (x, y) => behind([x, y]),
    material: hood,
    middle: middle ?? [cx, cy],
  });
  // The case's inside lip shows past the board's edge from below, and its back through the glass.
  quad(
    d,
    [...outline[0], z],
    [...outline.at(-1), z],
    behind(outline.at(-1)),
    behind(outline[0]),
    hood,
    [0, -1, 0],
  );
  sheet(d, outline.map(behind), hood, [0, 0, 1]);
}

/** A printed placard `w` by `h` metres: `lines` are [text, height, y, colour] in millimetres, y
 * down from the middle; `art` goes under them. Printed coarser than the instruments (`detail`). */
export function placard(
  parent,
  name,
  at,
  w,
  h,
  { face = '#d9d7cc', ink = '#1b1f20', lines = [], art = '', detail = 0.5, rotation = [0, 0, 0] },
) {
  const [W, H] = [w * 1000, h * 1000],
    text = lines
      .map(([value, size, y, colour = ink]) => {
        const wide = artTextWidth(value, size);
        return artText(value, 0, y, Math.min(size, (size * (W - 5)) / wide), { fill: colour });
      })
      .join(''),
    frame = group(parent, name, at);
  frame.rotation.set(...rotation);
  frame.add(
    printed(
      facePlate(w, h),
      `<g transform="scale(${2 / W} ${2 / H})">${artBox(0, 0, W, H, ink)}${artBox(0, 0, W - 1.4, H - 1.4, face)}${art}${text}</g>`,
      [w * detail, h * detail],
    ),
  );
  return frame;
}

/** A switch panel in a shallow box under the headliner, its face at `at` reading nose down. */
export function overheadPanel(parent, d, name, { at, size, drop, tilt = 0, box, ...panel }) {
  const [w, h] = size;
  d.add(
    place(
      roundedBox([w + 0.016, h + 0.016, drop], 0.007, 1, 2),
      [at[0], at[1] + drop / 2 + 0.002, at[2]],
      [-Math.PI / 2 + tilt, 0, 0],
    ),
    box,
  );
  // Facing down; its head is aft, the way it reads with the head tipped back.
  return switchPanel(parent, name, {
    at,
    rotation: [-Math.PI / 2 + tilt, 0, 0],
    size,
    depth: 0.004,
    ...panel,
  });
}

/** A light helicopter's tubular pedal: a bar for the ball of the foot with a rubber sleeve, on an
 * arm bent down and forward to its cross-shaft `drop` below. Origin at the middle of the bar. */
function tubularPedal(kit, side, { drop, steel, rubber, bar: long = 0.12 }) {
  const inner = -side * long * 0.5;
  kit.add(
    tube(
      [
        [inner + side * long, 0, 0],
        [inner + side * 0.012, 0, 0],
        [inner, -0.012, 0.002],
        [inner, -drop * 0.6, 0.03],
        [inner, -drop, 0.035],
      ],
      0.0095,
      8,
    ),
    steel,
  );
  kit.add(bar([inner + side * 0.03, 0, 0], [inner + side * long * 1.02, 0, 0], 0.0145, 10), rubber);
  kit.add(bar([inner - 0.02, -drop, 0.035], [inner + 0.02, -drop, 0.035], 0.015, 10), steel);
}
/** A pair of anti-torque pedals on their own nodes, with the bindings that push them. `tubular`
 * { drop, steel, rubber } draws the bent-tube kind instead of the paddle. */
export function footPedals(cabin, bindings, name, [x, y, z], spread, { tubular, ...options } = {}) {
  for (const k of [-1, 1]) {
    const node = group(cabin, name(k), [x + k * spread, y, z]),
      kit = detailKit(node, 'pedal');
    if (tubular) tubularPedal(kit, k, tubular);
    else pedalGeometry(kit, { style: 'heli', side: k, ...options });
    kit.finish();
    bindings.push({
      node: node.name,
      source: 'yawInput',
      property: 'position',
      axis: 'z',
      scale: -k * 0.04,
    });
  }
}
/** A cyclic or collective on its own node: `draw(kit)` builds it about its pivot. */
export function crewControl(cabin, bindings, kind, name, at, draw) {
  const node = group(cabin, name, at),
    kit = detailKit(node, kind);
  draw(kit);
  kit.finish();
  if (kind === 'cyclic')
    bindings.push(
      { node: name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.15 },
      { node: name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.15 },
    );
  else bindings.push({ node: name, source: 'power', property: 'rotation', axis: 'x', scale: -0.4 });
  return node;
}
/** The bracket a collective hinges in: two cheeks either side of its pivot block, up from a foot on
 * the floor at `floor`. The lever moves and this does not, so it goes in a fixed kit. */
export function collectiveMount(d, [x, y, z], floor, material, foot = 0.09) {
  const top = y + 0.022;
  for (const side of [-1, 1])
    d.box([0.005, top - floor, 0.062], [x + side * 0.0255, (top + floor) / 2, z], material);
  d.box([foot, 0.008, 0.09], [x, floor + 0.002, z], material);
}
/** A bonded tread plate on the floor: `corners` [x, z] round it, `y` the floor's height there. */
export function treadPlate(d, corners, y, material, rib) {
  const height = typeof y === 'function' ? y : () => y,
    top = 0.004;
  sheet(
    d,
    corners.map(([x, z]) => [x, height(z) + top, z]),
    material,
    [0, 1, 0],
  );
  if (!rib) return;
  const zs = corners.map(([, z]) => z),
    xs = corners.map(([x]) => x),
    [x0, x1] = [Math.min(...xs) + 0.012, Math.max(...xs) - 0.012],
    n = Math.max(2, Math.round((Math.max(...zs) - Math.min(...zs)) / 0.035));
  for (let i = 1; i < n; i++) {
    const z = Math.min(...zs) + ((Math.max(...zs) - Math.min(...zs)) * i) / n;
    quad(
      d,
      [x0, height(z - 0.004) + top + 0.0012, z - 0.004],
      [x1, height(z - 0.004) + top + 0.0012, z - 0.004],
      [x1, height(z + 0.004) + top + 0.0012, z + 0.004],
      [x0, height(z + 0.004) + top + 0.0012, z + 0.004],
      rib,
      [0, 1, 0],
    );
  }
}

/** Readings every one of these panels derives from the renderer's telemetry, named by aircraft. */
export function heliSignals(prefix, derived) {
  const name = (key) => `${prefix}.${key}`;
  Object.assign(derived, {
    [name('knots')]: { op: 'divide', args: ['airspeed', 0.514444] },
    [name('feet')]: { op: 'divide', args: ['altitude', 0.3048] },
    [name('northYaw')]: { op: 'subtract', args: [Math.PI, 'heading'] },
    [name('trueHeading')]: { op: 'modulo', args: [name('northYaw'), 2 * Math.PI] },
    [name('climb')]: { op: 'multiply', args: ['verticalSpeed', 0.06 / 0.3048] },
    // The turn needle follows rate of turn, right positive on the instrument.
    [name('rightYawRate')]: { op: 'multiply', args: ['yawRate', -1] },
  });
  return {
    knots: name('knots'),
    feet: name('feet'),
    trueHeading: name('trueHeading'),
    climb: name('climb'),
    rightYawRate: name('rightYawRate'),
  };
}

const RED = '#d74437',
  GREEN = '#3d9552',
  YELLOW = '#d8bb37';
const range = (from, to, step) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);
/** Even scale over the usual 270 or so degrees from lower left. */
export const evenly = (from, to, start = -2.36, end = 2.36) => [
  [from, start],
  [to, end],
];
/**
 * The dials of a light turbine helicopter, drawn with a gauge kit `ins` from `signals`
 * (heliSignals). The simulation carries rotor speed and collective: the engine needles show what
 * a healthy turbine reads there, and fall with it.
 */
export function heliDials(ins, signals) {
  return {
    airspeed: (label, at, r, { max = 150, vne = 130, unit = 'KNOTS', step = 20 } = {}) =>
      ins.dial(
        label,
        at,
        r,
        signals.knots,
        [
          [0, 0],
          [20, 0.42],
          [max, 5.7],
        ],
        range(step, max, step),
        unit,
        {
          minorStep: step / 2,
          bands: [[0, vne, GREEN]],
          marks: [[vne, RED]],
          responseSeconds: 0.25,
        },
      ),
    climb: (label, at, r, { max = 3 } = {}) =>
      ins.dial(
        label,
        at,
        r,
        signals.climb,
        [
          [-max, -Math.PI / 2 - 2.8],
          [0, -Math.PI / 2],
          [max, -Math.PI / 2 + 2.8],
        ],
        range(-max, max, 1),
        'FPM X1000',
        {
          minorStep: 0.5,
          tickLabels: range(-max, max, 1).map((v) => String(Math.abs(v))),
          responseSeconds: 0.6,
        },
      ),
    /** Rotor (broad) and power turbine (thin) on one scale, married in powered flight. */
    dualTach: (
      label,
      at,
      r,
      { max = 120, rotor = [90, 107], turbine = 100, caption = 'ROTOR / TURB %' } = {},
    ) =>
      ins.twin(
        label,
        at,
        r,
        [
          {
            label: 'rotor',
            source: 'rpm',
            reads: [
              [0, 0],
              [1, 100],
            ],
            kind: 'broad',
          },
          {
            label: 'turbine',
            source: 'rpm',
            reads: [
              [0, 0],
              [0.2, 60],
              [1, turbine],
            ],
            kind: 'lance',
          },
        ],
        evenly(0, max, -2.5, 2.5),
        range(0, max, 20),
        caption,
        {
          minorStep: 5,
          bands: [[...rotor, GREEN]],
          marks: [
            [rotor[0], RED],
            [rotor[1], RED],
          ],
        },
      ),
    torque: (label, at, r, { max = 120, green = [0, 85], caption = 'TORQUE %' } = {}) =>
      ins.dial(label, at, r, 'power', evenly(0, max), range(0, max, 20), caption, {
        minorStep: 5,
        bands: [
          [...green, GREEN],
          [green[1], 100, YELLOW],
        ],
        marks: [[100, RED]],
        reads: [
          [0, 0],
          [0.08, 14],
          [1, 92],
        ],
        responseSeconds: 0.4,
      }),
    temperature: (label, at, r, { caption = 'TOT °C X100', limit = 8.1 } = {}) =>
      ins.dial(label, at, r, 'rpm', evenly(0, 10), range(0, 10, 2), caption, {
        minorStep: 0.5,
        bands: [
          [2.8, 7.4, GREEN],
          [7.4, limit, YELLOW],
        ],
        marks: [[limit, RED]],
        reads: [
          [0, 0.2],
          [0.12, 6.9],
          [0.5, 5.2],
          [1, 6.3],
        ],
        responseSeconds: 1,
      }),
    gasProducer: (label, at, r, { caption = 'GAS PROD %' } = {}) =>
      ins.dial(label, at, r, 'rpm', evenly(0, 110), range(0, 100, 20), caption, {
        minorStep: 5,
        bands: [[60, 105, GREEN]],
        marks: [[105, RED]],
        reads: [
          [0, 0],
          [0.25, 60],
          [1, 91],
        ],
        responseSeconds: 0.6,
      }),
    /** Oil pressure and temperature, the two needles of one instrument. */
    oil: (label, at, r, { caption = 'ENG OIL', pressure = 11, temperature = 8 } = {}) =>
      ins.twin(
        label,
        at,
        r,
        [
          {
            label: 'pressure',
            source: 'rpm',
            reads: [
              [0, 0],
              [0.4, pressure * 0.9],
              [1, pressure],
            ],
          },
          {
            label: 'temperature',
            source: 'rpm',
            reads: [
              [0, 2],
              [1, temperature],
            ],
            kind: 'lance',
            material: YELLOW,
          },
        ],
        evenly(0, 15),
        range(0, 15, 5),
        caption,
        { minorStep: 1, bands: [[5, 13, GREEN]], marks: [[13, RED]], responseSeconds: 0.8 },
      ),
    /** A quantity the simulation carries, read straight off `source` in the gauge's own unit. */
    quantity: (label, at, r, source, { caption, max, step, green, limit, minorStep }) =>
      ins.dial(label, at, r, source, evenly(0, max), range(0, max, step), caption, {
        minorStep: minorStep ?? step / 4,
        bands: green ? [[...green, GREEN]] : [],
        marks: limit === undefined ? [] : [[limit, RED]],
        responseSeconds: 0.8,
      }),
    /** A quantity that holds while the engine runs and rests on `off` without it. */
    steady: (label, at, r, { caption, max, step, reading, off = 0, green, limit, minorStep }) =>
      ins.dial(label, at, r, 'rpm', evenly(0, max), range(0, max, step), caption, {
        minorStep: minorStep ?? step / 4,
        bands: green ? [[...green, GREEN]] : [],
        marks: limit === undefined ? [] : [[limit, RED]],
        reads: [
          [0, off],
          [0.6, reading],
          [1, reading],
        ],
        responseSeconds: 0.8,
      }),
  };
}
