/**
 * Almudena Cathedral, Madrid (Santa Maria la Real de la Almudena; Marques de Cubas from 1883, Chueca Goitia and
 * Sidro from 1950, consecrated 1993): the granite front of two giant orders between its two towers, the
 * dome on its square balustraded base, the slate-roofed nave with concave buttresses, the pedimented
 * transept front to Calle Bailen, the warm stone apse with its ring of chapels, the wings to the Plaza de
 * la Armeria and the battlemented door of the crypt on the Cuesta de la Vega.
 *
 * Frame (footprint.json): the dome's lantern stands over the origin, +Z runs along the nave to the front
 * (north, the Royal Palace), +X to the Campo del Moro (west), -X to Calle Bailen. Plan positions are the
 * mapped ones; heights are fitted to photographs scaled by the mapped widths (see facts). Y = 0 is the
 * plaza before the front; the church floor is 2.4 m up its steps, the crypt's door 9 m below. One recipe
 * draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.9 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.7 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55, metallic: 0.25 },
};

const GRANITE = rgb('b5b3b0'),
  JOINT = rgb('93918e'),
  WHITE = rgb('d9d3c8'),
  PALE = rgb('e3dccf'),
  GREY = rgb('b9b2a6'),
  SHADE = rgb('928b80');
const GOLDSTONE = rgb('cdbd9b'), // the warm stone of the nave, the drum and the apse
  GOLDPALE = rgb('d9ccb0'),
  GOLDDARK = rgb('a8987a');
const SLATE = rgb('565c67'),
  SLATE_DARK = rgb('474c56'),
  LEAD = rgb('8a919a'),
  FLAT = rgb('8f8d89'),
  TILE = rgb('a3684f');
const GLASS = rgb('4b5661'),
  VOID = rgb('2d2b2a'),
  WOOD = rgb('5d4637'),
  BRONZE = rgb('4a443d'),
  IRON = rgb('3f4243'),
  GOLD = rgb('d8a93c');

const FLOOR = 2.4, // the platform at the head of the front steps
  LOW = 16.2, // cornice of the lower order, the wings, the aisles and the chapels
  PARAPET = 18.2,
  EAVE = 29.6,
  RIDGE = 33.6,
  BLOCK = 34, // cornice of the square base under the drum
  DRUM = 47.8,
  FOOT = -13; // walls run down into the slope
const AXIS = 0.3; // the front's middle, a little west of the dome's
const DEG = Math.PI / 180;

const pick = (detail, ...values) => values[detail];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.25, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** The reveal between two outlines of one arch: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** The outline filled in: glass, a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(
    out,
    slot,
    outline
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** A bar lying on a wall: a moulding up close, a strip from farther off. */
function bar(out, F, a, b, d, width, detail, slot = 'stone', color = PALE) {
  if (detail === 3) {
    beam(out, slot, F.P(...a, d), F.P(...b, d), width, width, color);
    return;
  }
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / length) * (width / 2),
    y = ((b[0] - a[0]) / length) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d + 0.1), F.P(b[0] - u, b[1] - y, d + 0.1), F.P(b[0] + u, b[1] + y, d + 0.1), F.P(a[0] + u, a[1] + y, d + 0.1), color);
}

/** A box on a wall with only its front and sides: a pier that runs into an eave. */
function rib(out, slot, F, a, b, y, Y, d, color) {
  flat(out, slot, F, a, b, y, Y, d, color);
  quad4(out, slot, F.P(a, y, 0), F.P(a, y, d), F.P(a, Y, d), F.P(a, Y, 0), color);
  quad4(out, slot, F.P(b, y, d), F.P(b, y, 0), F.P(b, Y, 0), F.P(b, Y, d), color);
}

/** A cornice or string course: a moulding, or from afar a strip just off the wall. */
const course = (out, slot, F, a, b, y, Y, d, color, detail) =>
  detail < 2 ? flat(out, slot, F, a, b, y, Y, 0.12, color) : fbox(out, slot, F, a, b, y, Y, 0, d, color, { bottom: true });

/** A standing figure, a few facets: robe, shoulders, head. */
function figure(out, slot, [x, y, z], h, sides, color, width = 0.17) {
  const r = h * width;
  lathe(
    out,
    slot,
    [x, z],
    sides < 5
      ? [
          [y, r, r],
          [y + h * 0.8, r * 0.95, r * 0.95],
          [y + h, r * 0.35, r * 0.35],
        ]
      : [
          [y, r * 1.05, r * 1.05],
          [y + h * 0.45, r * 0.82, r * 0.82],
          [y + h * 0.76, r, r],
          [y + h * 0.83, r * 0.38, r * 0.38],
          [y + h * 0.92, r * 0.48, r * 0.48],
          [y + h, r * 0.2, r * 0.2],
        ],
    sides < 5 ? 3 : sides,
    color,
    { capBottom: false },
  );
}

/** A round column with base and capital. */
function column(out, [x, z], r, y, Y, detail, color = PALE, slot = 'stone') {
  if (detail < 3) {
    lathe(out, slot, [x, z], [[y, r, r], [Y, r, r]], r < 0.15 ? 3 : 4, color, { capTop: false, capBottom: false });
    return;
  }
  const h = Math.min(0.5, (Y - y) * 0.14);
  lathe(out, slot, [x, z], [[y, r * 1.45, r * 1.45], [y + h * 0.5, r, r], [Y - h, r * 0.92, r * 0.92], [Y, r * 1.6, r * 1.6]], r < 0.2 ? 5 : 8, color, { capTop: false, capBottom: false });
}

function disc(out, F, u, y, r, d, n, color, slot = 'stone') {
  fan(
    out,
    slot,
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI;
      return F.P(u + r * Math.cos(a), y + r * Math.sin(a), d);
    }),
    color,
  );
}

/** A flat ring on a wall between radii r and R, with its rims when seen from close by. */
function ring(out, F, u, y, r, R, d, n, color, thick = 0) {
  const at = (i, rad, h) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), h);
  };
  for (let i = 0; i < n; i++) {
    quad4(out, 'stone', at(i, r, d), at(i, R, d), at(i + 1, R, d), at(i + 1, r, d), color);
    if (!thick) continue;
    quad4(out, 'stone', at(i, R, d - thick), at(i + 1, R, d - thick), at(i + 1, R, d), at(i, R, d), color);
    quad4(out, 'stone', at(i + 1, r, d - thick), at(i, r, d - thick), at(i, r, d), at(i + 1, r, d), color);
  }
}

// ------------------------------------------------------------------------------------ shared pieces

/** Prism with a rectangular plan in x/z and no bottom; the top may be another surface. */
const mass = (out, [x0, z0, x1, z1], y, Y, slot = 'granite', color = GRANITE, top) => {
  if (!top) return abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: false });
  extrude(out, slot, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y, Y, color, { topSlot: top[0], topColor: top[1] });
};
/** The side of a square or octagon about the origin: k in eighths, 0 the north, 2 the west, 4 the south, 6 the east. */
const side = (k, apothem = 0, [x, z] = [0, 0]) => {
  const a = k * 45 * DEG;
  return facade([x + apothem * Math.sin(a), z + apothem * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
};
const turned = (out, slot, center, layers, sides, color, options = {}) =>
  lathe(out, slot, center, layers.map(([y, r]) => [y, r, r]), sides, color, { capTop: false, capBottom: false, ...options });
/** Four-sided and square to the axes: r is half the side. */
const square = (out, slot, center, layers, color, options = {}) =>
  turned(out, slot, center, layers.map(([y, r]) => [y, r * Math.SQRT2]), 4, color, { rotation: 45 * DEG, ...options });
const octagon = (out, slot, center, layers, color, options = {}) =>
  turned(out, slot, center, layers.map(([y, a]) => [y, a / Math.cos(22.5 * DEG)]), 8, color, { rotation: 22.5 * DEG, ...options });

/** The drum's and the dome's plan: a square with cut corners, half the side given. */
const CUT = 0.34;
const plan = (h) => {
  const s = h * (1 - CUT);
  return [[h, s], [s, h], [-s, h], [-h, s], [-h, -s], [-s, -h], [s, -h], [h, -s]];
};
/** Surface through rings of equal length, [y, points] from the foot up. */
function loft(out, slot, rings, color) {
  for (let j = 0; j + 1 < rings.length; j++) {
    const [y, p] = rings[j],
      [Y, q] = rings[j + 1];
    for (let i = 0; i < p.length; i++) {
      const k = (i + 1) % p.length;
      quad4(out, slot, [p[i][0], y, p[i][1]], [q[i][0], Y, q[i][1]], [q[k][0], Y, q[k][1]], [p[k][0], y, p[k][1]], Array.isArray(color[0]) ? color[j] : color);
    }
  }
}

/** A balustrade between u = a and b, standing at depth d. */
function balustrade(out, F, a, b, y, Y, d, detail, { pitch = 0.5, color = PALE, slot = 'stone', back = SHADE } = {}) {
  const h = Y - y;
  if (detail < 3) {
    if (detail < 2) return;
    fbox(out, slot, F, a, b, y, Y, d - 0.16, d + 0.16, color);
    flat(out, slot, F, a + 0.15, b - 0.15, y + h * 0.22, Y - h * 0.24, d + 0.22, back);
    return;
  }
  fbox(out, slot, F, a, b, y, y + h * 0.16, d - 0.17, d + 0.17, color);
  fbox(out, slot, F, a, b, Y - h * 0.18, Y, d - 0.2, d + 0.2, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / pitch));
  for (let i = 0; i < n; i++) {
    const [x, , z] = F.P(a + ((b - a) * (i + 0.5)) / n, 0, d);
    turned(out, slot, [x, z], [[y + h * 0.16, 0.15], [y + h * 0.5, 0.1], [Y - h * 0.18, 0.14]], 4, color);
  }
}

/** A stone urn or ball on a small block. */
function urn(out, [x, z], y, h, detail, color = PALE) {
  if (detail < 1) return;
  if (detail < 3) {
    turned(out, 'stone', [x, z], detail === 1 ? [[y, h * 0.2], [y + h, 0]] : [[y, h * 0.16], [y + h * 0.55, h * 0.24], [y + h, 0]], detail === 1 ? 3 : 4, color);
    return;
  }
  square(out, 'stone', [x, z], [[y, h * 0.19], [y + h * 0.22, h * 0.19], [y + h * 0.23, h * 0.09]], color);
  turned(out, 'stone', [x, z], [[y + h * 0.22, h * 0.09], [y + h * 0.42, h * 0.22], [y + h * 0.56, h * 0.13], [y + h * 0.66, h * 0.17], [y + h * 0.76, h * 0.08], [y + h * 0.88, h * 0.12], [y + h, 0]], 8, color);
}

/** The apse's and the fronts' obelisk pinnacles. */
function obelisk(out, [x, z], half, y, top, detail, color = PALE) {
  if (detail < 1) return;
  if (detail < 3) {
    square(out, 'stone', [x, z], detail === 1 ? [[y, half], [top, 0]] : [[y, half], [top - 0.2, half * 0.4], [top, 0]], color);
    return;
  }
  square(out, 'stone', [x, z], [[y, half * 1.25], [y + 0.4, half * 1.25], [y + 0.45, half], [top - 0.75, half * 0.45]], color);
  turned(out, 'stone', [x, z], [[top - 0.78, half * 0.35], [top - 0.4, half * 0.72], [top - 0.05, half * 0.3], [top, 0]], 6, color);
}

/** A gilt ball with a weather vane and a cross of iron on it; `s` its scale. */
function finial(out, [x, z], y, top, r, detail) {
  if (detail < 1) {
    turned(out, 'metal', [x, z], [[y - r, r * 0.5], [y + r, r * 0.6], [top, 0]], 3, GOLD);
    return;
  }
  const n = pick(detail, 3, 4, 6, 12);
  const rings = detail === 3 ? [-1, -0.7, -0.25, 0.25, 0.7, 1] : [-1, -0.35, 0.35, 1];
  turned(out, 'metal', [x, z], rings.map((t) => [y + t * r, Math.sqrt(Math.max(0, 1 - t * t)) * r + (Math.abs(t) === 1 ? 0.02 : 0)]), n, GOLD);
  const t = detail === 3 ? 0.07 : 0.13;
  const span = top - y - r;
  beam(out, 'metal', [x, y + r * 0.9, z], [x, top, z], t * 1.6, t * 1.6, IRON);
  const cy = y + r + span * 0.66;
  beam(out, 'metal', [x - span * 0.24, cy, z], [x + span * 0.24, cy, z], t * 1.5, t * 1.5, IRON);
  if (detail < 2) return;
  const vy = y + r + span * 0.2;
  abox(out, 'metal', [x - r * 1.7, vy - 0.17, z - 0.05], [x + r * 1.9, vy + 0.17, z + 0.05], IRON);
  if (detail < 3) return;
  beam(out, 'metal', [x, cy, z - span * 0.24], [x, cy, z + span * 0.24], t * 1.5, t * 1.5, IRON);
  const q = span * 0.13;
  for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    beam(out, 'metal', [x + dx * q, cy, z], [x, cy + dy * q, z], t, t, IRON);
    beam(out, 'metal', [x + dx * span * 0.24, cy + dy * 0.16, z], [x + dx * span * 0.24, cy, z], t, t, IRON);
  }
}

/** A concave buttress against a wall: vertical at its head, running out flat at its foot. */
function flyer(out, F, u, half, y0, d1, y1, base, detail, color, slot = 'stone') {
  const n = pick(detail, 1, 1, 2, 6);
  const p = Array.from({ length: n + 1 }, (_, i) => {
    const t = ((i / n) * Math.PI) / 2;
    return [d1 * (1 - Math.cos(t)), y0 - (y0 - y1) * Math.sin(t)];
  });
  for (let i = 0; i < n; i++) {
    const [d, y] = p[i],
      [D, Y] = p[i + 1];
    quad4(out, slot, F.P(u - half, Y, D), F.P(u + half, Y, D), F.P(u + half, y, d), F.P(u - half, y, d), color);
    quad4(out, slot, F.P(u + half, base, D), F.P(u + half, base, d), F.P(u + half, y, d), F.P(u + half, Y, D), color);
    quad4(out, slot, F.P(u - half, base, d), F.P(u - half, base, D), F.P(u - half, Y, D), F.P(u - half, y, d), color);
  }
  flat(out, slot, F, u - half, u + half, base, y1, d1, color);
}

/** A thin wall whose top follows a line of [u, y] points with u growing: volutes, broken gables. */
function plate(out, F, points, base, d0, d1, color, slot = 'stone') {
  for (let i = 0; i + 1 < points.length; i++) {
    const [u, y] = points[i],
      [U, Y] = points[i + 1];
    quad4(out, slot, F.P(u, base, d1), F.P(U, base, d1), F.P(U, Y, d1), F.P(u, y, d1), color);
    quad4(out, slot, F.P(U, base, d0), F.P(u, base, d0), F.P(u, y, d0), F.P(U, Y, d0), color);
    quad4(out, slot, F.P(u, y, d1), F.P(U, Y, d1), F.P(U, Y, d0), F.P(u, y, d0), color);
  }
  const [a, ya] = points[0],
    [b, yb] = points.at(-1);
  if (ya > base + 0.01) quad4(out, slot, F.P(a, base, d0), F.P(a, base, d1), F.P(a, ya, d1), F.P(a, ya, d0), color);
  if (yb > base + 0.01) quad4(out, slot, F.P(b, base, d1), F.P(b, base, d0), F.P(b, yb, d0), F.P(b, yb, d1), color);
}
/** A concave shoulder from (u0, y0), beside a wall, out to (u1, y1); listed with u growing. */
const shoulder = (u0, y0, u1, y1, n) => {
  const p = Array.from({ length: n + 1 }, (_, i) => {
    const t = ((i / n) * Math.PI) / 2;
    return [u0 + (u1 - u0) * (1 - Math.cos(t)), y0 - (y0 - y1) * Math.sin(t)];
  });
  return u1 > u0 ? p : p.reverse();
};

/** A square-headed window in a pale frame, with a hood on request. */
function window_(out, F, u, half, low, top, detail, { hood = false, frame = PALE, bars = true, color = GLASS } = {}) {
  if (detail < 1) return;
  flat(out, 'glass', F, u - half, u + half, low, top, 0.1, color);
  if (detail < 2) return;
  const w = 0.24;
  if (detail === 2) {
    flat(out, 'stone', F, u - half - w, u + half + w, low - w, top + w * (hood ? 2.6 : 1.4), 0.055, frame);
    return;
  }
  for (const s of [-1, 1]) rib(out, 'stone', F, u + s * (half + w / 2) - w / 2, u + s * (half + w / 2) + w / 2, low, top, 0.2, frame);
  fbox(out, 'stone', F, u - half - w, u + half + w, top, top + 0.26, 0, 0.22, frame, { bottom: true });
  fbox(out, 'stone', F, u - half - w - 0.1, u + half + w + 0.1, low - 0.22, low, 0, 0.3, frame, { bottom: true });
  if (hood) {
    fbox(out, 'stone', F, u - half - w - 0.3, u + half + w + 0.3, top + 0.42, top + 0.66, 0, 0.5, frame, { bottom: true });
    quad4(out, 'stone', F.P(u - half - w - 0.3, top + 0.66, 0.5), F.P(u + half + w + 0.3, top + 0.66, 0.5), F.P(u + half + w, top + 1.05, 0.02), F.P(u - half - w, top + 1.05, 0.02), frame);
  }
  if (!bars) return;
  flat(out, 'stone', F, u - 0.04, u + 0.04, low, top, 0.155, WHITE);
  for (const t of [0.36, 0.7]) flat(out, 'stone', F, u - half, u + half, low + (top - low) * t - 0.035, low + (top - low) * t + 0.035, 0.155, WHITE);
}

/** An arched window in a plain moulding. */
function arched(out, F, u, half, low, spring, detail, { frame = GOLDPALE, w = 0.24, bars = 3, color = GLASS, steps = pick(detail, 1, 1, 2, 4), mullions = [] } = {}) {
  const o = arch({ u, half, low, spring, round: true }, steps);
  pane(out, 'glass', F, o, 0.08, color);
  if (detail < 2) return;
  const wide = arch({ u, half: half + w, low, spring, round: true }, steps);
  reveal(out, 'stone', F, wide, o, detail === 3 ? 0.24 : 0.16, 0.09, frame);
  for (const m of mullions) rib(out, 'stone', F, u + m - 0.2, u + m + 0.2, low, spring + Math.sqrt(half * half - m * m) - 0.1, 0.3, frame);
  if (detail < 3) return;
  reveal(out, 'stone', F, wide, wide, 0, 0.24, frame);
  for (let i = 1; i <= bars; i++) flat(out, 'stone', F, u - half, u + half, low + ((spring - low) * i) / (bars + 0.4) - 0.035, low + ((spring - low) * i) / (bars + 0.4) + 0.035, 0.135, SHADE);
}

/** A saint in a round-headed niche. */
function niche(out, F, u, half, low, spring, detail, { color = WHITE, back = SHADE, tall = 0.84, slot = 'stone' } = {}) {
  if (detail < 2) return;
  const steps = pick(detail, 1, 1, 2, 4);
  const o = arch({ u, half, low, spring, round: true }, steps);
  pane(out, 'stone', F, o, 0.06, back);
  if (detail === 3) {
    const wide = arch({ u, half: half + 0.18, low, spring, round: true }, steps);
    reveal(out, 'stone', F, wide, o, 0.18, 0.07, PALE);
    reveal(out, 'stone', F, wide, wide, 0, 0.18, PALE);
    fbox(out, 'stone', F, u - half - 0.2, u + half + 0.2, low - 0.25, low, 0, 0.6, PALE, { bottom: true });
  }
  const [x, , z] = F.P(u, 0, 0.36);
  figure(out, slot, [x, low + 0.02, z], (spring + half - low) * tall, detail === 3 ? 7 : 4, color, 0.18);
}

/** A standing statue on a block, one arm out. */
function statue(out, [x, z], y, h, detail, { base = 0.9, color = WHITE, slot = 'stone', block = PALE, arm = 1 } = {}) {
  if (detail < 1) return;
  if (base && detail > 1) square(out, 'stone', [x, z], [[y - 0.05, h * 0.21], [y + base, h * 0.21]], block, { capTop: true });
  const Y = y + (detail > 1 ? base : 0);
  figure(out, slot, [x, Y, z], h + (detail > 1 ? 0 : base), detail === 3 ? 7 : 4, color, 0.2);
  if (detail < 3) return;
  beam(out, slot, [x, Y + h * 0.77, z], [x + arm * h * 0.23, Y + h * 0.62, z + h * 0.13], h * 0.1, h * 0.1, color);
  beam(out, slot, [x, Y + h * 0.77, z], [x - arm * h * 0.17, Y + h * 0.58, z + h * 0.12], h * 0.1, h * 0.1, color);
}

/** A pilaster on its base under a scrolled capital. */
function pilaster(out, F, u, half, y, Y, d, detail, { color = GRANITE, slot = 'granite', cap = true } = {}) {
  if (detail < 2) return;
  rib(out, slot, F, u - half, u + half, y, Y, d, color);
  if (detail < 3) {
    if (cap) flat(out, 'stone', F, u - half - 0.1, u + half + 0.1, Y - 0.6, Y, d + 0.1, PALE);
    return;
  }
  fbox(out, 'stone', F, u - half - 0.12, u + half + 0.12, y, y + 0.4, 0, d + 0.12, PALE);
  if (!cap) return;
  fbox(out, 'stone', F, u - half - 0.08, u + half + 0.08, Y - 0.62, Y - 0.24, 0, d + 0.1, PALE, { bottom: true });
  fbox(out, 'stone', F, u - half - 0.26, u + half + 0.26, Y - 0.24, Y, 0, d + 0.24, PALE, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'stone', F, u + s * (half + 0.05) - 0.17, u + s * (half + 0.05) + 0.17, Y - 0.6, Y - 0.24, d * 0.4, d + 0.22, PALE, { bottom: true });
}

/** A cornice in two steps, or one strip from afar. */
function cornice(out, F, a, b, y, Y, d, detail, color = PALE, slot = 'stone') {
  if (detail < 3) return course(out, slot, F, a, b, y, Y, d, color, detail);
  const m = y + (Y - y) * 0.45;
  fbox(out, slot, F, a, b, y, m, 0, d * 0.45, color, { bottom: true });
  fbox(out, slot, F, a, b, m, Y, 0, d, color, { bottom: true });
}

/** The channelled joints of a granite wall: thin shadow lines. */
function joints(out, F, a, b, y, Y, pitch, detail, gaps = []) {
  if (detail < 3) return;
  for (let h = y + pitch; h < Y - 0.1; h += pitch) {
    let from = a;
    for (const [g, G, lo, hi] of gaps) {
      if (h < lo || h > hi) continue;
      if (g > from + 0.05) flat(out, 'granite', F, from, g, h - 0.05, h + 0.05, 0.055, JOINT);
      from = Math.max(from, G);
    }
    if (b > from + 0.05) flat(out, 'granite', F, from, b, h - 0.05, h + 0.05, 0.055, JOINT);
  }
}

// ------------------------------------------------------------------------------------ the front to the plaza

const N = facade([AXIS, 60.5], [1, 0]); // u is x from the front's middle, d runs out to the plaza
const LOGGIA = facade([AXIS, 55.8], [1, 0]); // the wall behind the columns
const HALF = 12.35; // between the towers
const TOWERS = [
  [16.3, 56.85, 3.65],
  [-15.65, 56.85, 3.6],
];

function steps(out, detail) {
  if (detail < 1) return mass(out, [-16, 60, 16.6, 66], -4, 1.4, 'stone', GREY);
  const n = pick(detail, 1, 2, 4, 7);
  for (let i = 0; i < n; i++) {
    // The lower flight wraps round three sides, the upper one climbs between the towers.
    const t = i / n;
    const h = (i + 1) / n;
    const c = i % 2 && detail === 3 ? GREY : WHITE;
    mass(out, [AXIS - 17 + 2.4 * t, 59.8, AXIS + 17 - 2.4 * t, 69 - 2.6 * t], i ? 1.2 * t - 0.05 : -4, 1.2 * h, 'stone', c);
    mass(out, [AXIS - HALF, 55.6, AXIS + HALF, 64 - 2.6 * t], 1.2 + 1.2 * t - 0.05, 1.2 + 1.2 * h, 'stone', c);
  }
}

const COLUMNS = [-10.75, -6.45, -2.3, 2.3, 6.45, 10.75];

function front(out, detail) {
  // The wall behind the two galleries, its floors and the entablatures that carry them.
  mass(out, [AXIS - HALF, 53.4, AXIS + HALF, 55.8], -4, EAVE);
  const L = LOGGIA;
  for (const [y, Y] of [[13.7, 17], [27.3, EAVE]]) fbox(out, 'granite', L, -HALF, HALF, y, Y, 0, 4.5, GRANITE, { bottom: true });
  course(out, 'stone', facade([AXIS, 60.3], [1, 0]), -HALF, HALF, 15.35, LOW + 0.2, 0.75, PALE, detail);
  course(out, 'stone', facade([AXIS, 60.3], [1, 0]), -HALF, HALF, 28.6, EAVE, 0.8, PALE, detail);
  const E = facade([AXIS, 60.3], [1, 0]);
  if (detail === 3) {
    course(out, 'stone', E, -HALF, HALF, 13.7, 14, 0.16, PALE, 3);
    course(out, 'stone', E, -HALF, HALF, 27.3, 27.6, 0.16, PALE, 3);
    for (let i = 0; i < 40; i++) {
      const u = -HALF + 0.4 + (i * (HALF * 2 - 0.8)) / 39;
      fbox(out, 'stone', E, u - 0.14, u + 0.14, 28.3, 28.6, 0, 0.4, PALE, { bottom: true });
    }
  }
  if (detail < 1) {
    for (const [y, Y] of [[FLOOR, 13.6], [17, 27.2]]) flat(out, 'glass', L, -HALF, HALF, y, Y, 0.1, SHADE);
    for (const u of COLUMNS) for (const [y, Y] of [[FLOOR, 13.6], [17, 27.2]]) flat(out, 'granite', E, u - 0.8, u + 0.8, y, Y, -0.3, GRANITE);
    return;
  }
  // Two ranks of columns.
  for (const u of COLUMNS) {
    const x = AXIS + u;
    const sides = pick(detail, 4, 4, 7, 16);
    const drum = (r, y, Y) => {
      if (detail < 3) return turned(out, 'granite', [x, 59.4], [[y, r], [Y, r * 0.9]], sides, GRANITE);
      square(out, 'stone', [x, 59.4], [[y, r * 1.3], [y + 0.3, r * 1.3], [y + 0.31, r]], PALE);
      turned(out, 'granite', [x, 59.4], [[y + 0.3, r * 1.18], [y + 0.55, r], [y + (Y - y) * 0.35, r], [Y - 0.75, r * 0.87]], sides, GRANITE);
      turned(out, 'stone', [x, 59.4], [[Y - 0.78, r * 0.94], [Y - 0.6, r * 0.94], [Y - 0.55, r * 0.88], [Y - 0.3, r * 1.12]], sides, PALE);
      square(out, 'stone', [x, 59.4], [[Y - 0.31, r * 0.9], [Y - 0.3, r * 1.2], [Y, r * 1.2]], PALE);
    };
    drum(0.82, FLOOR, 13.7);
    drum(0.68, PARAPET + 0.2, 27.3);
    if (detail > 1) fbox(out, 'stone', L, u - 0.95, u + 0.95, 16.9, PARAPET + 0.2, 2.75, 4.5, PALE);
  }
  if (detail > 1) {
    const at = [-HALF, ...COLUMNS, HALF];
    for (let i = 0; i + 1 < at.length; i++) {
      const a = at[i] + (i ? 0.95 : 0),
        b = at[i + 1] - (i + 2 < at.length ? 0.95 : 0);
      if (b - a > 0.5) balustrade(out, L, a, b, 17, PARAPET + 0.1, 4.15, detail);
    }
  }
  // Doors below, a window and four niches above.
  const door = (u, half, top) => {
    flat(out, 'door', L, u - half, u + half, FLOOR, top, 0.1, VOID);
    if (detail < 2) return;
    for (const s of [-1, 1]) rib(out, 'stone', L, u + s * (half + 0.22) - 0.22, u + s * (half + 0.22) + 0.22, FLOOR, top, 0.3, PALE);
    fbox(out, 'stone', L, u - half - 0.6, u + half + 0.6, top, top + 0.55, 0, 0.45, PALE, { bottom: true });
    if (detail < 3) return;
    for (const s of [-1, 1]) {
      fbox(out, 'door', L, u + s * half * 0.5 - half * 0.42, u + s * half * 0.5 + half * 0.42, FLOOR + 0.5, FLOOR + (top - FLOOR) * 0.45, 0.1, 0.2, WOOD);
      fbox(out, 'door', L, u + s * half * 0.5 - half * 0.42, u + s * half * 0.5 + half * 0.42, FLOOR + (top - FLOOR) * 0.52, top - 0.5, 0.1, 0.2, WOOD);
    }
  };
  door(0, 1.75, 9.2);
  for (const s of [-1, 1]) door(s * 8.6, 1.4, 7.7);
  window_(out, L, 0, 1.15, 19.4, 23.7, detail, { hood: true });
  if (detail > 1) {
    disc(out, L, 0, 25.9, 0.8, 0.12, detail === 3 ? 14 : 8, PALE);
    if (detail === 3) ring(out, L, 0, 25.9, 0.82, 1.05, 0.22, 14, PALE, 0.16);
    for (const u of [-8.6, -4.4, 4.4, 8.6]) niche(out, L, u, 0.62, 19.9, 22.6, detail);
    for (const s of [-1, 1]) {
      flat(out, 'stone', L, s * 8.6 - 1.8, s * 8.6 + 1.8, 9.2, 12.6, 0.1, GREY);
      flat(out, 'stone', L, s * 4.4 - 1, s * 4.4 + 1, FLOOR + 1.4, 12.4, 0.1, GREY);
    }
  }
  attic(out, detail);
}

/** The aedicule of the Virgin over the middle bay, open to the sky, between four saints. */
function attic(out, detail) {
  mass(out, [AXIS - HALF, 56.4, AXIS + HALF, 60.2], EAVE - 0.05, 31.3, 'stone', WHITE);
  const F = facade([AXIS, 60], [1, 0]);
  if (detail > 1)
    for (const s of [-1, 1]) {
      const [a, b] = [7.4, 9.7];
      balustrade(out, F, ...(s > 0 ? [a, b] : [-b, -a]), 31.3, 32.7, -0.4, detail);
    }
  for (const u of [-10.6, -6.6, 6.6, 10.6]) statue(out, [AXIS + u, 59.6], 31.3, 3.1, detail, { base: 1.5, arm: Math.sign(u) });
  const n = pick(detail, 1, 2, 3, 6);
  const back = -1.7;
  const head = 35.1,
    half = 1.75;
  const o = arch({ half, low: 31.3, spring: head, round: true }, pick(detail, 1, 2, 3, 6));
  if (detail < 2) {
    plate(out, F, [[-3.6, 38.3], [3.6, 38.3]], 31.3, back, 0, WHITE);
    pane(out, 'glass', F, o, 0.1, GLASS);
    plate(out, F, [[-2.2, 40.9], [0, 41.9], [2.2, 40.9]], 38.3, back, -0.2, PALE);
  } else {
    // Two piers and the arch between them.
    pierced(out, 'stone', F, [-2.1, 2.1], [31.3, 37.4], o, 0, WHITE);
    const B = facade([AXIS, 60 + back], [-1, 0]);
    pierced(out, 'stone', B, [-2.1, 2.1], [31.3, 37.4], o, 0, WHITE);
    reveal(out, 'stone', F, o, o, 0, back, GREY);
    for (const s of [-1, 1]) {
      fbox(out, 'stone', F, s * 2.85 - 0.76, s * 2.85 + 0.76, 31.3, 37.4, back - 0.1, 0.35, WHITE);
      if (detail === 3) {
        rib(out, 'stone', F, s * 2.85 - 0.45, s * 2.85 + 0.45, 32.4, 37.4, 0.5, PALE);
        fbox(out, 'stone', F, s * 2.85 - 0.9, s * 2.85 + 0.9, 31.3, 32.2, 0, 0.55, PALE);
      }
      urn(out, [AXIS + s * 2.9, 59.3], 38.3, 1.7, detail);
    }
    fbox(out, 'stone', F, -3.8, 3.8, 37.4, 38.3, back - 0.2, 0.6, PALE, { bottom: true });
    // The bent cornice over the arch, and the crest with its oval light.
    plate(out, F, [[-2.6, 38.3], [-0.9, 39.4], [0, 39.6], [0.9, 39.4], [2.6, 38.3]], 38.25, back + 0.3, 0.5, PALE);
    const eye = arch({ half: 1.15, low: 39.4, spring: 39.8, round: true }, detail === 3 ? 5 : 2);
    const crest = facade([AXIS, 59.7], [1, 0]);
    pierced(out, 'stone', crest, [-2, 2], [38.9, 41.3], eye, 0, WHITE);
    pierced(out, 'stone', facade([AXIS, 58.7], [-1, 0]), [-2, 2], [38.9, 41.3], eye, 0, WHITE);
    reveal(out, 'stone', crest, eye, eye, 0, -1, GREY);
    for (const s of [-1, 1]) {
      const p = (y, d) => crest.P(s * 2, y, d);
      const q = [p(38.4, -1), p(38.4, 0), p(41.3, 0), p(41.3, -1)];
      quad4(out, 'stone', ...(s < 0 ? q : q.reverse()), PALE);
    }
    plate(out, crest, [[-2.6, 41.3], [-1.6, 41.45], [-0.8, 42], [0, 42.2], [0.8, 42], [1.6, 41.45], [2.6, 41.3]], 41.05, -1.2, 0.3, PALE);
    fbox(out, 'stone', crest, -2.6, 2.6, 41, 41.06, -1.2, 0.3, PALE, { bottom: true });
    urn(out, [AXIS, 59.2], 42.1, 1.5, detail);
    statue(out, [AXIS, 59.1], 31.3, 4, detail, { base: 0.7 });
  }
  for (const s of [-1, 1]) plate(out, F, shoulder(s * 3.6, 36.4, s * 6.1, 31.9, n), 31.3, back + 0.4, -0.3, WHITE);
}

function tower(out, [x, z, h], detail) {
  const c = [x, z];
  const e = pick(detail, 0, 0, 1, 1);
  mass(out, [x - h, z - h, x + h, z + h], -4, EAVE);
  mass(out, [x - 3.25, z - 3.25, x + 3.25, z + 3.25], EAVE - 0.05, 34.6);
  const faces = [0, 2, 4, 6].map((k) => side(k, h, c));
  if (e) square(out, 'stone', c, [[-0.8, h + 0.2], [1.1, h + 0.2], [1.3, h]], WHITE);
  square(out, 'stone', c, [[15.3, h], [15.5, h + 0.4], [LOW + 0.2, h + 0.85], [LOW + 0.21, h + 0.1], [PARAPET + 0.2, h + 0.1], [PARAPET + 0.21, h]].slice(0, detail < 2 ? 4 : 6), PALE);
  square(out, 'stone', c, [[28.4, h], [28.8, h + 0.35], [EAVE, h + 0.8], [EAVE + 0.01, 3.2]], PALE);
  const own = x > 0 ? 6 : 2; // the side that meets the front's galleries
  for (const [i, F] of faces.entries()) {
    const k = i * 2;
    const open = k === 0 || k === (own + 4) % 8;
    if (k === 4) continue;
    if (open) {
      for (const s of [-1, 1]) {
        pilaster(out, F, s * (h - 0.62), 0.58, 1.3, 13.8, 0.16, detail);
        pilaster(out, F, s * (h - 0.62), 0.58, PARAPET + 0.2, 27.4, 0.16, detail);
      }
      course(out, 'stone', F, -h, h, 13.8, 14.1, 0.2, PALE, detail < 3 ? 1 : detail);
      window_(out, F, 0, 0.75, 19.3, 22.3, detail);
      if (detail > 1) {
        ring(out, F, 0, 25, 0.75, 1.02, 0.14, detail === 3 ? 18 : 8, PALE, detail === 3 ? 0.14 : 0);
        balustrade(out, F, -1.5, 1.5, 17, 18.1, 0.16, detail);
      }
      if (k === 0 && detail > 1) {
        // Arms over an angel, both in pale stone.
        fbox(out, 'stone', F, -1.75, 1.75, 10, 13.6, 0, 0.18, GREY, { bottom: true });
        fbox(out, 'stone', F, -1.9, 1.9, 9.4, 10, 0, 0.4, PALE, { bottom: true });
        fbox(out, 'stone', F, -1.5, 1.5, 2.2, 3.3, 0, 0.5, PALE, { bottom: true });
        const [a, , b] = F.P(0, 0, 0.34);
        figure(out, 'stone', [a, 3.3, b], 4.3, detail === 3 ? 7 : 4, WHITE, 0.17);
        if (detail === 3) {
          ring(out, F, 0, 11.8, 0.5, 1.1, 0.36, 10, PALE, 0.18);
          for (const s of [-1, 1]) figure(out, 'stone', F.P(s * 1.3, 10.1, 0.3), 2.9, 5, WHITE, 0.15);
          plate(out, facade([F.P(0, 0, 0)[0], F.P(0, 0, 0)[2]], F.along), [[-1, 5.8], [-0.5, 7.4], [0, 7.2], [0.5, 7.4], [1, 5.8]], 4.4, 0.02, 0.14, WHITE);
        }
      }
    } else if (detail > 1) {
      // Towards the galleries: pilasters only.
      for (const s of [-1, 1]) pilaster(out, F, s * (h - 0.62), 0.5, PARAPET + 0.2, 27.4, 0.1, detail);
    }
    joints(out, F, -h, h, 1.3, 13.6, 1.1, detail, k === 0 ? [[-2, 2, 2, 13.8]] : []);
  }
  // The pedestal under the bells.
  square(out, 'stone', c, [[EAVE, 3.4], [31.3, 3.4], [31.32, 3.25]], PALE);
  square(out, 'stone', c, [[34.2, 3.25], [34.35, 3.6], [34.7, 3.6], [34.71, 2.9]], PALE);
  belfry(out, c, detail);
}

function belfry(out, c, detail) {
  const h = 3.1;
  const [x, z] = c;
  if (detail < 1) {
    mass(out, [x - h, z - h, x + h, z + h], 34.6, 45.5);
    for (const k of [0, 2, 4, 6]) flat(out, 'glass', side(k, h, c), -1.05, 1.05, 35.8, 40.4, 0.14, VOID);
    square(out, 'slate', c, [[45.4, 3.15], [48.7, 1.55], [50.9, 1], [54.7, 0]], SLATE);
    return finial(out, c, 55.3, 59.6, 0.62, 0);
  }
  const o = arch({ half: 1.05, low: 34.7, spring: 39.5, round: true }, pick(detail, 1, 1, 3, 6));
  for (const k of [0, 2, 4, 6]) {
    const F = side(k, h, c);
    if (detail < 2) {
      flat(out, 'granite', F, -h, h, 34.7, 41.9, 0, GRANITE);
      pane(out, 'glass', F, o, 0.1, VOID);
    } else {
      pierced(out, 'granite', F, [-h, h], [34.7, 41.9], o, 0, GRANITE);
      reveal(out, 'granite', F, o, o, 0, -0.9, JOINT);
      // The bell chamber's inner faces, so the openings show a room and the sky beyond.
      const B = facade(F.P(0, 0, -0.9).filter((_, i) => i !== 1), [-F.along[0], -F.along[1]]);
      pierced(out, 'granite', B, [-h + 0.9, h - 0.9], [34.7, 41.9], o, 0, JOINT);
      for (const s of [-1, 1]) {
        rib(out, 'granite', F, s * 2.62 - 0.4, s * 2.62 + 0.4, 34.7, 41, 0.22, GRANITE);
        rib(out, 'granite', F, s * 1.62 - 0.32, s * 1.62 + 0.32, 34.7, 41, 0.14, GRANITE);
        fbox(out, 'stone', F, s * 1.62 - 0.26, s * 1.62 + 0.26, 39.7, 41, 0.1, 0.42, PALE, { bottom: true });
      }
      balustrade(out, F, -1.05, 1.05, 34.9, 36.1, -0.25, detail, { pitch: 0.34 });
      fbox(out, 'stone', F, -0.24, 0.24, 40.4, 41.5, 0, 0.45, PALE, { bottom: true });
    }
    // Broken pediments over the openings.
    plate(out, F, [[-2.2, 41.6], [0, 42.9], [2.2, 41.6]], 41.2, -0.6, 0.55, PALE);
    if (detail === 3) {
      fbox(out, 'stone', F, -2.2, 2.2, 41.05, 41.22, 0, 0.55, PALE, { bottom: true });
      for (const s of [-1, 1]) beam(out, 'stone', F.P(s * 2.35, 41.7, 0.4), F.P(0, 43.05, 0.4), 0.24, 0.75, PALE);
    }
    if (detail > 1) {
      balustrade(out, facade([x + F.normal[0] * 2.75, z + F.normal[1] * 2.75], F.along), -1.5, 1.5, 43.5, 44.4, 0.06, detail, { pitch: 0.36 });
      flat(out, 'glass', facade([x + F.normal[0] * 2.62, z + F.normal[1] * 2.62], F.along), -0.36, 0.36, 44.6, 45.25, 0.08, VOID);
      // A small lucarne on each slope.
      const S = side(k, 0, c);
      fbox(out, 'slate', S, -0.33, 0.33, 46.5, 47.5, 1.4, 2.5, SLATE_DARK);
      flat(out, 'glass', S, -0.2, 0.2, 46.65, 47.25, 2.56, VOID);
      if (detail === 3) lathe(out, 'metal', [S.P(0, 0, 2.1)[0], S.P(0, 0, 2.1)[2]], [[47.45, 0.34, 0.34], [48.05, 0.03, 0.03], [48.1, 0.13, 0.13], [48.35, 0.02, 0.02]], 5, IRON, { capTop: false });
      const [a, , b] = facade(c, [F.along[0] + F.normal[0], F.along[1] + F.normal[1]]).P(0, 0, -3.65);
      urn(out, [a, b], 43.3, 1.6, detail);
      if (detail === 3) beam(out, 'stone', [x + (a - x) * 1.1, 41.6, z + (b - z) * 1.1], [x + (a - x) * 1.45, 41.6, z + (b - z) * 1.45], 0.3, 0.35, PALE);
    }
  }
  if (detail > 1) {
    abox(out, 'granite', [x - 2.2, 41.4, z - 2.2], [x + 2.2, 41.8, z + 2.2], JOINT);
    abox(out, 'granite', [x - 2.2, 34.6, z - 2.2], [x + 2.2, 34.75, z + 2.2], JOINT, { bottom: false });
    beam(out, 'metal', [x - 2.2, 39.3, z], [x + 2.2, 39.3, z], 0.3, 0.3, IRON);
    turned(out, 'metal', c, [[36.9, 0.92], [37.15, 0.8], [37.9, 0.5], [38.7, 0.42], [39, 0.12]], pick(detail, 4, 4, 6, 12), BRONZE);
  }
  square(out, 'stone', c, detail < 2 ? [[41, 3.15], [41.9, 3.5], [41.91, 2.8]] : [[41, 3.12], [41.25, 3.35], [41.6, 3.35], [41.9, 3.75], [42, 3.75], [42.01, 2.75]], PALE);
  square(out, 'granite', c, [[41.95, 2.75], [43.4, 2.75], [43.41, 2.62], [45.3, 2.62]], GRANITE);
  if (detail > 1) for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) abox(out, 'granite', [x + sx * 2.3 - 0.5, 41.95, z + sz * 2.3 - 0.5], [x + sx * 2.3 + 0.5, 43.5, z + sz * 2.3 + 0.5], GRANITE, { bottom: false });
  square(out, 'stone', c, [[45.1, 2.62], [45.3, 2.95], [45.6, 3.05], [45.61, 2.6]], PALE);
  square(out, 'slate', c, detail < 2 ? [[45.5, 3.1], [46.9, 2.2], [48.7, 1.5]] : [[45.5, 3.15], [46.2, 2.6], [47.2, 2.05], [48.7, 1.55]], SLATE);
  square(out, 'slate', c, [[48.5, 1.45], [48.6, 1.85], [49, 1.85], [49.1, 1.3]], LEAD);
  square(out, 'slate', c, [[49, 1.35], [50.8, 1]], SLATE);
  square(out, 'slate', c, [[50.6, 1], [50.75, 1.4], [51.15, 1.4], [51.2, 0.95]], LEAD);
  square(out, 'slate', c, [[51.15, 1.05], [51.9, 0.68], [54.75, 0.22]], SLATE);
  finial(out, c, 55.3, 59.6, 0.62, detail);
}

// ------------------------------------------------------------------------------------ the wings

/** One wall of the wings: channelled stone below, three rows of windows, cornice and parapet. */
function wingWall(out, F, a, b, windows, detail, { portal, mezzanine = true, skip = [] } = {}) {
  course(out, 'stone', F, a, b, 9.9, 10.7, 0.2, WHITE, detail);
  if (detail < 3) course(out, 'stone', F, a, b, 15.2, LOW, 0.7, PALE, detail);
  else {
    fbox(out, 'stone', F, a, b, 15, 15.35, 0, 0.22, PALE, { bottom: true });
    fbox(out, 'stone', F, a, b, 15.6, LOW, 0, 0.75, PALE, { bottom: true });
    fbox(out, 'stone', F, a, b, 11.05, 11.25, 0, 0.14, PALE, { bottom: true });
    fbox(out, 'stone', F, a, b, PARAPET - 0.22, PARAPET, -0.62, 0.14, PALE, { bottom: true });
    fbox(out, 'granite', F, a, b, -1.2, 1.1, 0, 0.14, GRANITE);
  }
  const gaps = [];
  for (const u of windows) {
    if (u === portal) continue;
    window_(out, F, u, 0.68, 2.6, 5.7, detail, { hood: true, color: rgb('3e464c') });
    gaps.push([u - 1.25, u + 1.25, 2, 6.9]);
    if (mezzanine && detail > 1) {
      window_(out, F, u, 0.42, 7.9, 8.95, detail === 3 ? 2 : 2, { bars: false });
      gaps.push([u - 0.7, u + 0.7, 7.5, 9.4]);
    }
  }
  for (const u of windows) {
    if (skip.includes(u)) continue;
    window_(out, F, u, 0.62, 11.4, 13.8, detail, { hood: detail === 3 });
    if (detail > 1) balustrade(out, F, u - 1.05, u + 1.05, LOW + 0.45, PARAPET - 0.2, 0.02, detail, { pitch: 0.42 });
  }
  gaps.sort((p, q) => p[0] - q[0]);
  joints(out, F, a, b, 1.1, 9.8, 0.75, detail, gaps);
}

/** The end pavilions: an apostle in a great niche, a relief, and a scrolled aedicule on the parapet. */
function pavilionFront(out, F, half, detail) {
  if (detail < 1) return;
  const o = arch({ half: 1.95, low: 0, spring: 7.3, round: true }, pick(detail, 1, 2, 3, 7));
  pane(out, 'stone', F, o, 0.09, SHADE);
  if (detail > 1) {
    const wide = arch({ half: 2.35, low: 0, spring: 7.3, round: true }, pick(detail, 1, 2, 3, 7));
    reveal(out, 'granite', F, wide, o, 0.3, 0.1, GRANITE);
    reveal(out, 'granite', F, wide, wide, 0, 0.3, GRANITE);
    fbox(out, 'stone', F, -0.3, 0.3, 9, 10.2, 0, 0.45, PALE, { bottom: true });
    fbox(out, 'stone', F, -half + 1.1, half - 1.1, 11.3, 14.7, 0, 0.12, WHITE, { bottom: true });
  }
  const foot = F.P(0, 0, 0.85);
  if (detail > 1) fbox(out, 'granite', F, -0.85, 0.85, -0.2, 2.6, 0, 1.7, rgb('77767a'));
  figure(out, 'metal', [foot[0], detail > 1 ? 2.6 : 0.3, foot[2]], detail > 1 ? 4.6 : 6.9, pick(detail, 3, 4, 4, 9), BRONZE, 0.19);
  if (detail === 3) {
    beam(out, 'metal', [foot[0], 6.1, foot[2]], F.P(0.95, 5.2, 1.5), 0.42, 0.42, BRONZE);
    // The relief: a ship, a sail, a crowd, in a few slabs.
    for (const [u, y, w, h] of [[-3.3, 11.6, 0.9, 2.5], [-2.2, 11.6, 0.8, 1.6], [-0.9, 11.6, 1, 1.1], [0.9, 11.7, 1.1, 0.8], [2.6, 11.7, 1.6, 1], [2.9, 12.7, 0.7, 1.4]])
      fbox(out, 'stone', F, u - w / 2, u + w / 2, y, y + h, 0.12, 0.26, PALE, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'stone', F, s * (half - 0.7) - 0.3, s * (half - 0.7) + 0.3, 11.2, 14.9, 0, 0.1, PALE, { bottom: true });
  }
  // The aedicule on the parapet, a couple of metres behind its face.
  const n = pick(detail, 1, 1, 3, 6);
  plate(out, F, [...shoulder(-1.5, 22.4, -3.3, 18.6, n), ...shoulder(1.5, 22.4, 3.3, 18.6, n)], PARAPET - 0.1, -1.5, -0.4, WHITE);
  if (detail < 2) return;
  fbox(out, 'stone', F, -1.5, 1.5, PARAPET, 22.3, -1.65, -0.22, WHITE);
  fbox(out, 'stone', F, -0.75, 0.75, 19, 21.4, -0.22, -0.08, PALE, { bottom: true });
  plate(out, F, [[-1.95, 22.5], [-1.2, 23.1], [0, 23.4], [1.2, 23.1], [1.95, 22.5]], 22.28, -1.8, 0.05, PALE);
  fbox(out, 'stone', F, -1.95, 1.95, 22.2, 22.3, -1.8, 0.05, PALE, { bottom: true });
}

function wings(out, detail) {
  const flatTop = ['tile', FLAT];
  // West: a single range between the tower and its pavilion.
  mass(out, [19.95, 45.9, 55.05, 55.5], FOOT, LOW + 0.02, 'granite', GRANITE);
  mass(out, [55, 44.5, 67.05, 59.8], FOOT, LOW + 0.03, 'granite', GRANITE);
  // East: the ranges round their court, the pavilion at the corner of Calle Bailen.
  const court = [[-59, 20.5], [-41.5, 20.5], [-41.5, 40], [-59, 40]];
  if (detail < 1) mass(out, [-66.7, 13.5, -19.2, 55.5], -3, LOW, 'granite', GRANITE, ['slate', FLAT]);
  else {
    extrude(out, 'granite', [[-66.7, 13.5], [-34, 13.5], [-34, 46], [-19.2, 46], [-19.2, 55.5], [-66.7, 55.5]], -3, LOW + 0.02, GRANITE, { holes: [court], topSlot: 'slate', topColor: FLAT });
  }
  mass(out, [-66.72, 46, -55, 60.35], -3, LOW + 0.03, 'granite', GRANITE);
  // Roofs behind the parapets.
  const roof = (r, y, Y, slot, color) => hipped(out, r, y, Y, slot, color);
  roof([20.6, 46.6, 54.6, 54.8], LOW + 0.05, PARAPET + 0.3, 'slate', FLAT);
  roof([55.7, 45.2, 66.4, 59.1], LOW + 0.05, PARAPET + 0.2, 'slate', FLAT);
  roof([-41, 14.6, -34.8, 45.4], LOW + 0.05, 19.6, 'tile', TILE);
  // Parapets: thin walls along every outer edge.
  const wall = (F, a, b) => fbox(out, 'stone', F, a, b, LOW - 0.3, PARAPET - 0.05, -0.5, 0.03, WHITE);
  const W1 = facade([37.5, 55.45], [1, 0]),
    W2 = facade([61, 59.8], [1, 0]),
    W3 = facade([67.05, 52.2], [0, -1]),
    W4 = facade([61, 44.5], [-1, 0]),
    W5 = facade([37.5, 45.9], [-1, 0]),
    W6 = facade([55.02, 57.6], [0, 1]);
  const E1 = facade([-37.1, 55.5], [1, 0]),
    E2 = facade([-60.9, 60.35], [1, 0]),
    E3 = facade([-66.72, 37], [0, 1]),
    E4 = facade([-55, 57.9], [0, -1]),
    E5 = facade([-50.4, 13.5], [-1, 0]);
  if (detail > 0) {
    for (const [F, a, b] of [[W1, -17.5, 17.5], [W2, -6, 6.05], [W3, -7.6, 7.65], [W4, -6, 6], [W5, -17.5, 17.5], [E1, -17.9, 17.9], [E2, -5.8, 5.9], [E3, -23.5, 23.35], [E5, -16.3, 16.3], [W6, -2.2, 2.2], [E4, -2.4, 2.4]]) wall(F, a, b);
    const bays = [-10.6, -5.3, 0, 5.3, 10.6];
    wingWall(out, W1, -17.5, 17.5, bays, detail);
    wingWall(out, E1, -17.9, 17.9, bays, detail);
    course(out, 'stone', W2, -6, 6.05, 15.2, LOW, 0.7, PALE, detail);
    course(out, 'stone', E2, -5.8, 5.9, 15.2, LOW, 0.7, PALE, detail);
    course(out, 'stone', W2, -6, 6.05, 10, 10.7, 0.2, WHITE, detail);
    course(out, 'stone', E2, -5.8, 5.9, 10, 10.7, 0.2, WHITE, detail);
    joints(out, W2, -6, 6.05, 0.4, 9.8, 0.75, detail, [[-2.4, 2.4, 0, 9.9]]);
    joints(out, E2, -5.8, 5.9, 0.4, 9.8, 0.75, detail, [[-2.4, 2.4, 0, 9.9]]);
    pavilionFront(out, W2, 6, detail);
    pavilionFront(out, E2, 5.85, detail);
    wingWall(out, W3, -7.6, 7.65, [-3.7, 3.7], detail);
    wingWall(out, W4, -6, 6, [-3, 3], detail, { mezzanine: false });
    wingWall(out, W5, -17.5, 12, [-13, -7.8, -2.6, 2.6, 7.8], detail, { mezzanine: false });
    wingWall(out, E3, -23.5, 23.35, [-19.5, -13, -6.5, 0, 6.5, 13, 19.5], detail, { portal: 6.5 });
    wingWall(out, E5, -16.3, 16.3, [-12, -6, 0, 6, 12], detail);
    // The museum's door on Calle Bailen, up a stair along the wall.
    if (detail > 1) {
      flat(out, 'door', E3, 5.7, 7.3, 2.6, 5.9, 0.12, rgb('8f8c86'));
      fbox(out, 'stone', E3, 5.1, 7.9, 6, 6.7, 0, 0.5, PALE, { bottom: true });
      fbox(out, 'stone', E3, 4.9, 8.1, -1, 2.5, 0, 3, WHITE);
      const n = detail === 3 ? 7 : 3;
      for (const s of [-1, 1])
        for (let i = 0; i < n; i++) {
          const p = 6.5 + s * (1.6 + (i * 3.6) / n),
            q = 6.5 + s * (1.6 + ((i + 1) * 3.6) / n);
          fbox(out, 'stone', E3, Math.min(p, q), Math.max(p, q), -1, 2.5 - (2.5 * (i + 0.5)) / n, 0.9, 3, i % 2 ? GREY : WHITE);
        }
      balustrade(out, E3, 4.9, 8.1, 2.5, 3.5, 2.8, detail);
    }
    // The court's own windows.
    if (detail > 1) {
      const c = outwardRing(court).reverse();
      for (let i = 0; i < 4; i++) {
        const F = wallFace(c[i], c[(i + 1) % 4]);
        for (let u = 2.6; u < F.length - 1.5; u += 4.9) for (const [y, Y] of [[2.6, 5.4], [11.2, 13.6]]) window_(out, F, u, 0.62, y, Y, 2);
      }
    }
  }
}

function hipped(out, [x0, z0, x1, z1], y, Y, slot, color) {
  const k = Math.min(x1 - x0, z1 - z0) / 2;
  const long = x1 - x0 >= z1 - z0;
  const P = long ? [x0 + k, Y, (z0 + z1) / 2] : [(x0 + x1) / 2, Y, z0 + k],
    Q = long ? [x1 - k, Y, (z0 + z1) / 2] : [(x0 + x1) / 2, Y, z1 - k];
  const A = [x0, y, z0],
    B = [x1, y, z0],
    C = [x1, y, z1],
    D = [x0, y, z1];
  const faces = long ? [[D, C, Q, P], [B, A, P, Q], [A, D, P], [C, B, Q]] : [[A, D, Q, P], [C, B, P, Q], [B, A, P], [D, C, Q]];
  for (const f of faces) (f.length === 3 ? tri : quad4)(out, slot, ...f, color);
}

// ------------------------------------------------------------------------------------ nave, transepts, base of the dome

/** The upper wall of an arm of the church: round lights between concave buttresses with urns on them. */
function clerestory(out, F, a, b, bays, detail, { reach = 5, ends = [true, true] } = {}) {
  cornice(out, F, a, b, 28.6, EAVE, 0.55, detail, GOLDPALE);
  if (detail < 1) return;
  const step = (b - a) / bays;
  for (let i = 0; i < bays; i++) {
    const u = a + step * (i + 0.5);
    disc(out, F, u, 22.9, 1.35, 0.1, pick(detail, 4, 5, 8, 16), GLASS, 'glass');
    if (detail < 2) continue;
    ring(out, F, u, 22.9, 1.35, 1.7, 0.22, pick(detail, 4, 5, 8, 16), GOLDPALE, detail === 3 ? 0.2 : 0);
    if (detail === 3) {
      for (let k = 0; k < 3; k++) {
        const t = (k * Math.PI) / 3;
        bar(out, F, [u - 1.3 * Math.cos(t), 22.9 - 1.3 * Math.sin(t)], [u + 1.3 * Math.cos(t), 22.9 + 1.3 * Math.sin(t)], 0.05, 0.08, 2, 'stone', GOLDDARK);
      }
      ring(out, F, u, 22.9, 0.5, 0.6, 0.16, 8, GOLDDARK);
    }
  }
  for (let i = 0; i <= bays; i++) {
    if ((i === 0 && !ends[0]) || (i === bays && !ends[1])) continue;
    const u = Math.min(b - 0.45, Math.max(a + 0.45, a + step * i));
    flyer(out, F, u, 0.42, 27.4, reach, 18.4, 16.5, detail, GOLDSTONE);
    fbox(out, 'stone', F, u - 0.5, u + 0.5, 27, 29.9, 0, 0.8, GOLDPALE, { bottom: true });
    const [x, , z] = F.P(u, 0, 0.45);
    if (detail > 1) urn(out, [x, z], 29.9, 1.5, detail);
  }
}

function body(out, detail) {
  const g = ['slate', SLATE_DARK];
  // Nave and its aisles; the aisles' outer walls are plain between short piers.
  mass(out, [-6.7, 14, 7.3, 53.6], detail < 1 ? 15 : 14, EAVE - 0.02, 'stone', GOLDSTONE);
  mass(out, [-19.1, 14.5, 19.2, 53.5], FOOT, LOW, 'stone', GOLDSTONE, g);
  gableRoof(out, 'slate', [AXIS, 14], [AXIS, 55.2], 13.6, EAVE, RIDGE, SLATE, { overhang: 0.55, endSlot: 'slate' });
  const NE = facade([-6.7, 34], [0, 1]),
    NW = facade([7.3, 34], [0, -1]);
  clerestory(out, NE, -19.4, 19.5, 6, detail, { ends: [false, true] });
  clerestory(out, NW, -19.5, 19.4, 6, detail, { ends: [true, false] });
  for (const s of [-1, 1]) {
    const F = s < 0 ? facade([-19.1, 30], [0, 1]) : facade([19.2, 30], [0, -1]);
    cornice(out, F, -15.5, 15.5, 15.4, LOW, 0.5, detail, GOLDPALE);
    if (detail > 0) {
      fbox(out, 'stone', F, -15.5, 15.5, LOW, 17.6, -0.4, 0, GOLDSTONE);
      for (const u of [-13, -6.5, 0, 6.5, 13]) if (detail > 1) arched(out, F, u, 0.9, 6.4, 11, detail);
      for (const u of detail > 1 ? [-9.75, -3.25, 3.25, 9.75] : []) fbox(out, 'stone', F, u - 0.5, u + 0.5, FOOT, 15.6, 0, 1, GOLDSTONE);
    }
    // Lean-to roofs over the aisles.
    const [a, b] = s < 0 ? [-18.4, -6.7] : [7.3, 18.5];
    const [ya, yb] = s < 0 ? [16.6, 18.6] : [18.6, 16.6];
    quad4(out, 'slate', [a, ya, 53.4], [b, yb, 53.4], [b, yb, 14.6], [a, ya, 14.6], SLATE_DARK);
    // The white angel on his pier beside the tower.
    const x = s < 0 ? -20 : 20.4;
    mass(out, [x - 1.1, 43.9, x + 1.1, 46.2], FOOT, 20.4, 'stone', GOLDSTONE);
    if (detail > 0) {
      square(out, 'stone', [x, 45.05], [[19.6, 1.12], [19.8, 1.5], [20.4, 1.5], [20.41, 0.9], [21, 0.9]], GOLDPALE, { capTop: true });
      figure(out, 'stone', [x, 21, 45.05], 4, detail === 3 ? 8 : 4, PALE, 0.19);
      if (detail > 1)
        for (const w of [-1, 1]) {
          const p = [[x + w * 0.2, 23.2, 44.6], [x + w * 1.5, 22.6, 44.3], [x + w * 1.25, 24.9, 44.2], [x + w * 0.2, 24.2, 44.6]];
          quad4(out, 'stone', ...(w > 0 ? p : p.slice().reverse()), PALE);
          quad4(out, 'stone', ...(w > 0 ? p.slice().reverse() : p).map(([a, b, c]) => [a, b, c - 0.12]), PALE);
        }
    }
  }
  transept(out, -1, detail);
  transept(out, 1, detail);
  block(out, detail);
}

function transept(out, s, detail) {
  const x1 = s < 0 ? -34.4 : 35.5,
    x0 = s * 12;
  const [a, b] = s < 0 ? [x1, x0] : [x0, x1];
  mass(out, [s < 0 ? a + 0.6 : a, -6.2, b, 7.6], LOW - 0.1, EAVE - 0.02, 'stone', GOLDSTONE);
  gableRoof(out, 'slate', [x1 - s * 1.2, 0.7], [x0, 0.7], 13.8, EAVE, RIDGE, SLATE, { overhang: 0.5, endSlot: 'slate' });
  const g = ['slate', SLATE_DARK];
  mass(out, s < 0 ? [-32.4, -15.6, -12, 14.7] : [12, -13.7, 35.5, 14.5], FOOT, LOW - 0.03, 'stone', GOLDSTONE, g);
  if (s < 0) mass(out, [-34.4, -16, -32.3, 14.78], FOOT, LOW - 0.02, 'granite', GRANITE, g);
  if (s > 0) mass(out, [25.5, 14.4, 34.4, 17.35], FOOT, LOW - 0.05, 'stone', GOLDSTONE, g);
  const len = Math.abs(x1 - x0);
  const north = facade([s < 0 ? x1 : x0, 7.6], [1, 0]),
    south = facade([s < 0 ? x0 : x1, -6.2], [-1, 0]);
  clerestory(out, north, 0.6, len - 0.8, 3, detail, { reach: 4.4, ends: s < 0 ? [true, false] : [false, true] });
  clerestory(out, south, 0.8, len - 0.6, 3, detail, { reach: 4.4, ends: s < 0 ? [false, true] : [true, false] });
  if (s < 0) {
    const S = facade([-30, -15.6], [-1, 0]);
    cornice(out, S, -2.4, 2.2, 15.4, LOW, 0.5, detail, GOLDPALE);
    if (detail > 0) fbox(out, 'stone', S, -2.4, 2.2, LOW, 17.6, -0.4, 0, GOLDSTONE);
    if (detail > 1) arched(out, S, -0.1, 1.2, 4, 11, detail, { color: VOID, bars: 0 });
  }
  if (s < 0) bailenFront(out, detail);
  else westFront(out, detail);
}

/** The transept front on Calle Bailen: a broad lower order, a pedimented upper one between volutes. */
function bailenFront(out, detail) {
  const F = facade([-34.4, 0.7], [0, 1]);
  const granite = (a, b, y, Y, d) => fbox(out, 'granite', F, a, b, y, Y, -0.9, d, GRANITE);
  granite(-7.6, 7.6, LOW - 1, EAVE, 0.3);
  course(out, 'stone', F, -16.7, 14, 15.2, LOW + 0.1, 1, WHITE, detail);
  if (detail < 1) return tri(out, 'stone', F.P(-8, EAVE, 0.4), F.P(8, EAVE, 0.4), F.P(0, 34.2, 0.4), PALE);
  fbox(out, 'stone', F, -16.7, 14, LOW, PARAPET, -1, 0.25, WHITE);
  // Lower order.
  granite(-16.7, -11.6, -3, 15.2, 0.9);
  joints(out, facade([-35.3, 0.7], [0, 1]), -16.7, -11.6, -0.8, 15, 1, detail);
  if (detail === 3) course(out, 'stone', F, -11.6, 14, 13.3, 13.6, 0.18, PALE, 3);
  for (const u of [-10.7, -6.4, -3.9, 3.9, 6.4, 13]) pilaster(out, F, u, 0.62, 1.2, 13.3, u < -10 || u > 12 ? 0.2 : 0.5, detail);
  const o = arch({ half: 1.8, low: 1.2, spring: 8.6, round: true }, pick(detail, 1, 1, 3, 6));
  pane(out, 'door', F, o, 0.1, rgb('6b665f'));
  if (detail > 1) {
    const wide = arch({ half: 2.35, low: 1.2, spring: 8.6, round: true }, pick(detail, 1, 1, 3, 6));
    reveal(out, 'granite', F, wide, o, 0.4, 0.11, GRANITE);
    reveal(out, 'granite', F, wide, wide, 0, 0.4, GRANITE);
    fbox(out, 'stone', F, -0.32, 0.32, 10.2, 11.7, 0, 0.6, PALE, { bottom: true });
    for (const s of [-1, 1]) {
      flat(out, 'stone', F, s * 8.6 - 1.6, s * 8.6 + 1.6, 8.3, 8.9, 0.1, PALE);
      fbox(out, 'stone', F, s * 9 - 1.4, s * 9 + 1.4, 1.2, 1.7, 0, 0.4, WHITE);
    }
    // The stair before the door.
    const n = detail === 3 ? 6 : 3;
    for (let i = 0; i < n; i++) fbox(out, 'stone', F, -7.6 - (n - i) * 0.4, 7.6 + (n - i) * 0.4, -3, (1.2 * (i + 1)) / n, 0, 2.6 + (n - i) * 0.42, i % 2 ? GREY : WHITE);
  }
  // Upper order.
  if (detail > 1) {
    for (const u of [-6.8, -3.5, 3.5, 6.8]) pilaster(out, facade([-34.7, 0.7], [0, 1]), u, 0.5, PARAPET, 27.3, 0.22, detail);
    const U = facade([-34.7, 0.7], [0, 1]);
    window_(out, U, 0, 1, 20.3, 24.2, detail);
    plate(out, U, [[-1.8, 25.1], [-0.9, 25.6], [0, 25.8], [0.9, 25.6], [1.8, 25.1]], 24.8, 0, 0.45, PALE);
    for (const s of [-1, 1]) {
      niche(out, U, s * 5.15, 0.6, 20.6, 23.4, detail);
      if (detail === 3) {
        fbox(out, 'granite', U, s * 5.15 - 0.8, s * 5.15 + 0.8, 25, 26.8, 0, 0.12, GRANITE, { bottom: true });
        fbox(out, 'stone', U, s * 5.15 - 1.05, s * 5.15 + 1.05, 24.3, 24.6, 0, 0.2, PALE, { bottom: true });
      }
    }
  }
  cornice(out, F, -7.8, 7.8, 28.5, EAVE, 1.1, detail);
  plate(out, F, [[-7.9, EAVE + 0.1], [0, 34], [7.9, EAVE + 0.1]], EAVE - 0.05, -0.8, 0.35, GRANITE, 'granite');
  if (detail > 1) for (const s of [-1, 1]) beam(out, 'stone', F.P(s * 8.4, EAVE + 0.2, 0.55), F.P(0, 34.35, 0.55), 0.55, 1.3, PALE);
  // Volutes, obelisks, balls and the cross.
  const n = pick(detail, 1, 2, 3, 7);
  for (const s of [-1, 1]) {
    plate(out, F, shoulder(s * 7.5, 26.6, s * 11.9, 20.7, n), PARAPET - 0.1, -0.8, 0.12, GRANITE, 'granite');
    if (detail > 1) {
      fbox(out, 'granite', F, s * 13 - 1.1, s * 13 + 1.1, PARAPET, 21, -0.9, 0.35, GRANITE);
      for (const u of [12.4, 13.8]) obelisk(out, [F.P(0, 0, -0.3)[0], 0.7 + s * u - (s < 0 ? 0 : 0)], 0.42, 21, 24.6, detail);
      // The grooved ovals.
      if (detail === 3)
        for (const [w, h] of [[1.35, 0.95], [0.95, 0.62], [0.55, 0.3]]) {
          const c = s * 10.1,
            y = 19.7;
          for (const e of [-1, 1]) {
            flat(out, 'granite', F, c - w, c + w, y + e * h - 0.05, y + e * h + 0.05, 0.19, JOINT);
            flat(out, 'granite', F, c + e * (w + 0.18) - 0.05, c + e * (w + 0.18) + 0.05, y - h * 0.6, y + h * 0.6, 0.19, JOINT);
          }
        }
      const [x] = F.P(0, 0, -0.5);
      fbox(out, 'stone', F, s * 7 - 0.6, s * 7 + 0.6, EAVE, 31.6, -1.6, 0.1, WHITE);
      for (const d of [0, 1]) turned(out, 'stone', [x - 0.1 + d * 1.1, 0.7 + s * 7], [[31.6, 0.3], [31.9, 0.55], [32.3, 0.5], [32.6, 0]], detail === 3 ? 8 : 4, PALE);
    }
  }
  if (detail > 1) {
    square(out, 'stone', [-34.6, 0.7], [[33.8, 0.75], [35.2, 0.6], [35.3, 0.85], [35.5, 0.85], [35.6, 0.3]], PALE);
    turned(out, 'stone', [-34.6, 0.7], [[35.55, 0.3], [35.9, 0.55], [36.3, 0.45], [36.5, 0]], detail === 3 ? 8 : 4, PALE);
    beam(out, 'metal', [-34.6, 36.4, 0.7], [-34.6, 38.9, 0.7], 0.14, 0.14, IRON);
    beam(out, 'metal', [-34.6, 38, 0], [-34.6, 38, 1.4], 0.14, 0.14, IRON);
  }
}

/** The plainer transept front to the west, a round turret at its corner. */
function westFront(out, detail) {
  const F = facade([35.5, 0.7], [0, -1]);
  course(out, 'stone', F, -13.8, 14.4, 15.3, LOW, 0.6, GOLDPALE, detail);
  if (detail < 1) return;
  fbox(out, 'stone', F, -13.8, 14.4, LOW, 17.6, -0.4, 0.05, GOLDSTONE);
  cornice(out, F, -7.2, 7.2, 28.6, EAVE, 0.7, detail, GOLDPALE);
  plate(out, F, [[-7.4, EAVE + 0.1], [0, 33.9], [7.4, EAVE + 0.1]], EAVE - 0.05, -0.8, 0.12, GOLDSTONE);
  if (detail > 1) {
    for (const s of [-1, 1]) {
      beam(out, 'stone', F.P(s * 7.8, EAVE + 0.2, 0.3), F.P(0, 34.2, 0.3), 0.45, 1.1, GOLDPALE);
      rib(out, 'stone', F, s * 5.9 - 0.7, s * 5.9 + 0.7, 17.6, 28.6, 0.25, GOLDPALE);
      rib(out, 'stone', F, s * 3.4 - 0.4, s * 3.4 + 0.4, 17.6, 28.6, 0.18, GOLDPALE);
      for (const u of [9, 13]) {
        fbox(out, 'stone', F, s * u - 0.55, s * u + 0.55, FOOT, 15.4, 0, 1.2, GOLDSTONE);
        obelisk(out, [35.9, 0.7 - s * u], 0.45, LOW, 20.2, detail);
      }
      arched(out, F, s * 11, 0.8, 7, 11, detail);
    }
    window_(out, F, 0, 1.25, 20.2, 24.8, detail, { hood: true });
    arched(out, F, 0, 1.5, 3, 9, detail);
    square(out, 'stone', [35.2, 0.7], [[33.8, 0.6], [34.8, 0.5], [35, 0.7], [35.2, 0.3]], PALE);
    urn(out, [35.2, 0.7], 35.1, 1.3, detail);
    beam(out, 'metal', [35.2, 36.3, 0.7], [35.2, 38.2, 0.7], 0.13, 0.13, IRON);
    beam(out, 'metal', [35.2, 37.5, 0.1], [35.2, 37.5, 1.3], 0.13, 0.13, IRON);
    for (const u of [-9.6, -6.6, 6.6]) urn(out, [35.1, 0.7 - u], u < -9 ? 17.6 : 29.9, 1.7, detail);
  }
  const t = [33.6, -7.4];
  turned(out, 'stone', t, [[15, 1.35], [32.2, 1.35], [32.3, 1.65], [32.9, 1.65], [34, 0.5]].slice(0, 5), pick(detail, 4, 6, 8, 16), GOLDPALE);
  if (detail > 1) figure(out, 'metal', [t[0], 33.9, t[1]], 2.9, detail === 3 ? 7 : 4, BRONZE, 0.17);
}

/** The square base of the dome with its balustrade and twelve bronze saints. */
function block(out, detail) {
  const [x0, z0, x1, z1] = [-12.5, -13.4, 12.3, 14.4];
  mass(out, [x0, z0, x1, z1], 14, BLOCK - 0.02, 'stone', GOLDSTONE, ['stone', GOLDDARK]);
  const faces = [
    [facade([-0.1, z1], [1, 0]), 12.4],
    [facade([x1, 0.5], [0, -1]), 13.9],
    [facade([-0.1, z0], [-1, 0]), 12.4],
    [facade([x0, 0.5], [0, 1]), 13.9],
  ];
  for (const [F, h] of faces) {
    cornice(out, F, -h, h, 33.2, BLOCK, 0.6, detail, GOLDPALE);
    if (detail < 1) continue;
    if (detail === 1) {
      fbox(out, 'stone', F, -h, h, BLOCK, 35.4, -0.4, 0, WHITE);
      continue;
    }
    course(out, 'stone', F, -h, h, 28.6, EAVE, 0.45, GOLDPALE, detail);
    for (const s of [-1, 1]) window_(out, F, s * (h - 3.1), 0.68, 30.3, 32.3, detail, { frame: GOLDPALE });
    const posts = [-h + 0.5, -h * 0.48, h * 0.48, h - 0.5];
    for (let i = 0; i < 3; i++) balustrade(out, F, posts[i] + 0.5, posts[i + 1] - 0.5, BLOCK, 35.4, -0.25, detail, { color: WHITE });
    for (const [i, u] of posts.entries()) {
      if (i === 0) continue; // each corner belongs to the next side
      const [x, , z] = F.P(u, 0, -0.3);
      square(out, 'stone', [x, z], [[BLOCK - 0.05, 0.55], [35.7, 0.55], [35.75, 0.35]], WHITE, { capTop: true });
      figure(out, 'metal', [x, 35.7, z], 3.2, detail === 3 ? 7 : 4, BRONZE, 0.19);
      if (detail === 3) {
        const p = F.P(u + (i % 2 ? 0.75 : -0.75), 37.6, 0.1);
        beam(out, 'metal', [x, 38.1, z], p, 0.26, 0.26, BRONZE);
        if (i === 2) beam(out, 'metal', [p[0], 35.8, p[2]], [p[0], 39.4, p[2]], 0.07, 0.07, BRONZE);
      }
    }
  }
}

// ------------------------------------------------------------------------------------ the dome

function drum(out, detail) {
  const h = 10;
  loft(out, 'stone', [[BLOCK - 0.1, plan(h)], [46, plan(h)]], GOLDSTONE);
  loft(out, 'stone', detail < 2 ? [[45.8, plan(h)], [DRUM, plan(h + 1)], [DRUM + 0.01, plan(h - 0.4)]] : [[45.6, plan(h)], [45.9, plan(h + 0.35)], [46.5, plan(h + 0.4)], [47, plan(h + 0.95)], [DRUM - 0.2, plan(h + 1.05)], [DRUM, plan(h + 0.9)], [DRUM + 0.01, plan(h - 0.4)]], GOLDPALE);
  const s = h * (1 - CUT);
  const steps = pick(detail, 2, 2, 4, 8);
  for (const k of [0, 2, 4, 6]) {
    const F = side(k, h);
    const o = arch({ half: 4.6, low: 35.4, spring: 38.9, round: true }, steps);
    pane(out, 'glass', F, o, 0.1, GLASS);
    if (detail < 1) continue;
    const wide = arch({ half: 5.45, low: 35.4, spring: 38.9, round: true }, steps);
    reveal(out, 'stone', F, wide, o, detail > 1 ? 0.55 : 0.2, detail > 1 ? 0.12 : 0.2, GOLDPALE);
    if (detail > 1) {
      reveal(out, 'stone', F, wide, wide, 0, 0.55, GOLDPALE);
      for (const m of [-1.55, 1.55]) rib(out, 'stone', F, m - 0.32, m + 0.32, 35.4, 38.9 + Math.sqrt(4.6 * 4.6 - m * m) - 0.1, 0.5, GOLDPALE);
      // Slate in the spandrels.
      for (const e of [-1, 1]) {
        const [a, b, c, d] = [[6.05, 40.6], [6.05, 44.6], [2.9, 44.6], [4.6, 42.9]].map(([u, y]) => F.P(e * u, y, 0.09));
        for (const t of [[a, b, d], [b, c, d]]) tri(out, 'slate', ...(e > 0 ? t : t.reverse()), SLATE_DARK);
      }
      fbox(out, 'stone', F, -0.42, 0.42, 43.6, 46.4, 0, 1, GOLDPALE, { bottom: true });
      plate(out, F, [[-1.3, 48.1], [-0.7, 48.9], [0, 49.1], [0.7, 48.9], [1.3, 48.1]], DRUM - 0.05, -0.4, 0.8, GOLDPALE);
    }
    if (detail === 3) {
      for (const y of [37.2, 38.9, 40.6, 42.1]) {
        const w = y > 38.9 ? Math.sqrt(4.6 * 4.6 - (y - 38.9) ** 2) : 4.6;
        for (const [a, b] of [[-w, -1.87], [-1.23, 1.23], [1.87, w]]) if (b - a > 0.3) flat(out, 'stone', F, a, b, y - 0.04, y + 0.04, 0.16, SHADE);
      }
    }
  }
  if (detail < 1) return;
  for (const k of [1, 3, 5, 7]) {
    const apothem = (h + s) / Math.SQRT2;
    arched(out, side(k, apothem), 0, 0.95, 37.2, 42.2, detail);
    if (detail === 3) fbox(out, 'stone', side(k, apothem), -1.5, 1.5, 44, 45, 0, 0.12, GOLDPALE, { bottom: true });
  }
  // Eight buttresses sweeping out at the foot, an urn over each.
  for (const k of [0, 2, 4, 6]) {
    const F = side(k, h);
    for (const e of [-1, 1]) {
      flyer(out, F, e * (s - 0.35), 0.45, 44.2, 1.8, 35.6, BLOCK, detail, GOLDPALE);
      if (detail > 1) fbox(out, 'stone', F, e * (s - 0.35) - 0.5, e * (s - 0.35) + 0.5, 43.6, 46, 0, 0.65, GOLDPALE, { bottom: true });
      const [x, , z] = F.P(e * (s - 0.35), 0, 0.1);
      urn(out, [x, z], DRUM, 2.5, detail);
    }
  }
}

function dome(out, detail) {
  const n = pick(detail, 3, 4, 7, 12);
  const r = 9.75,
    top = 3.1,
    y0 = 48,
    y1 = 58.6;
  const end = Math.acos(top / r),
    b = (y1 - y0) / Math.sin(end);
  const rings = Array.from({ length: n + 1 }, (_, i) => {
    const a = (end * i) / n;
    return [y0 + b * Math.sin(a), plan(r * Math.cos(a))];
  });
  loft(out, 'slate', rings, SLATE);
  if (detail > 1) {
    // Lead rolls on the eight groins.
    for (let i = 0; i < 8; i++)
      for (let j = 0; j + 1 < rings.length; j++) {
        const [y, p] = rings[j],
          [Y, q] = rings[j + 1];
        const e = [p[i], q[i]].map(([x, z]) => [x * 1.012, z * 1.012]);
        const w = 0.16;
        const t = Math.atan2(p[i][1], p[i][0]) + Math.PI / 2;
        const [c, m] = [Math.cos(t) * w, Math.sin(t) * w];
        quad4(out, 'slate', [e[0][0] - c, y + 0.05, e[0][1] - m], [e[1][0] - c, Y + 0.05, e[1][1] - m], [e[1][0] + c, Y + 0.05, e[1][1] + m], [e[0][0] + c, y + 0.05, e[0][1] + m], LEAD);
      }
    // A round light in each broad side.
    for (const k of [0, 2, 4, 6]) {
      const y = 53;
      const R = r * Math.cos(Math.asin((y - y0) / b));
      const F = side(k, R);
      const m = detail === 3 ? 12 : 6;
      const [cx, , cz] = F.P(0, 0, 0);
      const at = (i, rad, d) => {
        const a = (i / m) * 2 * Math.PI;
        return F.P(rad * Math.cos(a), y + rad * Math.sin(a), d);
      };
      for (let i = 0; i < m; i++) quad4(out, 'slate', at(i, 0.95, -1.2), at(i + 1, 0.95, -1.2), at(i + 1, 0.95, 0.75), at(i, 0.95, 0.75), LEAD);
      ring(out, F, 0, y, 0.55, 0.95, 0.75, m, LEAD);
      disc(out, F, 0, y, 0.62, 0.62, m, VOID, 'glass');
      if (Number.isNaN(cx + cz)) throw new Error('dome light');
    }
  }
  lantern(out, detail);
}

function lantern(out, detail) {
  const c = [0, 0];
  octagon(out, 'slate', c, detail < 2 ? [[58.2, 3.5], [59, 3.2], [59.3, 2.6]] : [[58.1, 3.3], [58.3, 3.75], [58.8, 3.7], [59.1, 3.1], [59.7, 2.75]], LEAD);
  octagon(out, 'slate', c, [[59.1, 2.5], [63.6, 2.5]], SLATE_DARK);
  octagon(out, 'slate', c, detail < 2 ? [[63.4, 2.5], [64.3, 3.4], [64.6, 3.4]] : [[63.2, 2.5], [63.5, 2.8], [63.9, 2.9], [64.2, 3.45], [64.6, 3.45]], SLATE_DARK);
  octagon(out, 'slate', c, detail < 2 ? [[64.58, 3.4], [66.6, 1.6], [71.4, 0.25]] : [[64.58, 3.4], [65, 2.7], [65.8, 2.1], [66.1, 2.2], [66.4, 2.15], [66.6, 1.55], [68.6, 0.9], [71.4, 0.28]], LEAD);
  if (detail > 0)
    for (let k = 0; k < 8; k++) {
      const F = side(k, 2.5);
      if (detail < 2) flat(out, 'glass', F, -0.55, 0.55, 59.9, 62.6, 0.1, GLASS);
      else {
        arched(out, F, 0, 0.52, 59.9, 62, detail, { frame: SLATE, w: 0.16, bars: 2 });
        if (detail === 3) fbox(out, 'slate', F, -0.5, 0.5, 62.75, 63.2, 0, 0.09, SLATE, { bottom: true });
      }
      const E = facade([0, 0], [Math.cos((k + 0.5) * 45 * DEG), -Math.sin((k + 0.5) * 45 * DEG)]);
      if (detail > 1) {
        fbox(out, 'slate', E, -0.2, 0.2, 59.1, 63.3, 2.4, 2.92, SLATE);
        const [x, , z] = E.P(0, 0, 3.45);
        turned(out, 'metal', [x, z], [[64.55, 0.05], [64.75, 0.3], [65.05, 0.3], [65.25, 0.04]], detail === 3 ? 7 : 3, GOLD);
      }
    }
  finial(out, c, 72, 76.8, 0.8, detail);
}

// ------------------------------------------------------------------------------------ the apse and the crypt

/** The chapels' outer line as mapped, from the west transept round to the east one. */
const RING = [
  [27, -13.6], [26.4, -18.3], [26.6, -26.3], [23.8, -29.2], [20.4, -29.1], [18.3, -27.1], [17.6, -27.5], [16.4, -29.9], [14, -31.5], [12.4, -33.6],
  [11.7, -36.5], [9.3, -38.6], [6.1, -38.3], [3.5, -39], [1.5, -41.1], [-1.9, -41], [-4.2, -39], [-6.7, -38.1], [-9.7, -38.5], [-12.5, -36.4],
  [-13.1, -33.4], [-14.5, -31.4], [-17.1, -30.1], [-17.8, -27.2], [-18.7, -26.9], [-20.7, -28.8], [-24.3, -28.7], [-26.8, -26.2], [-27.6, -17.7], [-27.4, -13.6],
];
/** Walls with a chapel window, by the index of their first corner. */
const LIT = [1, 3, 7, 10, 14, 18, 21, 25, 27];
const SLITS = [8, 12, 16, 20];
/** Corners that carry a buttress, and the pairs' slimmer neighbours. */
const FINS = [2, 3, 4, 6, 8, 10, 11, 12, 14, 15, 17, 18, 19, 21, 22, 25, 26, 27];

function apse(out, detail) {
  const top = LOW;
  const lip = detail === 1 ? 17.5 : top; // from afar the balustrade is part of the wall
  extrude(out, 'stone', RING, FOOT, lip, GOLDSTONE, { topSlot: 'slate', topColor: SLATE_DARK });
  const n = RING.length;
  for (let i = 0; i + 1 < n; i++) {
    const F = wallFace(RING[i], RING[i + 1]);
    const L = F.length;
    course(out, 'stone', F, 0, L, 15.3, top, 0.4, GOLDPALE, detail);
    if (detail < 1) continue;
    if (detail === 1) {
      if (LIT.includes(i)) flat(out, 'glass', F, L / 2 - 0.9, L / 2 + 0.9, 5.8, 11.4, 0.1, GLASS);
      continue;
    }
    if (L > 1.6) balustrade(out, F, 0.35, L - 0.35, top, 17.5, -0.15, detail, { color: GOLDPALE });
    if (detail === 2) flat(out, 'stone', F, 0, L, 4.7, 5.05, 0.1, GOLDPALE);
    else {
      course(out, 'stone', F, 0, L, 4.7, 5.05, 0.28, GOLDPALE, detail);
      course(out, 'stone', F, 0, L, 13.4, 13.7, 0.16, GOLDPALE, detail);
      fbox(out, 'stone', F, 0, L, FOOT, -1.4, 0, 0.35, WHITE);
    }
    if (LIT.includes(i)) arched(out, F, L / 2, Math.min(0.95, L * 0.3), 5.9, 10.6, detail, { bars: 5 });
    else if (SLITS.includes(i)) flat(out, 'glass', F, L / 2 - 0.28, L / 2 + 0.28, 6.4, 12.4, 0.1, GLASS);
  }
  if (detail > 0)
    for (const i of FINS) {
      const [x, z] = RING[i];
      const a = wallFace(RING[i - 1], RING[i]).normal,
        b = wallFace(RING[i], RING[i + 1]).normal;
      const m = Math.hypot(a[0] + b[0], a[1] + b[1]);
      const [nx, nz] = [(a[0] + b[0]) / m, (a[1] + b[1]) / m];
      const F = facade([x, z], [nz, -nx]);
      if (detail > 1) fbox(out, 'stone', F, -0.5, 0.5, FOOT, 4.8, -0.6, 1.5, GOLDSTONE);
      fbox(out, 'stone', F, -0.45, 0.45, detail > 1 ? 4.8 : FOOT, 16.6, -0.6, 1.05, GOLDSTONE);
      if (detail === 2) quad4(out, 'stone', F.P(-0.5, 4.8, 1.5), F.P(0.5, 4.8, 1.5), F.P(0.5, 5.4, 1.06), F.P(-0.5, 5.4, 1.06), GOLDPALE);
      if (detail > 2) {
        quad4(out, 'stone', F.P(-0.5, 4.8, 1.5), F.P(0.5, 4.8, 1.5), F.P(0.5, 5.4, 1.06), F.P(-0.5, 5.4, 1.06), GOLDPALE);
        fbox(out, 'stone', F, -0.58, 0.58, FOOT, -1.6, -0.6, 2, WHITE);
        quad4(out, 'stone', F.P(-0.58, -1.6, 2), F.P(0.58, -1.6, 2), F.P(0.5, -0.6, 1.52), F.P(-0.5, -0.6, 1.52), WHITE);
        fbox(out, 'stone', F, -0.6, 0.6, 16.1, 16.7, -0.7, 1.2, GOLDPALE, { bottom: true });
      }
      const [px, , pz] = F.P(0, 0, 0.35);
      obelisk(out, [px, pz], 0.42, 16.7, 20.2, detail, WHITE);
    }
  choir(out, detail);
}

const CHOIR = [[7, -13], [6.9, -22.4], [5.6, -26.4], [2.2, -29], [-2.4, -29], [-5.8, -26.4], [-7.1, -22.4], [-7.1, -13]];
function choir(out, detail) {
  extrude(out, 'stone', CHOIR, 14, EAVE - 0.02, GOLDSTONE, { topSlot: 'slate', topColor: SLATE });
  // Slate from the chapels' balustrades up to the choir wall.
  const m = pick(detail, 6, 8, 12, 20);
  const hit = (points, a) => {
    // Where the ray from the choir's middle at angle a leaves a line of points.
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    let best = 0;
    for (let i = 0; i + 1 < points.length; i++) {
      const [x0, z0] = [points[i][0], points[i][1] + 18],
        [x1, z1] = [points[i + 1][0], points[i + 1][1] + 18];
      const ex = x1 - x0,
        ez = z1 - z0,
        k = dx * ez - dz * ex;
      if (Math.abs(k) < 1e-9) continue;
      const t = (x0 * ez - z0 * ex) / k,
        u = (x0 * dz - z0 * dx) / k;
      if (u >= -1e-6 && u <= 1 + 1e-6 && t > best) best = t;
    }
    return best;
  };
  const point = (r, a, y) => [r * Math.cos(a), y, -18 + r * Math.sin(a)];
  const from = 9 * DEG,
    to = -189 * DEG;
  for (let i = 0; i < m; i++) {
    const a = from + ((to - from) * i) / m,
      b = from + ((to - from) * (i + 1)) / m;
    const [ra, rb] = [hit(RING, a) - 1.3, hit(RING, b) - 1.3],
      [qa, qb] = [hit(CHOIR, a) - 0.05, hit(CHOIR, b) - 0.05];
    if (![ra, rb, qa, qb].every((r) => r > 1)) continue;
    const y = LOW + (detail === 1 ? 1.35 : 0.05);
    quad4(out, 'slate', point(ra, a, y), point(qa, a, 19.6), point(qb, b, 19.6), point(rb, b, y), SLATE);
  }
  for (let i = 0; i + 1 < CHOIR.length; i++) {
    const F = wallFace(CHOIR[i], CHOIR[i + 1]);
    const L = F.length;
    cornice(out, F, 0, L, 28.6, EAVE, 0.55, detail, GOLDPALE);
    if (detail < 1) continue;
    const long = L > 8;
    for (const u of long ? [2.4, L - 2.6] : [L / 2]) arched(out, F, u, 0.95, 22, 25.2, detail);
    if (long) {
      flyer(out, F, L / 2, 0.42, 27.4, 4.2, 19.4, 17.5, detail, GOLDSTONE);
      if (detail > 1) fbox(out, 'stone', F, L / 2 - 0.5, L / 2 + 0.5, 27, 29.9, 0, 0.8, GOLDPALE, { bottom: true });
      obelisk(out, [F.P(L / 2, 0, 0.4)[0], F.P(L / 2, 0, 0.4)[2]], 0.38, 29.9, 32.6, detail, WHITE);
    }
  }
  if (detail > 0)
    for (let i = 1; i + 1 < CHOIR.length; i++) {
      const [x, z] = CHOIR[i];
      const a = wallFace(CHOIR[i - 1], CHOIR[i]).normal,
        b = wallFace(CHOIR[i], CHOIR[i + 1]).normal;
      const k = Math.hypot(a[0] + b[0], a[1] + b[1]);
      const F = facade([x, z], [(a[1] + b[1]) / k, -(a[0] + b[0]) / k]);
      flyer(out, F, 0, 0.42, 27.4, 4.2, 19.4, 17.5, detail, GOLDSTONE);
      if (detail > 1) fbox(out, 'stone', F, -0.5, 0.5, 27, 29.9, -0.4, 0.8, GOLDPALE, { bottom: true });
      const [px, , pz] = F.P(0, 0, 0.3);
      obelisk(out, [px, pz], 0.38, 29.9, 32.6, detail, WHITE);
    }
  // The choir's roof, hipped round the apse under a slate needle.
  const apex = [0, RIDGE, -22.4];
  const E = CHOIR.map(([x, z], i) => [x * 1.07, EAVE, i === 0 || i === CHOIR.length - 1 ? z : -22.4 + (z + 22.4) * 1.08]);
  for (let i = 1; i + 2 < E.length; i++) tri(out, 'slate', E[i + 1], E[i], apex, SLATE);
  quad4(out, 'slate', E[1], E[0], [0, RIDGE, -13], apex, SLATE);
  quad4(out, 'slate', E.at(-1), E.at(-2), apex, [0, RIDGE, -13], SLATE);
  fan(out, 'slate', E.map(([x, y, z]) => [x, y - 0.03, z]).reverse(), SLATE_DARK);
  if (detail > 0) turned(out, 'slate', [0, -22.4], detail === 1 ? [[32.6, 0.8], [39, 0]] : [[32.6, 0.95], [33.9, 0.8], [34, 0.95], [34.3, 0.95], [34.35, 0.62], [39, 0]], detail === 1 ? 4 : 8, SLATE_DARK);
}

/** The crypt's Romanesque door in its battlemented porch, and the terrace wall over the Cuesta de la Vega. */
function crypt(out, detail) {
  const yard = -4;
  extrude(out, 'stone', [[-34.6, -15.5], [-34.6, -42.1], [34, -42.1], [34, -25.9], [30.6, -25.9], [30.3, -13.7]], FOOT - 2, yard, WHITE, { topSlot: 'stone', topColor: GREY });
  const G = -9.2;
  const w = 6.3;
  mass(out, [-w, -44.9, w, -41.2], FOOT - 2, -0.9, 'stone', WHITE);
  if (detail < 1) return;
  const T = facade([0, -42.1], [-1, 0]);
  if (detail > 1) {
    fbox(out, 'stone', T, -34, -w, yard - 0.35, yard, 0, 0.25, PALE, { bottom: true });
    fbox(out, 'stone', T, w, 34.6, yard - 0.35, yard, 0, 0.25, PALE, { bottom: true });
    fbox(out, 'stone', T, -34, -w, yard, yard + 0.95, -0.4, 0, PALE);
    fbox(out, 'stone', T, w, 34.6, yard, yard + 0.95, -0.4, 0, PALE);
  }
  const F = facade([0, -44.9], [-1, 0]);
  const steps = pick(detail, 1, 1, 3, 6);
  for (const u of [-4.2, 0, 4.2]) {
    const half = u ? 0.85 : 1.15;
    const o = (k) => arch({ u, half: half + k, low: G, spring: -7, round: true }, steps);
    pane(out, 'door', F, o(0), 0.1, u ? VOID : rgb('4a3a30'));
    if (detail < 2) continue;
    reveal(out, 'stone', F, o(0.35), o(0), 0.35, 0.12, GREY);
    reveal(out, 'stone', F, o(0.7), o(0.35), 0.6, 0.37, PALE);
    reveal(out, 'stone', F, o(0.7), o(0.7), 0, 0.6, WHITE);
    if (detail === 3) for (const s of [-1, 1]) for (const k of [0.18, 0.52]) {
      const [x, , z] = F.P(u + s * (half + k), 0, k < 0.3 ? 0.45 : 0.72);
      turned(out, 'stone', [x, z], [[G, 0.17], [G + 0.3, 0.11], [-7.4, 0.11], [-7, 0.2]], 6, PALE);
    }
  }
  if (detail > 1) {
    for (const [c, k] of [[-4.2, 2], [0, 4], [4.2, 2]])
      for (let i = 0; i < k; i++) {
        const u = c + (i - (k - 1) / 2) * 0.86;
        arched(out, F, u, 0.29, -4.7, -3.2, detail, { frame: PALE, w: 0.1, bars: 0 });
      }
    for (const u of [-6, -2.3, 2.3, 6]) rib(out, 'stone', F, u - 0.32, u + 0.32, G - 3, -1.9, 0.4, PALE);
    fbox(out, 'stone', F, -w, w, -5.4, -5.05, 0, 0.45, PALE, { bottom: true });
  }
  // Corbels, cornice and battlements round three sides.
  const sides = [
    [F, -w, w],
    [facade([w, -43], [0, -1]), -1.8, 1.9],
    [facade([-w, -43], [0, 1]), -1.9, 1.8],
  ];
  for (const [S, a, b] of sides) {
    fbox(out, 'stone', S, a - 0.5, b + 0.5, -1.4, -0.5, -0.5, 0.6, PALE, { bottom: true });
    if (detail === 3) for (let u = a + 0.2; u < b; u += 0.62) fbox(out, 'stone', S, u - 0.13, u + 0.13, -1.95, -1.4, 0, 0.42, WHITE, { bottom: true });
    if (detail < 2) continue;
    const k = Math.max(2, Math.round((b - a + 1) / 1.45));
    fbox(out, 'stone', S, a - 0.5, b + 0.5, -0.5, 0, 0.1, 0.6, WHITE);
    for (let i = 0; i < k; i++) {
      const u = a - 0.15 + ((b - a + 0.3) * (i + 0.5)) / k;
      fbox(out, 'stone', S, u - 0.42, u + 0.42, 0, 0.75, 0.1, 0.6, PALE);
    }
  }
}

// ------------------------------------------------------------------------------------ far off, and all together

function skyline(out) {
  steps(out, 0);
  front(out, 0);
  for (const t of TOWERS) {
    const [x, z, h] = t;
    mass(out, [x - h, z - h, x + h, z + h], -4, EAVE);
    mass(out, [x - 3.25, z - 3.25, x + 3.25, z + 3.25], EAVE, 34.7);
    belfry(out, [x, z], 0);
  }
  mass(out, [AXIS - 3.6, 58.4, AXIS + 3.6, 60], EAVE, 38.4, 'stone', WHITE);
  mass(out, [19.95, 45.9, 67, 57], FOOT, PARAPET - 0.4);
  mass(out, [-66.7, 13.5, -19.2, 57], -3, PARAPET - 0.4, 'granite', GRANITE, ['slate', FLAT]);
  body(out, 0);
  drum(out, 0);
  dome(out, 0);
  apseFar(out);
  crypt(out, 0);
}
function apseFar(out) {
  const far = [[27, -13.6], [26.6, -26.3], [20.4, -29.1], [14, -31.5], [9.3, -38.6], [1.5, -41.1], [-1.9, -41], [-9.7, -38.5], [-14.5, -31.4], [-24.3, -28.7], [-27.4, -13.6]];
  extrude(out, 'stone', far, FOOT, 17.2, GOLDSTONE, { topSlot: 'slate', topColor: SLATE_DARK });
  choir(out, 0);
}

function build(out, detail) {
  steps(out, detail);
  front(out, detail);
  for (const t of TOWERS) tower(out, t, detail);
  wings(out, detail);
  body(out, detail);
  drum(out, detail);
  dome(out, detail);
  apse(out, detail);
  crypt(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['granite', 'stone', 'tile', 'slate', 'metal', 'door', 'glass'],
  });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
