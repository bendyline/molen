/** Control plates: the switch panels of a flight deck, as a printed face with real keys, toggles
 * and knobs standing on it.
 *
 * `controlPlate(parent, name, { size, items, ... })` draws one, facing local -Z. Its face is art in
 * the cockpit's shared gauge picture (`gauge-atlas.mjs`): legends in the cockpit font, outlines,
 * key tops, lamps, small meters. Keys stand proud with their printed tops; toggles, guards and
 * knobs are turned parts in flat colours of the same picture. So a whole overhead panel joins the
 * gauges' one mesh and costs a few thousand triangles, not one material per colour.
 *
 * Items are what the factory functions below return, placed in metres from the plate's middle as
 * the crew reads it: x to the right, y up. Plates with the same items share one piece of art, so
 * give a captain's and a first officer's unit the same list.
 *
 * `density` is the print's pixels per metre. The picture holds about a million pixels and art
 * shrinks together past that: keep far plates (overhead, breakers) near 900, near ones to 1500.
 *
 * Digits that must glow at night are not print: a `digits` window hands its figures to `lit`.
 */
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { artText, artTextWidth, printed, swatchedParts } from './gauge-atlas.mjs';
import { group, T } from './mesh-kit.mjs';

const PI = Math.PI,
  /** Art is drawn in millimetres: the picture's outlines keep three decimals. */
  MM = 1000,
  ATLAS_DENSITY = 2900,
  SHADE = '#14171a';
const round = (v) => Math.round(v * 100) / 100;

/** `n` even steps from `a` to `b`. */
export const spread = (n, a, b) =>
  Array.from({ length: n }, (_, i) => (n === 1 ? (a + b) / 2 : a + ((b - a) * i) / (n - 1)));

/**
 * Lay a legend out inside `maxWidth` by `maxHeight`: one line at `height` when it fits, else broken
 * at a space into the two lines that letter largest (MASTER over WARN, as push-lights read), shrunk
 * only as far as the widest line or the stack's height needs. A `\n` in `text` fixes the lines.
 * Lines sit 1.4 letter heights apart. Returns `{ lines, height }`.
 */
export function fitLegend(text, maxWidth, maxHeight, height) {
  const value = String(text),
    words = value.split(' ');
  const options = value.includes('\n')
    ? [value.split('\n')]
    : [
        [value],
        ...words
          .slice(1)
          .map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]),
      ];
  let best;
  for (const lines of options) {
    const size = Math.min(
      height,
      maxHeight / (lines.length * 1.4 - 0.4),
      ...lines.map((line) => maxWidth / Math.max(1e-6, artTextWidth(line, 1))),
    );
    // A tie keeps the earlier layout: one line before two.
    if (!best || size > best.height * (1 + 1e-9)) best = { lines, height: size };
  }
  return best;
}

/** A part turned about -Z from a [radius, z] profile, its corners kept sharp. */
function turned(profile, n) {
  const positions = [],
    normals = [];
  for (let k = 0; k < profile.length - 1; k++) {
    const [r0, z0] = profile[k],
      [r1, z1] = profile[k + 1],
      l = Math.hypot(r1 - r0, z1 - z0) || 1,
      nr = (z0 - z1) / l,
      nz = (r1 - r0) / l;
    const at = (a, r, z) => {
      positions.push(r * Math.cos(a), r * Math.sin(a), z);
      normals.push(nr * Math.cos(a), nr * Math.sin(a), nz);
    };
    for (let i = 0; i < n; i++) {
      const a = (2 * PI * i) / n,
        b = (2 * PI * (i + 1)) / n;
      if (r0 > 0) {
        at(a, r0, z0);
        at(b, r1, z1);
        at(b, r0, z0);
      }
      if (r1 > 0) {
        at(a, r0, z0);
        at(a, r1, z1);
        at(b, r1, z1);
      }
    }
  }
  return shaped(positions, normals);
}
function shaped(positions, normals) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute((positions.length / 3) * 2, 2));
  return g;
}
/** The four sides of a block `w` by `h` at pilot's [x, y], from depth z0 out to z1, drawn in by
 * `inset` at its face. */
function flanks(x, y, w, h, z0, z1, inset) {
  const positions = [],
    normals = [],
    ring = (i, z) => {
      const a = w / 2 - i,
        b = h / 2 - i;
      return [
        [-x - a, y - b, z],
        [-x + a, y - b, z],
        [-x + a, y + b, z],
        [-x - a, y + b, z],
      ];
    },
    out = [
      [0, -1, 0],
      [1, 0, 0],
      [0, 1, 0],
      [-1, 0, 0],
    ],
    foot = ring(0, z0),
    top = ring(inset, z1);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    for (const p of [foot[i], top[j], foot[j], foot[i], top[i], top[j]]) {
      positions.push(...p);
      normals.push(...out[i]);
    }
  }
  return shaped(positions, normals);
}

/** Seven-segment figures facing -Z, reading toward -X, centred: `0-9`, `-`, `+` and spaces. */
export function segmentGeometry(text, height) {
  const w = height * 0.5,
    step = height * 0.74,
    t = height * 0.11,
    chars = [...String(text)],
    positions = [],
    normals = [];
  const bars = [
    // The segments a to g as [x, y, w, h] about the figure's middle.
    [0, 0.5, 1, 0],
    [0.5, 0.25, 0, 1],
    [0.5, -0.25, 0, 1],
    [0, -0.5, 1, 0],
    [-0.5, -0.25, 0, 1],
    [-0.5, 0.25, 0, 1],
    [0, 0, 1, 0],
  ];
  const lit = {
    0: 'abcdef',
    1: 'bc',
    2: 'abged',
    3: 'abgcd',
    4: 'fgbc',
    5: 'afgcd',
    6: 'afgedc',
    7: 'abc',
    8: 'abcdefg',
    9: 'abcdfg',
    '-': 'g',
  };
  const box = (cx, cy, bw, bh) => {
    const [x0, x1, y0, y1] = [cx - bw / 2, cx + bw / 2, cy - bh / 2, cy + bh / 2];
    positions.push(x0, y0, 0, x0, y1, 0, x1, y1, 0, x0, y0, 0, x1, y1, 0, x1, y0, 0);
    for (let i = 0; i < 6; i++) normals.push(0, 0, -1);
  };
  chars.forEach((ch, n) => {
    const cx = ((chars.length - 1) / 2 - n) * step;
    if (ch === '+') {
      box(cx, 0, w * 0.8, t);
      box(cx, 0, t, w * 0.8);
    }
    for (const s of lit[ch] ?? '') {
      const [bx, by, across] = bars['abcdefg'.indexOf(s)];
      box(
        cx - bx * (w - t),
        by * (height - t),
        across ? w - t * 1.2 : t,
        across ? t : height / 2 - t * 0.7,
      );
    }
  });
  return shaped(positions, normals);
}

/** What an item draws with: `p.rect`, `p.text`... print; `p.raise`, `p.turn`, `p.part` build. */
function pen(w, h, depth, ink, colour) {
  const art = [],
    parts = [],
    faces = [],
    lamps = [];
  const face = (x, y, fw, fh, z) => {
    const u = (v) => 0.5 + v / w,
      v = (q) => 0.5 - q / h,
      [x0, x1, y0, y1] = [x - fw / 2, x + fw / 2, y - fh / 2, y + fh / 2];
    for (const [px, py] of [
      [x1, y0],
      [x1, y1],
      [x0, y1],
      [x1, y0],
      [x0, y1],
      [x0, y0],
    ])
      faces.push([-px, py, z, u(px), v(py)]);
  };
  const p = {
    ink,
    colour,
    depth,
    rect(x, y, rw, rh, fill, { r = 0, stroke, line = 0.0004 } = {}) {
      art.push(
        `<rect x="${round((x - rw / 2) * MM)}" y="${round((-y - rh / 2) * MM)}" width="${round(rw * MM)}" height="${round(rh * MM)}" rx="${round(r * MM)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${round(line * MM)}"` : ''}/>`,
      );
    },
    disc(x, y, r, fill, { stroke, line = 0.0004 } = {}) {
      art.push(
        `<circle cx="${round(x * MM)}" cy="${round(-y * MM)}" r="${round(r * MM)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${round(line * MM)}"` : ''}/>`,
      );
    },
    line(points, stroke = ink, wide = 0.0005) {
      art.push(
        `<path d="M${points.map(([x, y]) => `${round(x * MM)} ${round(-y * MM)}`).join('L')}" stroke="${stroke}" stroke-width="${round(wide * MM)}" fill="none"/>`,
      );
    },
    /** A legend of capitals `size` high, shrunk or stacked into `max` by `tall`. */
    text(value, x, y, size, { fill = ink, max = Infinity, tall = Infinity, anchor } = {}) {
      const { lines, height } = fitLegend(value, max, tall, size);
      lines.forEach((line, i) => {
        art.push(
          artText(
            line,
            x * MM,
            (-y + (i - (lines.length - 1) / 2) * 1.4 * height) * MM,
            height * MM,
            { fill, anchor },
          ),
        );
      });
    },
    /** Stand the printed patch at [x, y] `high` proud of the plate. */
    raise(x, y, rw, rh, high, { side = SHADE, inset = 0.0008 } = {}) {
      face(x, y, rw - 2 * inset, rh - 2 * inset, -depth - high);
      parts.push([flanks(x, y, rw, rh, -depth, -depth - high, inset), side]);
    },
    /** A turned part standing at [x, y], leaning `tilt` radians up the plate. */
    turn(x, y, profile, colour, { sides = 10, tilt = 0, from = 0 } = {}) {
      parts.push([
        turned(profile, sides)
          .rotateX(tilt)
          .translate(-x, y, -depth - from),
        colour,
      ]);
    },
    block(x, y, bw, bh, z0, z1, colour, inset = 0.0008) {
      parts.push([flanks(x, y, bw, bh, -depth - z0, -depth - z1, inset), colour]);
      const top = new T.PlaneGeometry(bw - 2 * inset, bh - 2 * inset).rotateY(PI);
      parts.push([top.translate(-x, y, -depth - z1), colour]);
    },
    /** A grip `gw` by `gh` across a knob, turned `turn` clockwise. */
    grip(x, y, gw, gh, z0, z1, turn, colour) {
      for (const g of [
        flanks(0, 0, gw, gh, -z0, -z1, 0.0008),
        new T.PlaneGeometry(gw - 0.0016, gh - 0.0016).rotateY(PI).translate(0, 0, -z1),
      ])
        parts.push([g.rotateZ(turn).translate(-x, y, -depth), colour]);
    },
    part: (geometry, colour) => parts.push([geometry, colour]),
    lit: (x, y, text, size, colour) => lamps.push([x, y, text, size, colour]),
  };
  return { p, art, parts, faces, lamps, face };
}

/**
 * Draw one plate at `at` under `parent`. `depth` is how far its face stands off the surface it is
 * bolted to. `screws` prints a fastener in each corner. `lit(geometry, colour, at)` receives the
 * figures of `digits` windows; without it they are left out. `moving` keeps the plate a mesh of its
 * own, for one that moves or that the crew takes hold of.
 */
export function controlPlate(
  parent,
  name,
  {
    at = [0, 0, 0],
    rotation,
    size: [w, h],
    depth = 0.003,
    colour = '#5a6066',
    edge,
    ink = '#e9ebe4',
    density = 1300,
    screws = true,
    items = [],
    lit,
    moving = false,
  },
) {
  const frame = group(parent, name, at);
  if (rotation) frame.rotation.set(...rotation);
  const { p, art, parts, faces, lamps, face } = pen(w, h, depth, ink, colour),
    inset = Math.min(0.0025, depth * 0.6);
  p.rect(0, 0, w, h, colour);
  if (screws)
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const x = sx * (w / 2 - 0.0052),
          y = sy * (h / 2 - 0.0052);
        p.disc(x, y, 0.0021, '#8d9396', { stroke: '#24282b' });
        p.line(
          [
            [x - 0.0013, y - 0.0007],
            [x + 0.0013, y + 0.0007],
          ],
          '#2b3033',
        );
      }
  for (const item of items.flat(4)) if (item) item(p);
  face(0, 0, w - 2 * inset, h - 2 * inset, -depth);
  parts.push([flanks(0, 0, w, h, 0, -depth, inset), edge ?? SHADE]);
  const print = shaped(
    // A corner is [x, y, z, u, v]: only its place belongs here.
    faces.flatMap((corner) => corner.slice(0, 3)),
    faces.flatMap(() => [0, 0, -1]),
  );
  print.setAttribute(
    'uv',
    new T.Float32BufferAttribute(
      faces.flatMap(([, , , u, v]) => [u, v]),
      2,
    ),
  );
  const solid = swatchedParts(parts).geometry,
    q = density / ATLAS_DENSITY;
  frame.add(
    printed(
      mergeGeometries([print, solid]),
      `<g transform="scale(${2 / (w * MM)} ${2 / (h * MM)})">${art.join('')}</g>`,
      [w * q, h * q],
      { moving },
    ),
  );
  if (lit)
    for (const [x, y, text, size, colour] of lamps)
      lit(segmentGeometry(text, size), colour, [at[0] - x, at[1] + y, at[2] - depth - 0.0006]);
  return frame;
}

// ------------------------------------------------------------------------------------------ items

/** A legend standing alone. */
export const legend =
  (x, y, text, { size = 0.0042, ...rest } = {}) =>
  (p) =>
    p.text(text, x, y, size, rest);
/** An engraved box round a group of controls, its title set into the top line. */
export const frame =
  (x, y, w, h, title, { size = 0.0046, fill } = {}) =>
  (p) => {
    p.rect(x, y, w, h, fill ?? 'none', { r: 0.0015, stroke: '#aab0b1', line: 0.0005 });
    if (!title) return;
    const wide = Math.min(w * 0.9, artTextWidth(title, size) + 0.006);
    p.rect(x, y + h / 2, wide, size * 1.5, fill ?? p.colour);
    p.text(title, x, y + h / 2 - size * 0.9, size, { max: w * 0.86 });
  };
/** Any printed line work: `rule([[x, y], ...])`. */
export const rule =
  (points, { colour, wide } = {}) =>
  (p) =>
    p.line(points, colour, wide);
/**
 * A push-button, its printed top standing proud. `text` is on the key, `label` above it on the
 * plate. `lit` colours the text as a glowing legend; `bar` prints a lamp bar across the key.
 */
export const key =
  (
    x,
    y,
    text = '',
    {
      w = 0.018,
      h = 0.014,
      fill = '#262b2f',
      ink = '#cfd4d2',
      label,
      labelSize = 0.0036,
      bar,
      high = 0.0035,
      size = 0.0042,
    } = {},
  ) =>
  (p) => {
    p.rect(x, y, w + 0.0012, h + 0.0012, '#0d0f10', { r: 0.001 });
    p.rect(x, y, w - 0.0008, h - 0.0008, fill, { r: 0.001, stroke: '#4a5156', line: 0.0004 });
    if (bar) p.rect(x, y + (text ? h * 0.24 : 0), w * 0.62, h * 0.16, bar);
    if (text)
      p.text(text, x, y - (bar ? h * 0.14 : 0), size, {
        fill: ink,
        max: w * 0.82,
        tall: h * (bar ? 0.45 : 0.76),
      });
    if (label) p.text(label, x, y + h / 2 + labelSize * 1.05, labelSize, { max: w * 1.7 });
    p.raise(x, y, w, h, high);
  };
/** A square light set flush: an annunciator with its legend, dark until something is wrong. */
export const lamp =
  (x, y, text, { w = 0.022, h = 0.012, fill = '#2b2620', ink = '#a8844a', size = 0.0038 } = {}) =>
  (p) => {
    p.rect(x, y, w, h, fill, { r: 0.0006, stroke: '#0b0c0d', line: 0.0007 });
    if (text) p.text(text, x, y, size, { fill: ink, max: w * 0.86, tall: h * 0.78 });
  };
/** A bat-handled switch: `on` leans it up the plate, `ends` letter its throws. */
export const toggle =
  (
    x,
    y,
    label,
    { on = true, ends, guard, size = 0.0036, metal = '#c6cacb', max = 0.03, lean = 0.42 } = {},
  ) =>
  (p) => {
    p.disc(x, y, 0.0056, '#14171a', { stroke: '#5d6468' });
    if (label) p.text(label, x, y + 0.0155, size, { max, tall: 0.0095 });
    if (ends) {
      p.text(ends[0], x, y + 0.0098, 0.0027, { max });
      if (ends[1]) p.text(ends[1], x, y - 0.0098, 0.0027, { max });
    }
    if (guard) {
      p.block(x, y + 0.002, 0.0125, 0.024, 0.0105, 0.0165, guard);
      for (const s of [-1, 1]) p.block(x + s * 0.0068, y - 0.007, 0.0016, 0.006, 0, 0.0125, guard);
      return;
    }
    p.turn(
      x,
      y,
      [
        [0.0043, 0],
        [0.0043, -0.0025],
        [0.0016, -0.0032],
        [0.0027, -0.0155],
        [0, -0.0172],
      ],
      metal,
      { sides: 6, tilt: on ? lean : -lean },
    );
  };
/**
 * A rotary: 'bar' has a grip across a skirt with a white index, 'round' a plain knob. `turn` is
 * where it points, clockwise from the top (`mark` its index colour); `stops` prints [angle, legend] marks round it.
 */
export const knob =
  (
    x,
    y,
    label,
    {
      r = 0.0095,
      style = 'bar',
      turn = 0,
      stops,
      colour = '#202426',
      mark = '#f0f1ea',
      size = 0.0036,
      high,
    } = {},
  ) =>
  (p) => {
    const tall = high ?? 0.0125;
    for (const [angle, text] of stops ?? []) {
      const s = Math.sin(angle),
        c = Math.cos(angle);
      p.line([
        [x + s * r * 1.12, y + c * r * 1.12],
        [x + s * r * 1.38, y + c * r * 1.38],
      ]);
      if (text) p.text(text, x + s * r * 1.85, y + c * r * 1.78, 0.0029);
    }
    if (label) p.text(label, x, y + r * (stops ? 2.35 : 1.3) + size * 0.6, size, { max: 0.04 });
    const index = (from, to, z, wide) => {
      const g = new T.PlaneGeometry(wide, to - from)
        .rotateY(PI)
        .translate(0, (from + to) / 2, 0)
        .rotateZ(turn);
      p.part(g.translate(-x, y, z), mark);
    };
    if (style === 'bar') {
      p.turn(
        x,
        y,
        [
          [r, 0],
          [r * 0.94, -tall * 0.4],
          [0, -tall * 0.4],
        ],
        colour,
        { sides: 12 },
      );
      p.grip(x, y, r * 0.56, r * 1.86, tall * 0.4, tall, turn, colour);
      index(r * 0.2, r * 0.9, -p.depth - tall - 0.0003, r * 0.14);
    } else {
      p.turn(
        x,
        y,
        [
          [r, 0],
          [r * 0.9, -tall],
          [r * 0.72, -tall * 1.08],
          [0, -tall * 1.08],
        ],
        colour,
        { sides: 12 },
      );
      index(r * 0.25, r * 0.7, -p.depth - tall * 1.08 - 0.0003, r * 0.13);
    }
  };
/** A window of figures: `text` is lit through the plate's `lit`, on black glass. */
export const digits =
  (x, y, w, h, text, { colour = 'amber', label, size, labelSize = 0.0036 } = {}) =>
  (p) => {
    p.rect(x, y, w, h, '#050607', { r: 0.0008, stroke: '#0f1213', line: 0.001 });
    if (label) p.text(label, x, y + h / 2 + labelSize, labelSize, { max: w * 1.4 });
    p.lit(x, y, text, size ?? Math.min(h * 0.62, (w * 0.9) / (text.length * 0.74)), colour);
  };
/** A small meter: `at` (0 to 1) is where its needle stands along `from`..`to` radians. */
export const meter =
  (x, y, r, at, caption, { from = -2.3, to = 2.3, ticks = 9, band } = {}) =>
  (p) => {
    p.disc(x, y, r * 1.1, '#0b0d0e');
    p.disc(x, y, r, '#15181a', { stroke: '#5c6266', line: 0.0006 });
    const at2 = (a, q) => [x + Math.sin(a) * r * q, y + Math.cos(a) * r * q];
    if (band)
      p.line(
        spread(8, band[0], band[1]).map((t) => at2(from + (to - from) * t, 0.84)),
        '#4bb06a',
        r * 0.09,
      );
    for (const t of spread(ticks, 0, 1)) {
      const a = from + (to - from) * t;
      p.line([at2(a, 0.7), at2(a, 0.92)], '#eef0ea', r * 0.045);
    }
    if (caption) p.text(caption, x, y - r * 0.36, r * 0.2, { max: r * 1.2, fill: '#eef0ea' });
    const a = from + (to - from) * at;
    p.line([at2(a + PI, 0.16), at2(a, 0.78)], '#f5f4ec', r * 0.085);
    p.disc(x, y, r * 0.13, '#2b3033');
  };
/** A loudspeaker's perforated cover. */
export const grille =
  (x, y, r, { colour = '#3a4146' } = {}) =>
  (p) => {
    p.disc(x, y, r, colour, { stroke: '#1c2023', line: 0.0012 });
    for (let ring = 0; ring < 5; ring++)
      for (let i = 0; i < (ring ? ring * 6 : 1); i++) {
        const a = (2 * PI * i) / Math.max(1, ring * 6);
        p.disc(
          x + Math.sin(a) * r * 0.2 * ring,
          y + Math.cos(a) * r * 0.2 * ring,
          r * 0.055,
          '#0e1113',
        );
      }
  };
/** Rows of circuit breakers, printed: black collars with their ratings, a legend strip per row. */
export const breakers = (x, y, w, h, columns, rows) => (p) => {
  for (const [r, by] of spread(rows, y + h / 2, y - h / 2).entries()) {
    p.rect(x, by + 0.0125, w * 1.04, 0.0045, '#8d9492');
    for (const [c, bx] of spread(columns, x - w / 2, x + w / 2).entries()) {
      // A few spare positions are blanked, as on every breaker panel.
      if ((r * 7 + c * 5) % 23 === 4) {
        p.disc(bx, by, 0.0032, '#6b7174');
        continue;
      }
      p.disc(bx, by, 0.0058, '#0f1112', { stroke: '#90979a' });
      p.disc(bx, by, 0.0026, '#e3e4dd');
    }
  }
};
