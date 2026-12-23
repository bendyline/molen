/** Flight-deck structure shared by the big freighters (C-17, C-130J, A400M, C-5M, An-124) and the
 * old twins (DC-3, Beech 18): a coaming with a rolled edge, side consoles, trimmed walls and floors
 * that follow the skin, and small fittings. Each builder keeps its own arrangement; nothing here
 * knows an aircraft. Switch panels come from `console-panels.mjs`.
 *
 * Surfaces draw into the caller's detail kit. Small fittings take flat colours of the cockpit's
 * one gauge picture, so they join the instruments' still mesh and add no draw call. Parts on a
 * panel face the crew along local -Z; +X is the pilot's left.
 *
 * `c-130j.mjs` and `a400m.mjs` show the whole of it in use. Two things to know: the gauge picture
 * glows a little at night, so large pale parts (lids, ledges) want a material of their own; and
 * whatever lies flat sees only the sky, which turns a neutral black navy, so give it a warm one.
 */
import { skinSection } from './cockpit-fit.mjs';
import {
  artArc,
  artBox,
  artDisc,
  artLine,
  artText,
  artTick,
  facePlate,
  polar,
  printed,
  swatchedParts,
} from './gauge-atlas.mjs';
import { glassScreen } from './glass-screens.mjs';
import { group, mat, quad, sheet, T } from './mesh-kit.mjs';

const face = (w, h, z) => new T.PlaneGeometry(w, h).rotateY(Math.PI).translate(0, 0, z);
/** A box with no back: what stands on a panel never shows it. Its front is at `z` - `depth`. */
export function lid(w, h, depth, z = 0) {
  // Keep every side but +Z of BoxGeometry's +X -X +Y -Y +Z -Z, six corners each.
  const box = new T.BoxGeometry(w, h, depth).toNonIndexed(),
    result = new T.BufferGeometry();
  for (const [name, size] of [
    ['position', 3],
    ['normal', 3],
    ['uv', 2],
  ]) {
    const from = box.getAttribute(name).array,
      side = 6 * size;
    result.setAttribute(
      name,
      new T.Float32BufferAttribute(
        [0, 1, 2, 3, 5].flatMap((k) => Array.from(from.slice(k * side, (k + 1) * side))),
        size,
      ),
    );
  }
  return result.translate(0, 0, z - depth / 2);
}
/** Coloured solids in the shared picture, as [geometry, colour] pairs. */
export function fittings(parent, parts) {
  const mesh = swatchedParts(parts);
  parent.add(mesh);
  return mesh;
}
/** `crewSeat` materials in an aircraft's own colours, by part: { cushion, trim, shell, pad, ... }. */
export const seatColours = (prefix, colours) =>
  Object.fromEntries(
    Object.entries(colours).map(([part, colour]) => [
      part,
      mat(`${prefix}-seat-${part}`, colour, { roughness: part === 'shell' ? 0.7 : 0.93 }),
    ]),
  );
/** Art for `controlPanel`'s `draw`: rows of circuit breakers with a white rating under each. */
export const breakerRows =
  (rows, columns, { ink = '#d8dbd2', stem = '#15181a', collar = '#a7ada9' } = {}) =>
  (w, h) => {
    let art = '';
    for (let r = 0; r < rows; r++) {
      const y = -h / 2 + (h * (r + 0.5)) / rows,
        pitch = (w - 14) / columns,
        size = Math.min(pitch, h / rows);
      art += artLine([-w / 2 + 7, y + size * 0.52], [w / 2 - 7, y + size * 0.52], 0.7, ink);
      for (let c = 0; c < columns; c++) {
        const x = -w / 2 + 7 + pitch * (c + 0.5);
        // A few places on every breaker panel are spare.
        if ((r * 7 + c * 5) % 23 === 4) continue;
        art += artDisc(size * 0.3, collar, x, y) + artDisc(size * 0.21, stem, x, y);
        art += artBox(x, y + size * 0.4, size * 0.5, size * 0.09, ink);
      }
    }
    return art;
  };
/**
 * Art for `controlPanel`'s `draw`: a flight engineer's rows of small round gauges, each with its
 * needle somewhere in the green. Printed, so a wall of them costs one plate.
 */
export const dialRows =
  (
    rows,
    columns,
    { face = '#101314', rim = '#7b8385', ink = '#e6e8e0', normal = '#4fae62', labels = [] } = {},
  ) =>
  (w, h) => {
    let art = '';
    const across = (w - 12) / columns,
      down = (h - 12) / rows,
      r = Math.min(across, down) * (labels.length ? 0.4 : 0.44);
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < columns; j++) {
        const x = -w / 2 + 6 + across * (j + 0.5),
          y = -h / 2 + 6 + down * (i + 0.5) - (labels.length ? r * 0.12 : 0);
        let dial = artDisc(r, rim) + artDisc(r * 0.9, face);
        dial += artArc(-0.7, 0.9, r * 0.78, r * 0.09, normal);
        for (let k = -5; k <= 5; k++)
          dial += artTick(k * 0.46, r * 0.62, r * 0.84, r * (k % 5 ? 0.05 : 0.09), ink);
        dial += artLine([0, 0], polar(-0.5 + ((i * 3 + j * 5) % 7) * 0.18, r * 0.76), r * 0.1, ink);
        dial += artDisc(r * 0.14, rim);
        if (labels[i]) dial += artText(labels[i], 0, r * 1.2, r * 0.3, { fill: ink });
        art += `<g transform="translate(${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10})">${dial}</g>`;
      }
    return art;
  };
/**
 * The lid of a stowage bin lying on a console, its finger latch near the aft edge: `at` is the
 * middle of its underside, `size` [across, fore and aft]. A plain material, not the printed one,
 * which is lit at night.
 */
export function stowageLid(
  d,
  parent,
  { at: [x, y, z], size: [w, l], material, latch = '#23282a' },
) {
  d.add(lid(w, l, 0.008).rotateX(Math.PI / 2), material, [x, y, z]);
  fittings(parent, [
    [
      lid(Math.min(0.07, w * 0.4), 0.016, 0.003)
        .rotateX(Math.PI / 2)
        .translate(x, y + 0.008, z - l / 2 + 0.03),
      latch,
    ],
  ]);
}
/** Art for `controlPanel`'s `draw`: a ribbed rubber tray for pens, a torch or a cup. */
export const rubberTray =
  ({ face = '#26241f', rib = '#4a463d' } = {}) =>
  (w, h) => {
    let art = artBox(0, 0, w - 12, h - 12, face, 'rx="9"');
    for (let y = -h / 2 + 18; y < h / 2 - 12; y += 9)
      art += artLine([-w / 2 + 14, y], [w / 2 - 14, y], 2, rib);
    return art;
  };
/**
 * A keyboard display unit for a deck with many of them: a live green-on-black page over a printed
 * keypad, line keys beside the glass. `avionicsUnit`'s 'cdu' has every key in the round, at ten
 * times the triangles; use that where there is only a pair, close to the eye.
 */
export function keyboardDisplay(
  parent,
  name,
  { at, rotation = [0, 0, 0], size: [w, h], colour = '#25292b', key = '#4a5154', ...page },
) {
  const unit = group(parent, name, at),
    lit = [w * 0.72, h * 0.4],
    middle = h * 0.24;
  unit.rotation.set(...rotation);
  glassScreen(unit, `${name}-page`, {
    at: [0, middle, -0.003],
    size: lit,
    page: 'text',
    style: 'mono',
    ...page,
    bezel: { width: [w * 0.14, h * 0.06], depth: 0.009, colour, keyColour: key },
  });
  // The keypad below: six function keys over a block of letters and figures.
  const pad = [w, h * 0.48],
    units = (v) => v * 1000;
  let art = artBox(0, 0, units(pad[0]), units(pad[1]), colour);
  const letters = 'ABCDE FGHIJ KLMNO PQRST UVWXY 12345 67890'.split(' ');
  letters.forEach((line, r) => {
    [...line].forEach((letter, c) => {
      const x = units(pad[0]) * (-0.36 + c * 0.18),
        y = units(pad[1]) * (-0.4 + r * 0.133);
      art += artBox(x, y, units(w) * 0.14, units(pad[1]) * 0.1, key);
      art += artText(letter, x, y, units(pad[1]) * 0.06, { fill: '#e8eae2' });
    });
  });
  unit.add(
    printed(
      facePlate(pad[0], pad[1], -0.004).translate(
        0,
        middle - lit[1] / 2 - h * 0.06 - pad[1] / 2,
        0,
      ),
      `<g transform="scale(${2 / units(pad[0])} ${2 / units(pad[1])})">${art}</g>`,
      [pad[0] * 0.36, pad[1] * 0.36],
    ),
  );
  return unit;
}
/**
 * The second set of a pair of instruments reads the first set's expressions, so a deck with a
 * captain's and a first officer's panel evaluates each quantity once.
 */
export function shareSides(bindings, derived, second, first) {
  for (const b of bindings) b.source = b.source.replace(second, first);
  for (const key of Object.keys(derived)) if (key.includes(second)) delete derived[key];
}

// ------------------------------------------------------------------------------------ surfaces
/** A smooth surface through `rows` of points (equal counts), wound to face `toward(point)`. */
export function surface(d, rows, material, toward) {
  const n = rows[0].length,
    positions = rows.flat(2),
    index = [];
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j;
      index.push(a, a + 1, a + n + 1, a, a + n + 1, a + n);
    }
  const point = (q) => new T.Vector3().fromArray(positions, q * 3);
  let sum = 0;
  for (let t = 0; t < index.length; t += 3) {
    const a = point(index[t]);
    sum += point(index[t + 1])
      .sub(a)
      .cross(point(index[t + 2]).sub(a))
      .dot(new T.Vector3(...toward(a.toArray())));
  }
  if (sum < 0)
    for (let t = 0; t < index.length; t += 3)
      [index[t + 1], index[t + 2]] = [index[t + 2], index[t + 1]];
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return d.add(geometry, material);
}

/**
 * A coaming with a rolled edge: `at(x)` gives, for each station across, its `lip` [y, z] (the top
 * of the edge nearest the crew), `under` [y, z] where it meets the panel, `crest` [y, z] and
 * `fore` [y, z] where it ends under the windscreen. `thick` is the depth of the rolled edge.
 */
export function coaming(d, material, { xs, at, thick = 0.045 }) {
  const rows = xs.map((x) => {
    const {
      lip: [y, z],
      under,
      crest,
      fore,
    } = at(x);
    return [
      [under[0], under[1]],
      [y - thick, z + thick * 0.55],
      [y - thick * 0.92, z + thick * 0.18],
      [y - thick * 0.6, z],
      [y - thick * 0.22, z + thick * 0.1],
      [y, z + thick * 0.5],
      [crest[0], crest[1]],
      [(crest[0] + fore[0]) / 2, (crest[1] + fore[1]) / 2],
      [fore[0], fore[1]],
    ].map(([py, pz]) => [x, py, pz]);
  });
  surface(d, rows, material, ([x, y, z]) => {
    const c = at(x).crest;
    return [0, y - (c[0] - 0.12), z - c[1]];
  });
  // Close both ends down to the under side.
  for (const row of [rows[0], rows.at(-1)]) {
    const side = Math.sign(row[0][0] - xs[Math.floor(xs.length / 2)]) || 1;
    for (let k = 1; k < row.length - 1; k++)
      quad(d, row[0], row[k], row[k + 1], row[0], material, [side, 0, 0]);
  }
  return rows;
}

/** The skin's half-width at a height and station, from the built exterior; undefined at glass. */
export function deckSkin(root, exclude = ['cockpit']) {
  const cache = new Map();
  const at = (side, y, z) => {
    const key = z.toFixed(4);
    if (!cache.has(key)) cache.set(key, skinSection(root, z, { exclude }));
    let best;
    for (const [[x1, y1], [x2, y2]] of cache.get(key)) {
      if ((y1 - y) * (y2 - y) > 0 || y1 === y2) continue;
      const x = side * (x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
      if (x > 0.3 && (best === undefined || x < best)) best = x;
    }
    return best;
  };
  /** As `at`, but over a window or a joint it holds the nearest skin below, then above. */
  const near = (side, y, z) => {
    for (let k = 0; k < 40; k++)
      for (const s of [-1, 1]) {
        const x = at(side, y + s * k * 0.025, z);
        if (x !== undefined) return x;
      }
    throw Error(`deckSkin: no skin near y=${y}, z=${z}`);
  };
  return { at, near };
}
/**
 * A frame lying on the sidewall at height `y` and station `z`: local -Z faces into the cabin, +Y
 * up the wall. `lift` is how far the parent hangs below the model's origin.
 */
export function wallFrame(parent, name, skin, { side, y, z, inset = 0.04, lift = 0 }) {
  const p = (dy, dz) => new T.Vector3(side * skin.near(side, y + dy, z + dz), y + dy, z + dz),
    up = p(0.12, 0).sub(p(-0.12, 0)).normalize(),
    along = p(0, 0.12).sub(p(0, -0.12)),
    out = new T.Vector3().crossVectors(up, along).normalize();
  if (out.x * side < 0) out.negate();
  const right = new T.Vector3().crossVectors(up, out).normalize(),
    frame = group(parent, name, [0, 0, 0]);
  frame.position.copy(p(0, 0).addScaledVector(out, -inset));
  frame.position.y += lift;
  frame.quaternion.setFromRotationMatrix(
    new T.Matrix4().makeBasis(right, new T.Vector3().crossVectors(out, right), out),
  );
  return frame;
}
/** The roof's height over `x`, `z`, searched between `from` (inside the deck) and `to`. */
function roofHeight(skin, x, z, from, to) {
  // The roof falls away outboard: halve down to the height where the skin is `x` across.
  let lo = from,
    hi = to;
  for (let i = 0; i < 24; i++) {
    const y = (lo + hi) / 2;
    if ((skin.at(x < 0 ? -1 : 1, y, z) ?? 0) > Math.abs(x)) lo = y;
    else hi = y;
  }
  return (lo + hi) / 2;
}
/**
 * A frame lying under the roof at `x`, `z`: local -Z faces down into the cabin, +Y runs aft, as
 * read with the head back. `x` may be either side of the centreline.
 */
export function roofFrame(parent, name, skin, { x, z, inset = 0.03, from, to }) {
  const height = (px, pz) => new T.Vector3(px, roofHeight(skin, px, pz, from, to), pz),
    across = height(x + 0.1, z).sub(height(x - 0.1, z)),
    aft = height(x, z - 0.1).sub(height(x, z + 0.1)),
    out = new T.Vector3().crossVectors(across, aft).normalize();
  if (out.y < 0) out.negate();
  aft.addScaledVector(out, -aft.dot(out)).normalize();
  const frame = group(parent, name, [0, 0, 0]);
  frame.position.copy(height(x, z).addScaledVector(out, -inset));
  frame.quaternion.setFromRotationMatrix(
    new T.Matrix4().makeBasis(new T.Vector3().crossVectors(aft, out), aft, out),
  );
  return frame;
}
/**
 * The housing an overhead panel hangs in: walls round `half` a width either side and along the
 * stations `zs`, from the panel's back at `bottom(z)` up to the roof they are fixed to.
 */
export function roofHousing(d, skin, { half, zs, bottom, from, to, material, gap = 0.008 }) {
  const top = (x, z) => Math.max(bottom(z), roofHeight(skin, x, z, from, to) - gap),
    wall = (points, normal) => {
      for (let i = 0; i < points.length - 1; i++) {
        const [[x0, z0], [x1, z1]] = [points[i], points[i + 1]];
        quad(
          d,
          [x0, bottom(z0), z0],
          [x1, bottom(z1), z1],
          [x1, top(x1, z1), z1],
          [x0, top(x0, z0), z0],
          material,
          normal,
        );
      }
    };
  for (const side of [-1, 1])
    wall(
      zs.map((z) => [side * half, z]),
      [side, 0, 0],
    );
  for (const [z, facing] of [
    [Math.min(...zs), -1],
    [Math.max(...zs), 1],
  ])
    wall(
      steps(-half, half, 6).map((x) => [x, z]),
      [0, 0, facing],
    );
}
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/**
 * A trimmed sidewall: a smooth liner following the skin from `floor` to `top(z)` between `from`
 * and `to`, a padded rail along its upper edge (as far as `railTo`) and a kick strip at the floor.
 */
export function sideWall(
  d,
  skin,
  {
    side,
    from,
    to,
    floor,
    top,
    inset = 0.03,
    material,
    rail,
    railTo = to,
    kick,
    count = 8,
    rows = 5,
  },
) {
  const zs = steps(from, to, count),
    high = (z) => (typeof top === 'function' ? top(z) : top),
    x = (y, z) => side * (skin.near(side, y, z) - inset);
  surface(
    d,
    zs.map((z) => steps(floor, high(z), rows).map((y) => [x(y, z), y, z])),
    material,
    () => [-side, 0, 0],
  );
  if (rail) {
    // Half-round in section, lying on the liner's edge.
    const r = 0.026;
    surface(
      d,
      steps(from, railTo, count).map((z) =>
        [
          [0.02, 0.012],
          [-r * 0.6, 0.012],
          [-r, -0.004],
          [-r * 0.8, -0.028],
          [0.012, -0.04],
        ].map(([dx, dy]) => [x(high(z), z) + side * dx, high(z) + dy, z]),
      ),
      rail,
      ([, y, z]) => [-side, y - high(z) + 0.014, 0],
    );
  }
  if (kick)
    surface(
      d,
      zs.map((z) => [0, 0.09].map((dy) => [x(floor + dy, z) - side * 0.006, floor + dy, z])),
      kick,
      () => [-side, 0, 0],
    );
}

/**
 * The trim of a deck much narrower than its hull: a wall standing at `x` from `base(z)` up to a
 * padded ledge at `sill(z)`, which runs out to the skin under the side windows.
 */
export function deepSill(
  d,
  skin,
  { side, x, from, to, base, sill, wall, ledge, inset = 0.02, count = 10 },
) {
  const of = (v, z) => (typeof v === 'function' ? v(z) : v),
    zs = steps(from, to, count),
    row = (z, points) => points.map(([px, y]) => [side * px, y, z]);
  surface(
    d,
    zs.map((z) =>
      row(z, [
        [x, of(base, z)],
        [x, of(sill, z) - 0.05],
      ]),
    ),
    wall,
    () => [-side, 0, 0],
  );
  surface(
    d,
    zs.map((z) => {
      const y = of(sill, z);
      return row(z, [
        [x, y - 0.05],
        [x - 0.022, y - 0.042],
        [x - 0.028, y - 0.02],
        [x - 0.014, y - 0.002],
        [x + 0.03, y],
        [Math.max(x + 0.05, skin.near(side, y, z) - inset), y + 0.004],
      ]);
    }),
    ledge,
    () => [-side * 0.4, 1, 0],
  );
}

/**
 * A side console from its inner face `inner(z)` out to the wall, `top(z)` high between stations
 * `aft` and `fore`: a rounded inner edge, a toe recess, and closed ends.
 */
export function sideConsole(
  d,
  skin,
  { side, inner, top, floor, aft, fore, material, edge = material, count = 7, inset = 0.025 },
) {
  const of = (v, z) => (typeof v === 'function' ? v(z) : v),
    zs = steps(aft, fore, count);
  const row = (z) => {
    const i = of(inner, z),
      t = of(top, z),
      wall = Math.max(i + 0.06, skin.near(side, t, z) - inset);
    return [
      [i + 0.05, floor],
      [i + 0.05, floor + 0.08],
      [i, floor + 0.1],
      [i, t - 0.035],
      [i + 0.008, t - 0.01],
      [i + 0.03, t],
      [wall, t],
    ].map(([px, y]) => [side * px, y, z]);
  };
  const all = zs.map(row);
  surface(
    d,
    all.map((r) => r.slice(0, 4)),
    material,
    () => [-side, 0, 0],
  );
  surface(
    d,
    all.map((r) => r.slice(3, 6)),
    edge,
    () => [-side, 1, 0],
  );
  surface(
    d,
    all.map((r) => r.slice(5)),
    material,
    () => [0, 1, 0],
  );
  for (const [r, z, facing] of [
    [all[0], aft, -1],
    [all.at(-1), fore, 1],
  ]) {
    const foot = [
      side * Math.max(of(inner, z) + 0.06, skin.near(side, floor + 0.02, z) - inset),
      floor,
      z,
    ];
    for (let k = 0; k < r.length - 1; k++)
      quad(d, foot, r[k], r[k + 1], foot, material, [0, 0, facing]);
  }
}

/**
 * A bulkhead across the deck at `z`, cut to the skin from `floor` to the crown, facing `facing`
 * (-1 aft, 1 forward). `openings` are closed outlines of [x, y] points left open.
 */
export function bulkhead(
  d,
  skin,
  { z, floor, crown, material, facing, inset = 0.03, openings = [] },
) {
  const ys = steps(floor, crown, 14),
    edge = (side) =>
      ys
        .map((y) => [skin.at(side, y, z), y])
        .filter(([x]) => x !== undefined)
        .map(([x, y]) => [side * (x - inset), y, z]);
  return sheet(
    d,
    [...edge(1), ...edge(-1).reverse()],
    material,
    [0, 0, facing],
    openings.map((hole) => hole.map(([x, y]) => [x, y, z])),
  );
}

/** A flight-deck floor cut to the skin, with its own thickness hidden: one flat sheet. */
export function deckFloor(d, skin, { y, from, to, material, inset = 0.03, count = 10, most = 9 }) {
  const zs = steps(from, to, count),
    half = (side, z) => side * Math.min(most, skin.near(side, y + 0.01, z) - inset);
  surface(
    d,
    zs.map((z) => [half(1, z), 0, half(-1, z)].map((x) => [x, y, z])),
    material,
    () => [0, 1, 0],
  );
}

/**
 * A skirt closing the space between an overhead panel and the roof that carries it: from each
 * point of `outline` (closed, [x, y, z] on the panel's sides) straight up to the inside of the
 * built exterior.
 */
export function roofSkirt(d, root, { outline, material, exclude = ['cockpit'], inset = 0.01 }) {
  root.updateMatrixWorld(true);
  const corner = new T.Vector3(),
    triangles = [];
  root.traverse((node) => {
    if (!node.isMesh || node.material.transparent) return;
    for (let n = node; n; n = n.parent) if (exclude.includes(n.name)) return;
    const { index, attributes } = node.geometry,
      count = index?.count ?? attributes.position.count;
    for (let i = 0; i < count; i += 3)
      triangles.push(
        [0, 1, 2].map((k) =>
          corner
            .fromBufferAttribute(attributes.position, index ? index.getX(i + k) : i + k)
            .applyMatrix4(node.matrixWorld)
            .toArray(),
        ),
      );
  });
  const roof = ([x, y, z]) => {
    let lowest = Infinity;
    for (const [a, b, c] of triangles) {
      const area = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]);
      if (Math.abs(area) < 1e-9) continue;
      const u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / area,
        v = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / area;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const height = a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]);
      if (height > y) lowest = Math.min(lowest, height);
    }
    if (lowest === Infinity) throw Error(`roofSkirt: no roof over x=${x}, z=${z}`);
    return [x, lowest - inset, z];
  };
  const top = outline.map(roof),
    middle = [0, 2].map((k) => outline.reduce((sum, p) => sum + p[k] / outline.length, 0));
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length,
      out = [
        (outline[i][0] + outline[j][0]) / 2 - middle[0],
        0,
        (outline[i][2] + outline[j][2]) / 2 - middle[1],
      ];
    quad(d, outline[i], outline[j], top[j], top[i], material, out);
  }
}

/** A louvred outlet or loudspeaker grille on a wall, facing local -Z. */
export function grille(
  parent,
  { at, rotation = [0, 0, 0], size: [w, h], slats = 6, colour = '#8d9292', dark = '#1a1d1f' },
) {
  const g = group(parent, 'deck-grille', at);
  g.rotation.set(...rotation);
  const parts = [
    [lid(w, h, 0.012), colour],
    [face(w * 0.86, h * 0.8, -0.0125), dark],
  ];
  for (let i = 0; i < slats; i++)
    parts.push([
      face(w * 0.86, (h * 0.42) / slats, -0.0135).translate(
        0,
        h * 0.8 * ((i + 0.5) / slats - 0.5),
        0,
      ),
      colour,
    ]);
  fittings(g, parts);
  return g;
}
