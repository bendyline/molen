/** Cockpit parts the American fighters share: the tub from the canopy rails down, what is bolted to
 * its sills and walls, and the look of their black side-console panels (`console-panels.mjs`
 * draws the panels themselves).
 *
 * Unlike `fighter-tub.mjs`, whose walls follow the skin, this tub is given its own widths: an
 * Eagle's or a Tomcat's walls stand well inboard of the fuselage side. The walls and sills are one
 * node named `cockpit-side-trim`, which tells `cabin-sides.mjs` the type needs no generic fittings.
 * Frame: +Y up, +Z forward, +X the pilot's left.
 */
import { artBox, artDisc, artLine, artText, controlPanel } from './console-panels.mjs';
import {
  artTextWidth,
  artTick,
  faceDisc,
  facePlate,
  printed,
  swatched,
  swatchedParts,
} from './gauge-atlas.mjs';
import { bezelGeometry } from './gauge-faces.mjs';
import { glassScreen } from './glass-screens.mjs';
import { detailKit, group, quad, sheet, T } from './mesh-kit.mjs';

/** Black Dzus-fastened panels with white legends, on a console of the same black. */
export const CONSOLE = {
  face: '#25292c',
  ink: '#e2e4dc',
  line: '#0d0f10',
  edge: '#1b1e20',
  knob: '#101214',
  key: '#4a5154',
};
/** Dark gull grey (FS 36231), the interior colour of US fighters. */
export const GULL = {
  face: '#565d62',
  ink: '#eceee8',
  line: '#33393d',
  edge: '#50575c',
  knob: '#17191b',
  key: '#2a2e31',
};

/** `rows` of [z, ...values] aft to forward, read at `z` along straight lines. */
export function between(rows, z) {
  const i = Math.max(
      1,
      rows.findIndex((row) => row[0] >= z),
    ),
    b = z > rows.at(-1)[0] ? rows.at(-1) : rows[i],
    a = z > rows.at(-1)[0] ? rows.at(-2) : rows[i - 1],
    t = Math.max(0, Math.min(1, (z - a[0]) / (b[0] - a[0])));
  return a.map((v, k) => v + (b[k] - v) * t);
}

/**
 * Build the tub. `rails` is the canopy sill's outboard edge, [z, x, y] aft to forward. `floor` and
 * `deck` are heights, `outer` the consoles' outboard half-width (a number, or a function of z),
 * `foot` the walls' half-width at the floor, `inner` the consoles' inboard half-width. `z` is
 * { aft, seat, console, front }: the ends of the walls, and of the consoles. `ledge` is the flat
 * sill inboard of the rail: { wide (a number, or a function of z: it narrows beside the panel),
 * drop (below the rail), lip (its inboard face) }. `paint` is
 * { wall, sill, deck, floor, bulkhead }. `ends` says which bulkheads to build, aft and front;
 * `trim` puts the walls of a second cockpit in the first one's kit. Returns { trim, ledgeAt(side, z, in), wallAt(side, z, y) }:
 * a point on the ledge `in` metres from its inboard edge, and one on the wall with its lean.
 */
export function fighterCell(
  cabin,
  d,
  {
    rails,
    floor,
    deck,
    outer,
    foot,
    inner,
    z,
    trim = detailKit(cabin, 'cockpit-side-trim'),
    ends = [true, true],
    ledge: { wide = 0.07, drop = 0.03, lip = 0.03 } = {},
    paint,
  },
) {
  const out = typeof outer === 'function' ? outer : () => outer,
    broad = typeof wide === 'function' ? wide : () => wide,
    low = foot === undefined ? out : typeof foot === 'function' ? foot : () => foot;
  const column = (at) => {
    const [, x, y] = between(rails, at),
      sill = Math.max(0.05, x - broad(at));
    return [
      [low(at), floor],
      [out(at), deck],
      [sill + 0.006, y - drop - lip],
      [sill, y - drop - 0.006],
      [sill + 0.006, y - drop],
      [x, y - drop + 0.006],
    ];
  };
  const stops = [
    ...new Set([
      z.aft,
      ...rails.map(([at]) => at).filter((at) => at > z.aft + 0.02 && at < z.front - 0.02),
      z.front,
    ]),
  ];
  for (const side of [1, -1])
    for (let i = 0; i + 1 < stops.length; i++) {
      const a = column(stops[i]),
        b = column(stops[i + 1]);
      for (let j = 0; j + 1 < a.length; j++)
        quad(
          trim,
          [side * a[j][0], a[j][1], stops[i]],
          [side * b[j][0], b[j][1], stops[i + 1]],
          [side * b[j + 1][0], b[j + 1][1], stops[i + 1]],
          [side * a[j + 1][0], a[j + 1][1], stops[i]],
          j < 2 ? paint.wall : paint.sill,
          j < 4 ? [-side, 0, 0] : [0, 1, 0],
        );
    }
  // Floor, console tops, their inboard faces and ends.
  for (let i = 0; i + 1 < stops.length; i++) {
    const [a, b] = [stops[i], stops[i + 1]];
    quad(
      d,
      [low(a), floor, a],
      [low(b), floor, b],
      [-low(b), floor, b],
      [-low(a), floor, a],
      paint.floor,
      [0, 1, 0],
    );
  }
  const edges = [z.seat, ...stops.filter((at) => at > z.seat && at < z.console), z.console];
  for (const side of [1, -1]) {
    for (let i = 0; i + 1 < edges.length; i++) {
      const [a, b] = [edges[i], edges[i + 1]];
      quad(
        d,
        [side * inner, deck, a],
        [side * inner, deck, b],
        [side * out(b), deck, b],
        [side * out(a), deck, a],
        paint.deck,
        [0, 1, 0],
      );
    }
    quad(
      d,
      [side * inner, floor, z.seat],
      [side * inner, floor, z.console],
      [side * inner, deck, z.console],
      [side * inner, deck, z.seat],
      paint.deck,
      [-side, 0, 0],
    );
    for (const [end, facing] of [
      [z.seat, -1],
      [z.console, 1],
    ])
      sheet(
        d,
        [
          [side * inner, floor, end],
          [side * low(end), floor, end],
          [side * out(end), deck, end],
          [side * inner, deck, end],
        ],
        paint.deck,
        [0, 0, facing],
      );
  }
  // The bulkhead behind the seat and the one ahead of the pedals.
  for (const [end, facing] of [
    [z.aft, 1],
    [z.front, -1],
  ].filter((_, i) => ends[i])) {
    const half = column(end).toSpliced(3, 2);
    sheet(
      d,
      [...half.map(([x, y]) => [x, y, end]), ...half.map(([x, y]) => [-x, y, end]).reverse()],
      paint.bulkhead,
      [0, 0, facing],
    );
  }
  const ledgeAt = (side, at, inside = broad(at) / 2) => {
    const [, x, y] = between(rails, at);
    return [side * (x - broad(at) + inside), y - drop + 0.003, at];
  };
  const across = (at, y) => {
      const c = column(at),
        [p, q] = y >= deck ? [c[1], c[2]] : [c[0], c[1]],
        t = (y - p[1]) / (q[1] - p[1]);
      return { x: p[0] + (q[0] - p[0]) * t, lean: Math.atan2(q[0] - p[0], q[1] - p[1]) };
    },
    wallAt = (side, at, y) => {
      const { x, lean } = across(at, y);
      // The walls close in toward the windscreen: `yaw` follows them.
      const yaw = Math.atan2(across(at + 0.06, y).x - across(at - 0.06, y).x, 0.12);
      return { at: [side * x, y, at], lean, yaw };
    };
  return { trim, ledgeAt, wallAt };
}

/** A group on a side wall at `spot` (from `wallAt`), its local -Z into the cockpit, +Y up. */
export function onWall(parent, name, side, { at, lean, yaw = 0 }, out = 0.003) {
  const g = group(parent, name, [at[0] - side * out, at[1], at[2]]);
  g.rotation.order = 'YXZ';
  g.rotation.set(lean, side * (Math.PI / 2 + yaw), 0);
  return g;
}
/** A control panel, or a plain access cover, lying on a side wall, `out` metres proud of it. */
export function wallPanel(parent, name, side, spot, { out, ...options }) {
  return controlPanel(onWall(parent, `${name}-mount`, side, spot, out), name, {
    rotation: [0, 0, 0],
    thick: 0.003,
    ...options,
  });
}

/** Printed throttle slots with their stops, for a quadrant panel's `draw`. */
export const throttleSlots =
  (xs, length, middle = 0, { ink = CONSOLE.ink, words = ['MAX', 'MIL', 'IDLE', 'OFF'] } = {}) =>
  () =>
    xs
      .map(
        (x, i) =>
          artBox(x, middle, 12, length, '#08090a', 'rx="4"') +
          words
            .map((word, k) => {
              const y = middle + ((k / (words.length - 1)) * 0.84 - 0.42) * length;
              return (
                artLine([x + 7, y], [x + 12, y], 0.9, ink) +
                (i === xs.length - 1 ? artText(word, x + 21, y, 3.6, { fill: ink }) : '')
              );
            })
            .join(''),
      )
      .join('');

/** A canopy lock lug: a bright forged hook in a dark socket on the sill. */
export function sillLug(d, [x, y, z], metal, dark, scale = 1) {
  const s = scale;
  d.box([0.046 * s, 0.008, 0.066 * s], [x, y + 0.004, z], dark);
  d.box([0.026 * s, 0.022 * s, 0.034 * s], [x, y + 0.016 * s, z], metal);
}

/** The bar pilots pull themselves up by on the canopy bow, standing off it on two feet. */
export function bowHandle(d, points, material, radius = 0.007) {
  d.path(points, radius, material);
}

/** Round cap-head fasteners along a line, six-sided: a riveted frame at arm's length. */
export function rivets(d, points, material, radius = 0.0045, normal = [0, 0, -1]) {
  const turn = new T.Quaternion().setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    new T.Vector3(...normal).normalize(),
  );
  for (const p of points)
    d.add(
      new T.CylinderGeometry(radius * 0.7, radius, 0.003, 6).applyQuaternion(turn),
      material,
      p,
    );
}

/** A round cathode-ray scope in its bezel: a threat-warning azimuth indicator, its rings and clock
 * marks lit and nothing on it. */
export function warningScope(parent, name, at, radius, colour = '#58d27e') {
  const g = group(parent, name, at),
    faint = `${colour}88`;
  let art = artDisc(1, '#101513') + artDisc(0.86, '#07130c');
  for (const r of [0.3, 0.62]) art += artRing(r, 0.022, faint);
  for (let i = 0; i < 12; i++)
    art += artTick((i * Math.PI) / 6, 0.74, i % 3 ? 0.8 : 0.84, 0.026, colour);
  art +=
    artLine([-0.08, 0], [0.08, 0], 0.03, colour) + artLine([0, -0.08], [0, 0.08], 0.03, colour);
  g.add(printed(faceDisc(radius, -0.0018), art, radius * 2));
  g.add(swatched(bezelGeometry(radius), '#1b1f21'));
  return g;
}
const artRing = (r, width, stroke) =>
  `<circle r="${r}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;

/** Rows of circuit breakers, black caps with their ratings, `pitch` millimetres apart. */
export const breakers =
  (columns, rows, pitch = 21) =>
  () => {
    let art = '';
    for (let i = 0; i < columns; i++)
      for (let j = 0; j < rows; j++) {
        const x = (i - (columns - 1) / 2) * pitch,
          y = (j - (rows - 1) / 2) * pitch * 1.15;
        art += artDisc(5.6, '#8b9194', x, y - 1.5) + artDisc(4.6, '#0b0d0e', x, y - 1.5);
        art += artBox(x, y + 7.6, 11, 1.6, '#a9aeac');
      }
    return art;
  };
/**
 * A square display in the eight-sided bezel of the Tomcat's: `size` across the frame and `lit`
 * across the glass, `keys` on each side. `options` go to `glassScreen` (page, style, ...).
 */
export function octagonScreen(
  parent,
  name,
  { at, size: [w, h], lit, keys = 5, deep = 0.06, options },
) {
  const cut = 0.12,
    ring = [
      [-0.5, cut - 0.5],
      [cut - 0.5, -0.5],
      [0.5 - cut, -0.5],
      [0.5, cut - 0.5],
      [0.5, 0.5 - cut],
      [0.5 - cut, 0.5],
      [cut - 0.5, 0.5],
      [-0.5, 0.5 - cut],
    ].map(([x, y]) => new T.Vector2(x * w, y * h)),
    half = lit / 2 + 0.003,
    shape = new T.Shape(ring);
  shape.holes.push(
    new T.Path(
      [
        [-half, -half],
        [-half, half],
        [half, half],
        [half, -half],
      ].map(([x, y]) => new T.Vector2(x, y)),
    ),
  );
  const plate = new T.ExtrudeGeometry(shape, { depth: deep, bevelEnabled: false }),
    parts = [[plate.translate(0, 0, -0.012), '#1d2123']];
  for (let i = 0; i < keys; i++) {
    const s = ((i + 0.5) / keys - 0.5) * lit * 1.02;
    for (const e of [-1, 1])
      parts.push(
        [
          new T.BoxGeometry(0.0115, 0.0085, 0.005).translate(s, (e * (half + h / 2)) / 2, -0.0135),
          '#737b7e',
        ],
        [
          new T.BoxGeometry(0.0085, 0.0115, 0.005).translate((e * (half + w / 2)) / 2, s, -0.0135),
          '#737b7e',
        ],
      );
  }
  group(parent, `${name}-bezel`, at).add(swatchedParts(parts));
  return glassScreen(parent, name, { ...options, at, size: [lit, lit], bezel: false });
}
/**
 * An indicator of vertical tapes: `face` is art in millimetres about the middle (y down), and each
 * of `tapes` { name, x, from, to, source, keys } a white index moving between heights `from` and
 * `to` (metres from the middle) with [signal, share of the travel] `keys`.
 */
export function tapeIndicator(ins, parent, name, { at, size: [w, h], face, tapes }) {
  const g = group(parent, name, at),
    [fw, fh] = [w * 960, h * 970];
  g.add(swatched(new T.BoxGeometry(w, h, 0.012).translate(0, 0, 0.0055), '#1b1f21'));
  g.add(
    printed(
      facePlate(fw / 1000, fh / 1000, -0.0008),
      `<g transform="scale(${2 / fw} ${2 / fh})">${artBox(0, 0, fw, fh, '#0b0e0f')}${face}</g>`,
      [w * 1.1, h * 1.1],
    ),
  );
  for (const tape of tapes) {
    const { name: label, x, from, to, source, keys, width = 0.007, colour = '#f4f3e8' } = tape,
      index = group(g, label, [-x, from, -0.0018]);
    index.add(swatchedParts([[new T.BoxGeometry(width, 0.0028, 0.001), colour]], { moving: true }));
    ins.bindings.push({
      node: index.name,
      source,
      property: 'position',
      axis: 'y',
      keys: keys.map(([signal, share]) => [signal, share * (to - from)]),
      responseSeconds: 0.2,
    });
    ins.available(label, source, index.name);
  }
  return g;
}
/** A tape's printed scale: ticks with their numbers, on the line `x` between two heights in mm. */
export function tapeScale(x, from, to, labels, { side = 1, ink = '#eceadf', size = 5.4 } = {}) {
  let art = artLine([x, -from], [x, -to], 0.7, ink);
  labels.forEach((label, i) => {
    const y = -(from + ((to - from) * i) / (labels.length - 1));
    art += artLine([x, y], [x + side * 3, y], 0.9, ink);
    if (label !== '') art += artText(String(label), x + side * 8, y, size, { fill: ink });
  });
  return art;
}
/** A key cap printed for a keypad plate's `draw`: a pale or dark cap in its dark surround, its
 * legend on it. Millimetres about the plate's middle, y down. */
export const keyArt = (x, y, w, h, label = '', { cap = '#cfd3ce', ink = '#15181a', size } = {}) => {
  let art =
    artBox(x, y, w + 2, h + 2, '#07090a', 'rx="1.6"') +
    artBox(x, y, w, h, cap, 'rx="1.2"') +
    artBox(x, y + h / 2 - 0.7, w - 1.6, 0.9, '#00000040');
  if (label) {
    const tall = size ?? h * 0.56,
      room = (w - 2) / artTextWidth(label, tall);
    art += artText(label, x, y, tall * Math.min(1, room), { fill: ink });
  }
  return art;
};
/**
 * A display in a deep bezel with its line-select keys: `size` [w, h] over the bezel, `lit` [w, h]
 * of the glass, `keys` { top, bottom, left, right } along its sides and `knobs` as `glassScreen`
 * takes them. `rotation` turns it about `at`, the middle of the glass. `options` go to
 * `glassScreen` (page, style, engine, ...).
 */
export function keyedScreen(
  parent,
  name,
  { at, rotation, size: [w, h], lit: [lw, lh], keys, knobs, colour, keyColour, options },
) {
  const [side, end] = [(w - lw) / 2, (h - lh) / 2];
  return glassScreen(parent, name, {
    ...options,
    at,
    rotation,
    size: [lw, lh],
    bezel: {
      around: { left: side, right: side, top: end, bottom: end },
      depth: 0.016,
      colour: colour ?? '#1d2124',
      keyColour: keyColour ?? '#6d7579',
      keys,
      knobs,
    },
  });
}
