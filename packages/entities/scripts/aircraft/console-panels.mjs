/** Side consoles, sub-panels, padded sills and hoods for single-seat cockpits.
 *
 * `controlPanel` draws one bolted panel from a few words: a printed plate (legends, dial scales,
 * placards and lit captions in the cockpit's shared gauge picture) with the knobs, switches and
 * guards standing on it as real geometry in the same picture. However many panels a cockpit has,
 * they join its gauges in one mesh. Plates face the pilot along local -Z like instruments; use
 * `ON_TOP` as the rotation of one lying on a console, read looking forward.
 *
 * A row is a string of controls spread over the plate's width, `kind:LABEL/colour*count`:
 *   k knob   K selector (bar knob)   t toggle   T toggle, down   g guarded switch
 *   b pushbutton   c lit caption   w window (LABEL is its reading)   d small dial
 *   o round vent or connector   h push button in a yellow and black surround   s lever slot
 *   x space
 * Labels take `_` for a space. `{ row, h }` gives a row more or less height than the others.
 *
 * `sweep` runs a section along a line (a padded sill, a canopy rail) and `hood` makes the
 * coaming over an instrument panel, with the thickness a real one has.
 */
import { smoothSurface } from '../surface-normals.mjs';
import {
  artArc,
  artBox,
  artDisc,
  artLine,
  artText,
  artTextWidth,
  facePlate,
  polar,
  printed,
  swatchedParts,
} from './gauge-atlas.mjs';
import { group, T } from './mesh-kit.mjs';

export const ON_TOP = [Math.PI / 2, 0, 0];

const geometryOf = (positions) => {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
};
/** A round stub from z = 0 toward the pilot, its end moved by `lean` (x, y): a knob or a bat. */
export function stub(rBase, rEnd, height, sides = 12, lean = [0, 0], at = [0, 0, 0]) {
  const positions = [],
    [x, y, z] = at,
    ring = (r, h, dx, dy, i) => {
      const a = (i / sides) * Math.PI * 2;
      return [x + dx + Math.cos(a) * r, y + dy + Math.sin(a) * r, z - h];
    };
  for (let i = 0; i < sides; i++) {
    const a = ring(rBase, 0, 0, 0, i),
      b = ring(rBase, 0, 0, 0, i + 1),
      c = ring(rEnd, height, ...lean, i + 1),
      e = ring(rEnd, height, ...lean, i);
    positions.push(...a, ...c, ...b, ...a, ...e, ...c);
    positions.push(x + lean[0], y + lean[1], z - height, ...c, ...e);
  }
  return geometryOf(positions);
}
/** A block standing on z = 0 toward the pilot, open behind; `tip` tapers its face. */
export function block(w, h, depth, at = [0, 0, 0], tip = 1) {
  const [x, y, z] = at,
    base = [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2, h / 2],
      [-w / 2, h / 2],
    ].map(([u, v]) => [x + u, y + v, z]),
    face = base.map(([u, v]) => [x + (u - x) * tip, y + (v - y) * tip, z - depth]);
  const positions = [...face[0], ...face[2], ...face[1], ...face[0], ...face[3], ...face[2]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    positions.push(...base[i], ...face[j], ...base[j], ...base[i], ...face[i], ...face[j]);
  }
  return geometryOf(positions);
}

const LOOK = {
  face: '#24282b',
  ink: '#e6e8e0',
  line: '#0e1112',
  knob: '#15181a',
  mark: '#e8e9e2',
  metal: '#aeb5b4',
  key: '#3a4044',
};
const COLOURS = {
  red: '#b3342a',
  yellow: '#d9a92c',
  green: '#4fae62',
  amber: '#e09a35',
  white: '#dcdcd2',
  blue: '#4c86b4',
  black: '#121517',
  grey: '#8a9295',
  orange: '#d8702c',
};
/** Yellow and black stripes filling a `w` by `h` box at x, y. */
export function hazardArt(x, y, w, h, pitch = 5) {
  let art = artBox(x, y, w, h, '#dcae2e');
  // Slanted bands, each clipped to the box by its own corners.
  for (let u = -h; u < w; u += pitch * 2) {
    const clip = (a, b) => [Math.max(0, Math.min(w, a)), b],
      points = [clip(u, h), clip(u + pitch, h), clip(u + pitch + h, 0), clip(u + h, 0)].map(
        ([px, py]) =>
          `${Math.round((x - w / 2 + px) * 10) / 10} ${Math.round((y - h / 2 + py) * 10) / 10}`,
      );
    art += `<path d="M${points.join('L')}Z" fill="#161819"/>`;
  }
  return art;
}

/** One control at (x, y) millimetres on the plate, x to the right and y down; `s` its scale. */
const CONTROLS = {
  k({ x, y, s, tint, look }) {
    let art = '';
    for (let i = -4; i <= 4; i++) {
      const [ax, ay] = polar(i * 0.56, 9.6 * s),
        [bx, by] = polar(i * 0.56, (i % 2 ? 10.8 : 11.6) * s);
      art += artLine([x + ax, y + ay], [x + bx, y + by], 0.5 * s, look.ink);
    }
    const angle = 0.56 * (((Math.round(x * 3 + y * 5) % 5) + 5) % 5) - 1.12,
      [px, py] = polar(angle, 4.4 * s);
    return {
      art,
      parts: [
        [stub(7.6 * s, 6.6 * s, 9 * s, 12), tint ?? look.knob],
        [
          stub(1.3 * s, 1.3 * s, 0.5 * s, 4, [0, 0], [-px, -py, -9 * s]),
          tint ? '#1a1d1f' : look.mark,
        ],
      ],
    };
  },
  K({ x, y, s, tint, look }) {
    let art = '';
    for (let i = -2; i <= 2; i++) {
      const [ax, ay] = polar(i * 0.62, 10.6 * s);
      art += artDisc(0.7 * s, look.ink, x + ax, y + ay);
    }
    return {
      art,
      parts: [
        [stub(8 * s, 7.4 * s, 4 * s, 12), look.knob],
        [block(5 * s, 17 * s, 9 * s, [0, 0, -4 * s], 0.8), tint ?? look.knob],
        [block(1 * s, 5 * s, 0.5 * s, [0, 4.4 * s, -13 * s]), look.mark],
      ],
    };
  },
  t: toggle(1),
  T: toggle(-1),
  g({ x, y, s, tint, look }) {
    const colour = tint ?? COLOURS.red;
    return {
      art: artBox(x, y, 14 * s, 25 * s, look.line),
      parts: [
        [block(10.5 * s, 21 * s, 9 * s, [0, 0, 0], 0.82), colour],
        [block(10.5 * s, 3 * s, 11.5 * s, [0, -8.4 * s, 0], 0.9), colour],
      ],
    };
  },
  b: ({ x, y, s, tint, look }) => ({
    art: artBox(x, y, 13.5 * s, 13.5 * s, look.line),
    parts: [[block(11 * s, 11 * s, 3.4 * s, [0, 0, 0], 0.88), tint ?? look.key]],
  }),
  h: ({ x, y, s, tint }) => ({
    art: hazardArt(x, y, 24 * s, 24 * s, 4 * s) + artBox(x, y, 14.5 * s, 14.5 * s, '#121517'),
    parts: [[stub(5.6 * s, 5 * s, 5 * s, 12), tint ?? COLOURS.black]],
  }),
  o: ({ x, y, s, look }) => {
    let art = artDisc(12.4 * s, look.line, x, y) + artDisc(11 * s, '#1b1f21', x, y);
    for (let i = -2; i <= 2; i++)
      art += artLine(
        [x - 8 * s, y + i * 3.4 * s],
        [x + 8 * s, y + i * 3.4 * s],
        1.4 * s,
        '#050607',
      );
    return { art, parts: [] };
  },
  s: ({ x, y, s, tall, look }) => {
    let art = artBox(x, y, 9 * s, tall * 0.86, '#0b0d0e', `rx="${3 * s}"`);
    for (let i = 0; i <= 4; i++)
      for (const side of [-1, 1])
        art += artLine(
          [x + side * 6 * s, y + (i / 4 - 0.5) * tall * 0.76],
          [x + side * 8.5 * s, y + (i / 4 - 0.5) * tall * 0.76],
          0.6,
          look.ink,
        );
    return { art, parts: [] };
  },
  d: ({ x, y, s, look }) => {
    let art = artDisc(11.6 * s, look.line, x, y) + artDisc(10.4 * s, '#111415', x, y);
    for (let i = -5; i <= 5; i++) {
      const [ax, ay] = polar(i * 0.46, 7.8 * s),
        [bx, by] = polar(i * 0.46, 9.8 * s);
      art += artLine([x + ax, y + ay], [x + bx, y + by], 0.6 * s, look.ink);
    }
    const [nx, ny] = polar(-0.9 + (((Math.round(x + y) % 4) + 4) % 4) * 0.5, 8.4 * s);
    return {
      art:
        art +
        artLine([x, y], [x + nx, y + ny], 1.1 * s, '#f2f2ea') +
        artDisc(1.6 * s, '#2a2e30', x, y),
      parts: [],
    };
  },
};
function toggle(way) {
  return ({ x, y, s, tint, look }) => ({
    art:
      artDisc(5.2 * s, look.line, x, y) +
      artLine([x, y - 9 * s], [x, y - 7 * s], 0.7 * s, look.ink) +
      artLine([x, y + 7 * s], [x, y + 9 * s], 0.7 * s, look.ink),
    parts: [
      [stub(3.4 * s, 3.4 * s, 2 * s, 6), '#7d8485'],
      [stub(1.3 * s, 2.1 * s, 12 * s, 6, [0, way * 4.6 * s], [0, 0, -2 * s]), tint ?? look.metal],
    ],
  });
}

/**
 * One word of a panel row, `kind:LABEL/tone`, taken apart. Only a colour after the last slash is a
 * tone, so `k:A/G` keeps its whole label.
 */
export function controlToken(token) {
  const [, toned, tone] = token.match(/^(.+)\/(#[0-9a-f]{3,8}|[a-z]+)$/) ?? [],
    colour = tone?.startsWith('#') ? tone : COLOURS[tone],
    body = colour ? toned : token,
    colon = body.indexOf(':');
  return colon < 0
    ? { kind: body, label: '', colour }
    : { kind: body.slice(0, colon), label: body.slice(colon + 1), colour };
}

/**
 * One panel of `size` [width, height] metres centred at `at` and turned by `rotation`, `thick`
 * proud of what it is bolted to. `look` overrides the plate's colours ({ face, ink, line, knob,
 * mark, metal, key }); `draw(w, h)` adds art in millimetres about the middle (y down). A row of
 * `c:` lamps with `live: 'lit'` is printed dark, with the lamps alight in a group named
 * `<name>-lit` for the caller to show by a signal.
 */
export function controlPanel(
  parent,
  name,
  {
    at = [0, 0, 0],
    rotation = ON_TOP,
    size: [width, height],
    title,
    rows = [],
    look: given,
    thick = 0.004,
    screws = true,
    legend = 3.4,
    density = 0.52,
    draw,
  },
) {
  const look = { ...LOOK, ...given },
    frame = group(parent, name, at),
    w = width * 1000,
    h = height * 1000,
    parts = [];
  frame.rotation.set(...rotation);
  let art =
    artBox(0, 0, w, h, look.face) +
    artBox(0, 0, w - 2.4, h - 2.4, 'none', `stroke="${look.line}" stroke-width="0.9"`);
  const words = (text, x, y, size, room, fill = look.ink) => {
    const label = text.replaceAll('_', ' ');
    if (!label) return '';
    const wide = artTextWidth(label, size);
    return artText(label, x, y, wide > room ? (size * room) / wide : size, { fill });
  };
  const write = (...line) => {
    art += words(...line);
  };
  const head = title ? 8 : 2.5;
  if (title) write(title, 0, -h / 2 + 5.4, legend * 1.15, w - 16);
  const list = rows.map((row) => (typeof row === 'string' ? { row, h: 1 } : { h: 1, ...row })),
    share = list.reduce((sum, row) => sum + row.h, 0);
  let top = -h / 2 + head;
  for (const { row, h: weight, live } of list) {
    const tall = ((h - head - 2.5) * weight) / share,
      items = row
        .split(' ')
        .filter(Boolean)
        .flatMap((token) => {
          const [body, count] = token.split('*');
          return Array.from({ length: Number(count ?? 1) }, () => body);
        });
    const cell = (w - 5) / items.length;
    let burning = '';
    items.forEach((token, i) => {
      const { kind, label, colour } = controlToken(token),
        x = -w / 2 + 2.5 + (i + 0.5) * cell;
      if (kind === 'x') {
        write(label, x, top + tall / 2, legend, cell - 2);
        return;
      }
      if (kind === 'w' || kind === 'c') {
        const box = [Math.min(cell - 3, tall * 3.2), Math.min(tall - 3, 13)],
          lamp = (y, tone) =>
            artBox(x, y, box[0] + 1.6, box[1] + 1.6, look.line) +
            artBox(x, y, ...box, kind === 'c' && tone ? tone : '#0b0f0e') +
            words(
              label,
              x,
              y,
              Math.min(box[1] * 0.5, kind === 'c' ? legend : 6),
              box[0] - 2,
              kind === 'c' && tone ? '#15181a' : (tone ?? (kind === 'c' ? '#8f9592' : '#7fe08e')),
            );
        art += lamp(top + tall / 2, live ? undefined : colour);
        if (live) burning += lamp(0, colour);
        return;
      }
      const above = label ? legend + 2 : 0,
        s = Math.max(0.42, Math.min(1.25, (cell - 1) / 26, (tall - above - 1) / 25)),
        y = top + above + (tall - above) / 2;
      const { art: drawn, parts: made } = CONTROLS[kind]({
        x,
        y,
        s,
        tall: tall - above - 2,
        tint: colour,
        look,
      });
      if (label)
        write(
          label,
          x,
          Math.max(top + legend / 2 + 0.6, y - 12.4 * s - legend * 0.7),
          legend,
          cell - 1,
        );
      art += drawn;
      // Controls are modelled in millimetres with x to the pilot's left, standing on the plate.
      for (const [geometry, tint] of made)
        parts.push([
          geometry.scale(0.001, 0.001, 0.001).translate(-x / 1000, -y / 1000, -thick),
          tint,
        ]);
    });
    if (burning) {
      // The same lamps alight, on a face of their own just proud of the plate.
      const wide = w - 5,
        on = group(frame, `${name}-${live}`, [0, -(top + tall / 2) / 1000, -thick - 0.0006]);
      on.add(
        printed(
          facePlate(wide / 1000, tall / 1000),
          `<g transform="scale(${2 / wide} ${2 / tall})">${artBox(0, 0, wide, tall, look.face)}${burning}</g>`,
          [(wide / 1000) * density, (tall / 1000) * density],
          { moving: true },
        ),
      );
    }
    top += tall;
  }
  if (draw) art += draw(w, h);
  if (screws && w > 40 && h > 24)
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const x = sx * (w / 2 - 4.4),
          y = sy * (h / 2 - 4.4);
        art +=
          artDisc(1.9, '#80878a', x, y) +
          artLine([x - 1.3, y - 0.8], [x + 1.3, y + 0.8], 0.6, '#22272a');
      }
  frame.add(
    printed(
      facePlate(width, height, -thick - 0.0002),
      `<g transform="scale(${2 / w} ${2 / h})">${art}</g>`,
      // Read from a pilot's arm away: fewer pixels a metre than an instrument face.
      [width * density, height * density],
    ),
  );
  parts.push([block(width, height, thick), look.edge ?? look.face]);
  frame.add(swatchedParts(parts));
  return frame;
}

/**
 * Lay panels on a console top, forward to aft: `list` is [length, panel options] pairs starting at
 * `front` and running aft at `x`, `y`, each `width` wide with a small gap between.
 */
export function consolePanels(
  parent,
  prefix,
  { x, y, front, width, tilt = 0, gap = 0.003, look },
  list,
) {
  let z = front;
  return list.map(([length, options], i) => {
    const mid = z - length / 2;
    z -= length;
    if (!options) return undefined;
    return controlPanel(parent, `${prefix}-${i}`, {
      at: [typeof x === 'function' ? x(mid) : x, typeof y === 'function' ? y(mid) : y, mid],
      // Lying on the deck, then tipped inboard with the console top.
      rotation: [Math.PI / 2, tilt, 0],
      size: [width - gap, length - gap],
      ...options,
      look: { ...look, ...options.look },
    });
  });
}

/**
 * A strip of `section` ([inboard, up] offsets, listed from the outboard side over the top) swept
 * along `path` ([x, y, z] points) on one `side` (+1 left, -1 right). Smooth across the section.
 * `outward` turns the faces to the outside of a section listed that way.
 */
export function sweep(
  d,
  side,
  path,
  section,
  material,
  { crease = 50, caps = true, outward = false } = {},
) {
  const positions = [],
    at = (i, j) => [
      path[i][0] - side * section[j][0],
      path[i][1] + section[j][1],
      path[i][2] + (section[j][2] ?? 0),
    ],
    forward = path.at(-1)[2] > path[0][2] ? 1 : -1,
    flip = side * forward < 0 !== outward;
  const tri = (a, b, c) => positions.push(...(flip ? [...a, ...c, ...b] : [...a, ...b, ...c]));
  for (let i = 0; i + 1 < path.length; i++)
    for (let j = 0; j + 1 < section.length; j++) {
      const a = at(i, j),
        b = at(i + 1, j),
        c = at(i + 1, j + 1),
        e = at(i, j + 1);
      tri(a, b, c);
      tri(a, c, e);
    }
  if (caps)
    for (const [i, turn] of [
      [0, false],
      [path.length - 1, true],
    ])
      for (let j = 1; j + 1 < section.length; j++) {
        const fan = [at(i, 0), at(i, j), at(i, j + 1)];
        tri(...(turn ? [fan[0], fan[2], fan[1]] : fan));
      }
  const geometry = geometryOf(positions),
    result = smoothSurface(geometry, crease);
  geometry.dispose();
  return d.add(result, material);
}
/** A padded sill: a rounded cushion `wide` inboard and `deep` down from the rail line. */
export const padSection = (wide, deep, round = 0.012) => [
  [0, -0.002],
  [round * 0.4, round * 0.75],
  [round, round],
  [wide - round, round * 0.9],
  [wide - round * 0.25, round * 0.35],
  [wide, -round * 0.6],
  [wide - round * 0.2, -deep + round * 0.4],
  [wide - round, -deep],
  [0, -deep],
];

/**
 * The coaming over a panel. `edge` runs along the panel's top, [x, y] from the pilot's left to
 * right in the panel's plane `z`; the hood overhangs it by `over` toward the pilot with a rounded
 * lip `thick` deep, and runs forward to `front`, [x, y, z] points matching `edge` one for one.
 */
export function hood(d, { edge, z, over = 0.05, thick = 0.022, front, material, rise = 0.004 }) {
  const rows = edge.map(([x, y], i) => {
    const plane = typeof z === 'function' ? z(x, y) : z,
      [fx, fy, fz] = front[i];
    return [
      [x, y - 0.002, plane],
      [x, y - 0.001, plane - over + 0.006],
      [x, y + thick * 0.18, plane - over],
      [x, y + thick * 0.62, plane - over + 0.001],
      [x, y + thick * 0.95, plane - over + 0.01],
      [x, y + thick + rise, plane - over * 0.3],
      [fx, fy, fz],
    ];
  });
  const positions = [];
  for (let i = 0; i + 1 < rows.length; i++)
    for (let j = 0; j + 1 < rows[0].length; j++) {
      const a = rows[i][j],
        b = rows[i + 1][j],
        c = rows[i + 1][j + 1],
        e = rows[i][j + 1];
      positions.push(...a, ...c, ...b, ...a, ...e, ...c);
    }
  // The ends of the lip.
  for (const [row, flip] of [
    [rows[0], false],
    [rows.at(-1), true],
  ])
    for (let j = 1; j + 1 < row.length - 1; j++)
      positions.push(
        ...row[0],
        ...(flip ? [...row[j], ...row[j + 1]] : [...row[j + 1], ...row[j]]),
      );
  const geometry = geometryOf(positions),
    result = smoothSurface(geometry, 48);
  geometry.dispose();
  return d.add(result, material);
}
/** `artArc` and `artText` for callers' own `draw` art. */
export { artArc, artBox, artDisc, artLine, artText };
