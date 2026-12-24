/** Cockpit parts shared by the radial-engined twins of the 1930s and 40s (DC-3, Beech 18).
 *
 *  - `fused`       a moving part (lever, wheel, pedal) in several flat colours as one mesh, in
 *                  the cockpit's gauge picture (`gauge-atlas.mjs`): one draw call instead of one
 *                  for each material;
 *  - `cardGyro`    a horizontal-card directional gyro or magnetic compass: a printed drum behind
 *                  a slot in a round face;
 *  - `ribbon`      a flat raised strip along a line: window posts, door frames, cover strips;
 *  - `paneFrame`   the riveted frame round a window pane seen from inside, its corners rounded;
 *  - `enginePair`, `engineTwin` engine gauges in pairs or with two needles, reading what the real
 *                  ones show at that power.
 *
 * Frames as elsewhere: +Y up, +Z forward, +X the pilot's left, instruments face local -Z.
 */
import '../../../worldgen/scripts/install-deterministic-math.mjs';
import { bar, place } from './cockpit-parts.mjs';
import { surface } from './ga-interior.mjs';
import {
  artBox,
  artText,
  faceDisc,
  facePlate,
  printed,
  swatched,
  swatchedParts,
} from './gauge-atlas.mjs';
import { bezelGeometry, dialArt, GAUGE_STYLES, needleParts } from './gauge-faces.mjs';
import { group, T } from './mesh-kit.mjs';

/** Collects `[geometry, colour]` parts for one mesh under `parent`. `still` parts join the
 * cockpit's other fixed gauge parts instead of keeping a mesh of their own. */
export function fused(parent, { still = false } = {}) {
  const parts = [];
  const kit = {
    add(geometry, colour, at = [0, 0, 0], rotation = [0, 0, 0]) {
      if (!geometry.getAttribute('normal')) geometry.computeVertexNormals();
      for (const name of Object.keys(geometry.attributes))
        if (!['position', 'normal', 'uv'].includes(name)) geometry.deleteAttribute(name);
      parts.push([place(geometry, at, rotation), colour]);
      return kit;
    },
    box: (size, at, colour, rotation) => kit.add(new T.BoxGeometry(...size), colour, at, rotation),
    bar: (a, b, radius, colour, sides = 8, end = radius) =>
      kit.add(bar(a, b, radius, sides, end), colour),
    finish: () => {
      const mesh = swatchedParts(parts, { moving: !still });
      mesh.name = `${parent.name}-part`;
      parent.add(mesh);
      return mesh;
    },
  };
  return kit;
}

/** The degree band of a gyro card, 360 degrees across the box from south through north. `aspect`
 * is the band's height over its length, which the letters are squeezed by. */
function cardArt(style, aspect) {
  const s = GAUGE_STYLES[style];
  let art = artBox(0, 0, 2.1, 2.1, s.face);
  for (let deg = 0; deg < 360; deg += 5) {
    const x = -1 + (2 * ((deg - 182.5 + 360) % 360)) / 360,
      long = deg % 10 === 0;
    art += artBox(x, long ? 0.56 : 0.66, 0.0042, long ? 0.62 : 0.42, s.ink);
    if (deg % 30 === 0) {
      const label = deg % 90 === 0 ? 'NESW'[deg / 90] : String(deg / 10);
      art += `<g transform="translate(${Math.round(x * 1e4) / 1e4} -0.32) scale(${Math.round(aspect * 1e4) / 1e4} 1)">${artText(label, 0, 0, 0.72, { font: s.font, fill: s.ink })}</g>`;
    }
  }
  return art;
}

/**
 * A directional gyro of the period: its card is a drum turning behind a slot, read against a
 * lubber line. `face: false` leaves out the round face and bezel, for a card in its own case.
 */
export function cardGyro(
  parent,
  bindings,
  name,
  at,
  radius,
  { source = 'trueHeading', style = 'period', face = true, caption = 'TRUE' } = {},
) {
  const s = GAUGE_STYLES[style],
    frame = group(parent, name, at),
    r = radius * 0.95,
    height = radius * 0.56,
    half = (46 * Math.PI) / 180,
    // The drum is flattened front to back, so it bulges only a few millimetres through its slot.
    flat = 0.24,
    squash = group(frame, `${name}-case`, [0, 0, r * Math.cos(half) * flat]),
    drum = group(squash, `${name}-drum`);
  squash.scale.set(1, 1, flat);
  const card = new T.CylinderGeometry(r, r, height, 48, 1),
    p = card.getAttribute('position'),
    uv = card.getAttribute('uv'),
    normal = card.getAttribute('normal');
  // The ends sample the band's dark top edge; round the side u runs with the degrees.
  for (let i = 0; i < p.count; i++)
    if (Math.abs(normal.getY(i)) > 0.5) uv.setXY(i, 0.5, 0.004);
    else uv.setXY(i, uv.getX(i), 0.5 - p.getY(i) / height);
  card.rotateY((2.5 * Math.PI) / 180);
  const length = 2 * Math.PI * r;
  drum.add(printed(card, cardArt(style, height / length), [length, height], { moving: true }));
  bindings.push({
    node: drum.name,
    source,
    property: 'rotation',
    axis: 'y',
    scale: -1,
    period: 2 * Math.PI,
    responseSeconds: 0.15,
  });
  if (face) {
    const art =
      `<circle cx="0" cy="0" r="1.02" fill="${s.face}"/>` +
      artText(caption, 0, 0.62, 0.13, { font: s.font, fill: s.ink }) +
      artText('GYRO', 0, -0.6, 0.12, { font: s.font, fill: s.ink });
    frame.add(printed(faceDisc(radius, -0.0018), art, radius * 2));
    frame.add(swatched(bezelGeometry(radius, { segments: 24 }), s.bezel));
  } else
    frame.add(
      printed(
        facePlate(radius * 1.9, radius * 1.3, -0.0012),
        artBox(0, 0, 2.1, 2.1, s.face) +
          artText(caption, 0, 0.76, 0.2, { font: s.font, fill: s.ink }),
        [radius * 1.9, radius * 1.3],
      ),
    );
  // The slot's rims stand proud of the drum, whose ends they hide, with the lubber line between.
  const rim = fused(frame, { still: true });
  for (const side of [-1, 1]) {
    rim.box([r * 1.6, 0.0036, 0.009], [0, side * (height / 2 + 0.0012), -0.0045], s.bezel);
    rim.box([0.004, height + 0.006, 0.0055], [side * r * 0.78, 0, -0.0028], s.bezel);
  }
  rim.box([0.0011, height, 0.001], [0, 0, -0.0085], s.accent);
  rim.finish();
  return frame;
}

/** A flat raised strip `width` wide and `high` thick along `points`, standing toward `toward` (a
 * point in the cabin). Its section has bevelled edges; `closed` joins the ends. */
export function ribbon(d, points, material, { width = 0.04, high = 0.02, toward, closed = false }) {
  const V = points.map((q) => new T.Vector3(...q)),
    eye = new T.Vector3(...toward),
    n = V.length;
  const rows = V.map((q, i) => {
    const before = V[closed ? (i + n - 1) % n : Math.max(0, i - 1)],
      after = V[closed ? (i + 1) % n : Math.min(n - 1, i + 1)],
      along = after.clone().sub(before).normalize(),
      up = eye.clone().sub(q);
    up.addScaledVector(along, -up.dot(along)).normalize();
    // Wider across a bend, so the strip keeps its width along both runs.
    const across = along.clone().cross(up),
      turn = q.clone().sub(before).normalize().dot(along),
      wide = width / 2 / (turn > 0.5 ? turn : 1);
    return [
      [-1, -0.003],
      [-1, high * 0.7],
      [-0.82, high],
      [0.82, high],
      [1, high * 0.7],
      [1, -0.003],
    ].map(([x, y]) =>
      q
        .clone()
        .addScaledVector(across, x * wide)
        .addScaledVector(up, y)
        .toArray(),
    );
  });
  if (closed) rows.push(rows[0]);
  const middle = V.reduce((s, q) => s.add(q), new T.Vector3()).divideScalar(n);
  // The strip as a whole faces the cabin, seen from behind its own middle.
  return surface(d, rows, material, {
    toward: () => eye.clone().sub(middle).toArray(),
    crease: 35,
  });
}

/**
 * The frame round a window pane seen from inside. `loop` is the pane's outline in the skin; the
 * frame covers the cut edge, its opening `lap` smaller with corners rounded by `radius`, and it
 * reaches `width` beyond the pane. `inset` is how far it stands off the skin.
 */
export function paneFrame(
  d,
  loop,
  material,
  { side, width = 0.035, lap = 0.012, inset = 0.024, radius = 0.05 },
) {
  const V = loop.map((q) => new T.Vector3(...q)),
    n = V.length,
    centre = V.reduce((s, q) => s.add(q), new T.Vector3()).divideScalar(n),
    normal = new T.Vector3();
  for (let i = 0; i < n; i++)
    normal.add(
      V[i]
        .clone()
        .sub(centre)
        .cross(V[(i + 1) % n].clone().sub(centre)),
    );
  normal.normalize();
  if (normal.x * side > 0) normal.negate();
  // Inner and outer edges with the same number of points, corner arcs against corner points.
  const inner = [],
    outer = [];
  for (let i = 0; i < n; i++) {
    const q = V[i],
      from = V[(i + n - 1) % n].clone().sub(q),
      to = V[(i + 1) % n].clone().sub(q),
      a = from.length(),
      b = to.length();
    from.divideScalar(a);
    to.divideScalar(b);
    // Away from the pane: against the bisector of the corner, scaled to keep the width.
    const out = to.clone().sub(from).normalize().cross(normal).normalize();
    if (out.dot(q.clone().sub(centre)) < 0) out.negate();
    const half = Math.sqrt(Math.max(0.12, (1 - from.dot(to)) / 2)),
      off = (by) => q.clone().addScaledVector(out, by / half);
    if (from.dot(to) < -0.8) {
      inner.push(off(-lap));
      outer.push(off(width));
      continue;
    }
    const r = Math.min(radius, a * 0.45, b * 0.45),
      corner = off(-lap);
    for (let k = 0; k <= 3; k++) {
      const t = k / 3;
      inner.push(
        corner
          .clone()
          .addScaledVector(from, r * (1 - t) * (1 - t))
          .addScaledVector(to, r * t * t),
      );
      outer.push(off(width));
    }
  }
  const rows = inner.map((q, i) => {
    const o = outer[i];
    return [
      q.clone().addScaledVector(normal, 0.001),
      q.clone().addScaledVector(normal, inset * 0.75),
      q.clone().lerp(o, 0.18).addScaledVector(normal, inset),
      q.clone().lerp(o, 0.88).addScaledVector(normal, inset),
      o.clone().addScaledVector(normal, inset * 0.4),
    ].map((v) => v.toArray());
  });
  surface(d, rows, material, { toward: () => normal.toArray(), closed: false, crease: 45 });
  surface(d, [rows.at(-1), rows[0]], material, { toward: () => normal.toArray(), crease: 45 });
}

/** A gauge of something the simulation has no signal for and that stands still in flight (fuel in
 * a tank): a printed face with its needle fixed at `reading`, at no cost in draw calls. */
export function fixedDial(
  parent,
  name,
  at,
  radius,
  { range, ticks, caption, reading, labels, bands = [], style = 'period', segments = 20 },
) {
  const s = GAUGE_STYLES[style],
    [[low, from], [high, to]] = evenSweep(...range),
    angle = (v) => from + ((to - from) * (v - low)) / (high - low),
    gap = (ticks[1] - ticks[0]) / 4,
    frame = group(parent, name, at),
    minor = [];
  for (let v = low; v <= high + 1e-9; v += gap) minor.push(v);
  frame.add(
    printed(
      faceDisc(radius, -0.0018),
      dialArt({ angle, major: ticks, minor, labels, bands, caption, style }),
      radius * 2,
    ),
  );
  frame.add(swatched(bezelGeometry(radius, { segments }), s.bezel));
  const needle = swatchedParts(needleParts(radius * 0.84, { style }));
  needle.rotation.z = angle(reading);
  needle.position.z = -0.0045;
  frame.add(needle);
  return frame;
}

/** Needle readings at rest, idle, cruise and full power, against engine speed (0 to 1). */
export const running = (idle, cruise, full, still = 0) => [
  [0, still],
  [0.25, idle],
  [0.85, cruise],
  [1, full],
];
/** An even sweep from seven to five o'clock over [low, high]. */
export const evenSweep = (low, high, turn = 2.3) => [
  [low, -turn],
  [high, turn],
];

const GREEN = '#4f9a58',
  RED = '#c23b2c';
/** What each engine gauge shows: range, numerals, caption, readings and limits. The numbers are
 * typical of the Wright Cyclone and the Wasp Junior, not a copy of either type's limits. */
const ENGINE = {
  manifold: [[10, 50], [10, 20, 30, 40, 50], 'MAN PRESS', running(15, 29, 38, 29.9), [24, 34], 43],
  'fuel-pressure': [[0, 25], [0, 5, 10, 15, 20, 25], 'FUEL PSI', running(12, 15, 16), [14, 17], 18],
  'oil-pressure': [[0, 200], [0, 50, 100, 150, 200], 'OIL PSI', running(55, 82, 88), [70, 95], 105],
  'oil-temperature': [[0, 120], [0, 40, 80, 120], 'OIL C', running(45, 66, 74, 15), [60, 85], 95],
  'cylinder-temperature': [
    [0, 350],
    [0, 100, 200, 300],
    'CYL C',
    running(130, 195, 215, 15),
    [150, 230],
    260,
  ],
  'carburetor-air': [[-40, 80], [-40, 0, 40, 80], 'CARB C', running(18, 24, 28, 15), [15, 38], 50],
};
/** Left and right gauges of one engine quantity: `spots` are the two centres, left engine first. */
export function enginePair(ins, quantity, spots, radius, segments = 20) {
  const [range, ticks, caption, reads, [low, high], limit] = ENGINE[quantity];
  spots.forEach((at, i) => {
    ins.dial(
      `${quantity}-${i ? 'right' : 'left'}`,
      at,
      radius,
      `engine${i + 1}`,
      evenSweep(...range),
      ticks,
      caption,
      {
        reads,
        bands: [[low, high, GREEN]],
        marks: [[limit, RED]],
        responseSeconds: 0.4,
        bezel: { segments },
      },
    );
  });
}
/** The same quantity on one dial with a needle for each engine, as the Beech 18 has it. */
export function engineTwin(ins, quantity, at, radius, segments = 24) {
  const [range, ticks, caption, reads, [low, high], limit] = ENGINE[quantity];
  ins.twin(
    quantity,
    at,
    radius,
    [
      { label: 'left', source: 'engine1', reads },
      { label: 'right', source: 'engine2', reads, kind: 'thin' },
    ],
    evenSweep(...range),
    ticks,
    caption,
    {
      bands: [[low, high, GREEN]],
      marks: [[limit, RED]],
      responseSeconds: 0.4,
      bezel: { segments },
    },
  );
}
/** The pair of tachometers, in hundreds of revolutions a minute as they are printed. */
export function tachometers(ins, spots, radius, { sources = ['rpm1', 'rpm2'], limit, cruise }) {
  const ticks = [0, 5, 10, 15, 20, 25, 30].map((n) => n * 100);
  spots.forEach((at, i) => {
    ins.dial(
      i ? 'rpm-right' : 'rpm-left',
      at,
      radius,
      sources[i],
      evenSweep(0, 3000),
      ticks,
      'RPM X100',
      {
        tickLabels: Object.fromEntries(ticks.map((v) => [v, String(v / 100)])),
        minorStep: 100,
        bands: [[...cruise, GREEN]],
        marks: [[limit, RED]],
        responseSeconds: 0.25,
        bezel: { segments: 24 },
      },
    );
  });
}
