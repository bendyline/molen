/**
 * Fortress of Louisbourg, Cape Breton Island: the reconstructed quarter of the French town of the 1740s
 * (Parks Canada, 1961-1980s).
 *
 * The town lies on a slope between the harbour quay in the north and the King's Bastion on its hill. The model
 * draws the whole rebuilt quarter: the long barracks with its belfry, the walls of the King's Bastion and the
 * Dauphin Demi-Bastion with its gate, the curtain wall between them, the quay with the yellow Porte Frédéric,
 * some fifty houses and storehouses on their streets, and the ground they stand on.
 *
 * Frame: +X runs east along the quay (13.6 degrees north of east), +Z inland; Y = 0 is sea level. The ground is
 * the survey's (`SURVEY`, a node every ten metres), so everything stands at its true height. House plans come
 * from OpenStreetMap, eaves, ridges and walls from Canada's one-metre surface model (HRDEM), the rest from
 * photographs.
 */
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94 },
  boards: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.92 },
  turf: { slot: 'trim', graph: 'stucco', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const RUBBLE = rgb('a39680'),
  ASHLAR = rgb('b3aa98'),
  PALE = rgb('dcd8cc'),
  SHADE = rgb('8a8171'),
  BRICK = rgb('96604c');
const SHINGLE = rgb('9b9991'),
  SLATE = rgb('74757a'),
  LEAD = rgb('7f868a'),
  THATCH = rgb('a19a86');
const GREY = rgb('8f8c84'),
  DARKWOOD = rgb('55504a'),
  QUAY = rgb('a2a194'),
  RED = rgb('a63a32'),
  OCHRE = rgb('c79a3a'),
  YELLOW = rgb('d3ab3c'),
  SLATEBLUE = rgb('6b6974'),
  WHITE = rgb('e2dfd6');
const GLASS = rgb('3a4247'),
  SASH = rgb('dfdcd2'),
  DARK = rgb('2d2b29'),
  GILT = rgb('c5a24a'),
  IRON = rgb('3a3b3c');
const TURF = rgb('6f8a56'),
  BANK = rgb('7a8f5c'),
  GRAVEL = rgb('b0a595'),
  BED = rgb('75654f'),
  LEAF = rgb('56703f');
const OVER = ['turf', 'roof', 'stone', 'boards', 'trim', 'glass'];
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** A crocket or a finial's bud: a little octahedron. */
function knob(out, [x, y, z], r, color = PALE, slot = 'trim') {
  lathe(out, slot, [x, z], [[y - r, 0, 0], [y, r, r], [y + r * 1.2, 0, 0]], 4, color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A column with its base and capital: 'ionic', 'corinthian' or 'doric'. */
function column(out, [x, z], r, y0, y1, detail, { order = 'ionic', color = PALE, slot = 'trim', along = [1, 0], cap = color } = {}) {
  const sides = [6, 8, 12, 20][detail];
  const c = order === 'corinthian' ? r * 2.3 : r * 1.1;
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y0, r, r], [y1, r * 0.88, r * 0.88]], sides, color);
    if (detail) abox(out, slot, [x - r * 1.25, y1 - c, z - r * 1.25], [x + r * 1.25, y1, z + r * 1.25], cap);
    return;
  }
  abox(out, slot, [x - r * 1.36, y0, z - r * 1.36], [x + r * 1.36, y0 + r * 0.4, z + r * 1.36], color, { bottom: false });
  lathe(out, slot, [x, z], [[y0 + r * 0.4, r * 1.3, r * 1.3], [y0 + r * 0.7, r * 1.3, r * 1.3], [y0 + r * 0.8, r * 1.04, r * 1.04], [y0 + (y1 - y0) * 0.35, r, r], [y1 - c, r * 0.86, r * 0.86]], sides, color, { capTop: false });
  if (order === 'corinthian') {
    lathe(out, slot, [x, z], [[y1 - c, r * 0.95, r * 0.95], [y1 - c * 0.62, r * 1.12, r * 1.12], [y1 - c * 0.6, r * 0.98, r * 0.98], [y1 - c * 0.3, r * 1.28, r * 1.28], [y1 - c * 0.14, r * 1.46, r * 1.46]], detail === 3 ? 12 : 8, cap, { capBottom: true });
    abox(out, slot, [x - r * 1.36, y1 - c * 0.14, z - r * 1.36], [x + r * 1.36, y1, z + r * 1.36], cap);
    if (detail === 3)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) abox(out, slot, [x + sx * r * 1.08 - r * 0.2, y1 - c * 0.42, z + sz * r * 1.08 - r * 0.2], [x + sx * r * 1.08 + r * 0.2, y1 - c * 0.13, z + sz * r * 1.08 + r * 0.2], cap);
    return;
  }
  lathe(out, slot, [x, z], [[y1 - c, r * 0.86, r * 0.86], [y1 - c * 0.7, r * 1.2, r * 1.2], [y1 - c * 0.4, r * 1.2, r * 1.2]], sides, cap);
  abox(out, slot, [x - r * 1.22, y1 - c * 0.42, z - r * 1.22], [x + r * 1.22, y1, z + r * 1.22], cap);
  if (order !== 'ionic') return;
  // Volutes at the four corners, their scrolls seen from the front and the back.
  const [ax, az] = along;
  for (const s of [-1, 1]) {
    const cx = x + ax * s * r * 1.22,
      cz = z + az * s * r * 1.22;
    const f = facade([cx - az * r * 1.12, cz + ax * r * 1.12], [ax, az]);
    const n = detail === 3 ? 10 : 6,
      rr = r * 0.44,
      y = y1 - c * 0.62;
    const rim = (d) => Array.from({ length: n }, (_, i) => f.P(rr * Math.cos((i / n) * 6.28318), y + rr * Math.sin((i / n) * 6.28318), d));
    const a = rim(0),
      b = rim(-2.24 * r);
    fan(out, slot, a, cap);
    fan(out, slot, b.slice().reverse(), cap);
    for (let i = 0; i < n; i++) quad4(out, slot, b[i], b[(i + 1) % n], a[(i + 1) % n], a[i], cap);
  }
}

/** A clock face: dark dial, ring of hours and two hands. */
function dial(out, F, u, y, r, d, detail, { face = SHADE, gilt = GILT, slot = 'gilt', hour = 1.7 } = {}) {
  const n = [8, 10, 16, 28][detail];
  fan(out, 'glass', Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 6.28318), y + r * Math.sin((i / n) * 6.28318), d)), face);
  if (detail < 2) return;
  ring(out, F, u, y, r, d + 0.05, n, r * 0.1, gilt, slot);
  for (let i = 0; i < 12; i++) {
    const q = (i / 12) * 6.28318;
    strip(out, slot, F, [u + r * 0.66 * Math.sin(q), y + r * 0.66 * Math.cos(q)], [u + r * 0.88 * Math.sin(q), y + r * 0.88 * Math.cos(q)], d + 0.05, r * 0.08, gilt);
  }
  for (const [q, l] of [[hour, 0.5], [0.4, 0.8]]) strip(out, slot, F, [u, y], [u + r * l * Math.sin(q), y + r * l * Math.cos(q)], d + 0.08, r * 0.08, gilt);
}

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A turned vase h high, r at its widest. */
function vase(out, slot, at, y, h, r, color, detail) {
  const n = [5, 6, 10, 16][detail];
  lathe(out, slot, at, [[y, r * 0.55, r * 0.55], [y + h * 0.08, r * 0.55, r * 0.55], [y + h * 0.16, r * 0.24, r * 0.24], [y + h * 0.3, r * 0.5, r * 0.5], [y + h * 0.5, r * 0.8, r * 0.8], [y + h * 0.88, r * 0.78, r * 0.78], [y + h, r, r]], n, color);
}

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

/** The outline of an opening from its left foot over the head to its right foot, as [u, y]; `rise` is the height of a segmental head, half a width makes it round. */
function hole(u, half, low, top, rise, n) {
  if (rise < 0.02 || n < 2) return [[u - half, low], [u - half, top], [u + half, top], [u + half, low]];
  const r = (half * half + rise * rise) / (2 * rise),
    a = Math.asin(Math.min(1, half / r));
  const over = Array.from({ length: n + 1 }, (_, i) => {
    const t = -a + (2 * a * i) / n;
    return [u + r * Math.sin(t), top - r + r * Math.cos(t)];
  });
  return [[u - half, low], ...over, [u + half, low]];
}

/**
 * A window or door in a wall: a dark pane from afar; nearby a frame round it, a sill and glazing bars.
 * `row` gives what the windows of one storey share.
 */
function win(out, F, u, { low, top, half, rise = 0, frame = 0.24, proud = 0.16, sill = true, bars = [1, 2], glass = GLASS, trim = PALE, sash = SASH, cap = 0, key = false }, detail, d = 0) {
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, top - rise * 0.35, d + 0.1, glass);
  const n = rise ? (detail === 3 ? (rise > half * 0.8 ? 8 : 4) : rise > half * 0.8 ? 4 : 0) : 0;
  const o = hole(u, half, low, top, rise, n);
  pane(out, 'glass', F, o, d + 0.04, glass);
  if (frame) {
    const w = hole(u, half + frame, low, top + frame, rise, n);
    band(out, 'trim', F, o, w, d + proud, trim);
    if (detail === 3) {
      reveal(out, 'trim', F, o, o, d + proud, d + 0.04, trim);
      reveal(out, 'trim', F, w, w, d, d + proud, trim);
    }
  }
  if (sill && detail === 3) course(out, F, u - half - frame - 0.08, u + half + frame + 0.08, low - 0.22, low, d + proud + 0.1, trim);
  else if (sill) flat(out, 'trim', F, u - half - frame - 0.08, u + half + frame + 0.08, low - 0.22, low, d + proud, trim);
  const t = detail === 3 ? 0.08 : 0.12,
    crown = top - rise;
  for (let i = 1; i <= bars[0]; i++) {
    const m = u - half + (2 * half * i) / (bars[0] + 1);
    flat(out, 'trim', F, m - t / 2, m + t / 2, low, crown + rise * (1 - ((m - u) / half) ** 2) * 0.96, d + 0.09, sash);
  }
  const rows = detail === 3 ? bars[1] : 0;
  for (let i = 1; i <= rows; i++) {
    const y = low + ((crown - low) * i) / (rows + (rise > 0.3 ? 0 : 1));
    flat(out, 'trim', F, u - half, u + half, y - t / 2, y + t / 2, d + 0.11, sash);
  }
  if (key && detail === 3) fbox(out, 'trim', F, u - 0.17, u + 0.17, top - 0.04, top + frame + 0.24, d, d + proud + 0.12, trim, { bottom: true });
  if (!cap) return;
  const w = half + frame + 0.2,
    y = top + frame + (key ? 0.24 : 0.1);
  if (detail === 3) course(out, F, u - w, u + w, y, y + cap, d + proud + 0.2, trim);
  else flat(out, 'trim', F, u - w, u + w, y, y + cap, d + proud + 0.04, trim);
}

const grow = ([x0, z0, x1, z1], g, h = g) => [x0 - g, z0 - h, x1 + g, z1 + h];

/** A steep roof of several slopes on a rectangle: `profile` lists [height, how far in]; the top is closed flat. */
function steep(out, slot, rect, profile, color, { topColor = color, topSlot = slot, top = true } = {}) {
  profile.slice(1).forEach(([y, g], i) => {
    const [Y, G] = profile[i];
    const at = (k) => (Array.isArray(k) ? grow(rect, -k[0], -k[1]) : grow(rect, -k));
    hip(out, slot, at(G), Y, at(g), y, color, { top: top && i === profile.length - 2, topColor });
  });
}

/** The height of the ground in decimetres above the sea, two base-36 digits each: rows run from z = -220 to 200, columns from x = -210 to 240, ten metres apart. */
const SURVEY = [
  '0l0l0l0l0l0l0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0000000000000000',
  '0l0k0k0l0l0l0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0000000000060c06',
  '0l0l0l0k0k0l0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h00000000000d0806',
  '0l0l0l0l0k0k0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h000000000d0d0605',
  '0l0l0l0l0l0k0k0i0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0000000e0b070402',
  '0l0l0l0l0l0l0i0i0f0g0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h00000c0b09050101',
  '0l0l0l0l0l0l0j0h0g0e0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h00030a0a08030101',
  '0l0l0l0l0l0l0j0f0e0f0h0h0h0e0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h000d0b0a09040101',
  '0l0l0l0l0l0l1b0h0h0h0e0e0h0f0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0d0d0d0b0a0b0603',
  '0l0l0l0l0l0l170m0i0h0h0f0f0f0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0h0e0e0e0e0b0b0a0a',
  '0h0h0h0h0h0h110w0l0j0e0f0f0f0g0g0f0f0g0g0f0f0g0g0h0g0g0g0g0g0g0h0h0h0h0g0g0g0g0f0f0g0e0d0i0e',
  '11111111111111110o0k0e0g0i0f0f0e0e0d0e0d0d0d0c0d0d0e0e0f0f0g0g0g0h0g0g0f0e0e0f0f0h0g0f0f0f0h',
  '11111111111111110q0i0f0h0h0g0f0e0e0e0d0e0e0e0e0e0f0f0g0h0i0i0i0j0j0j0j0i0i0i0h0h0h0i0g0g0g0h',
  '11111111111111110z0n0m0f0h0i0j0l0k0l0e0e0f0f0f0h0i0g0l0o12120w0l0x14150r0n0k0j0k0i0i0i0f0f0d',
  '1212121212121212110o0p0j0j0j0l0n0n0n0e0e0g0h0h0h0f0f0m0q12140z0o0v1517120s0o0m0m0l0f0f0f0f0d',
  '1212121212121212120x0m0p0n0l0n0o0o0m0j0j0j0h0k0k0g0h0o0t1111100r0y1c1h180z0o0o0n0l0f0e0d0d0c',
  '1d1d1d1d1d1d1d1d1d1d14100r0m0o0p0p0p0s0v0v0x0m0m0k0k0m0u1010110t111e1g1b0z0i0k0l0j0f0c0b0c0c',
  '1r1r1r1r1r1r1r1r1r1q18110w0n0q0q0q0t0v0y0y0v0q0q0l0s0u0z1111120w12161f120r0p0i0k0i0g0b0b0d0d',
  '1v1v1v1v1v1v1v1v1v1v1o130z0p0t0s0t0w0z1215130v0v0z10131011100y0y1314190w0s0p0n0m0l0i0f0f0d0f',
  '2a2a2a2a2a2a2a2a2a2a281h140t0v0v0x0y0z131415121115141112121211111413100u0s0q0o0n0o0l0j0i0g0i',
  '2g2g2g2g2g2g2g2g2g2g2g1y170y14161110121315171816191819141313141313100z0w0u0s0r0p0n0n0l0m0i0n',
  '2j2j2j2j2j2j2j2j2j2j2j2b1f161919151416181b1d1h1e1k1j1j1h1f1d1a16111214120z0u0t0r0o0o0o0j0k0q',
  '2n2n2n2n2n2n2n2n2n2n2n2f1h1c1e1i1a1a1b1g1h1j1k1j1l1m1l1k1j1c1a1914151613110w0u0v0r0o0o0n0n0s',
  '2o2o2o2o2o2o2o2o2o2o2o2o1u1t22251w1r1v1p1o1o1p1o1r1r1q1o1k1g1f1c181718151412100x0v0v0t0t0t0t',
  '2t2t2t2t2t2t2t2t2t2t2t2t2k2i2q2l291x1x1x1u1r1r1s1u1w1u1q1m1i1j1e1d1a1918171613130y0y0w110y0x',
  '3e3e3e3e3e3e3e3e3e3e3e3e3a302u2v2j282323221y1w1w201w1u1q1m1i1l1h1g1i1e191b191814101014161413',
  '3z3z3z3z3z3z3z3z3z3z3z3z3z2n2d2t2t2j2f2d2c2524201y1v1t1s1n1l1i1i1h1f1e1c1b1a1917161514121110',
  '2h2l2n2q2y2j1o1p1q1t1w202c262b2j2y2t2r2p2a2j2g281y1v1t1r1p1n1k1j1l1j1i1f1f1c1b1716161b1a1613',
  '2r3033332p2n1r1t1w20272i2r2p2g252p312n2i2c2i2p2a1y1w1u1t1s1q1n1q1k1k1k1l1d1d1b1d1h1e191c1817',
  '32362v2w2v2t211w222b2j2p2r2s2m29292n2m2h2e2c2n291y1w1w1v1u1t1q1u1p1n1m1k1i1h1g1j1g1e1b1b1a18',
  '343636393f3h2m20232f2o2r2s2s2s2j282m2n2j2g2j2l281z222221201w1v1x1s1q1o1l1l1l1i1i1g1d1g1h1c19',
  '2s33353a3f3m3027272h2r2s2t2s2t2l2g2f2p2m2j2v2k2822232323221y1z2022241z1q1s1p1k1g1h1e1d1e1h1c',
  '2g2m2u32383m342c2b2g2q2s2t2t2t2l2l2f2e2q312t2i2825232322222123252528261y1u1s1o1l1l1i1i1g1e1d',
  '1z282i2q333i3b2d2e2h2t2w2v2u2u2l2l2l2c2r362w2m2c27272b2c2c2b2b2b2h2b28231w1w1w1s1o1o1o1n1h1g',
  '1p1w252h303e3i2r2f2i2p2x2w2w2w2l2l2l2i2d2s342s2i2b282c2d2d2c2d2c2j2b292a2924271y1u1r1s1s1n1i',
  '1n1p1x2f2x3b3q342f2j2q302z2y2x2l2l2l2l2h2d2y312p2g2b2c2c2c2c2d2c2h2b292a2a272a251w1p1q1o1m1h',
  '1n1q1s2f2r383n342d2k2v2x3332302l2l2l2l2l2d2v382u2j2e2d2d2d2b2c2f2h2b29282326271x1q1i1g1g1h1f',
  '1q1s272j2r353j36292f2l2v2w33322l2l2l2l2l2l3j372y2o2h2c2d2c2b2b2c2i2d29222021211r1n1h1g1g1j1f',
  '252b2e2g2u363i3j322d2b2g2i2p2w2l2l2l2l2j2l3z3o312i2c2c2c2c2c2a2b2f2d25201y1z1u1q1n1i1i1h1i1g',
  '282b2e2j2v353c3k3n392y282d2f2n2l2l2l2c292a483w3p2x2e292a2a2728262625241w1v1v1r1q1p1m1k1k1i1g',
  '282b2d2i2r30343b3h3m3j302f2a2c2f2i2j2c2625243w3v3n2m2i27242826252524231y1y1y1t1s1r1q1p1o1k1j',
  '292c2c2f2l2p2u2z3a3e3i3n372y27282a2c2c272421223a3t3g2s2d2a2625252424241z1z211y1y1w1v1u1q1o1k',
  '292b2b2f2f2i2o2s30353b3i3i3i2y2e24242424221z1y1y2j3s3b2t2h2d272522212222222220201y1y1w1w1q1o',
];
const DIGITS = SURVEY.map((row) => row.match(/../g).map((d) => Number.parseInt(d, 36) / 10));

/** The ground's height at a point. */
function ground(x, z) {
  const u = Math.max(0, Math.min(44.999, (x + 210) / 10)),
    v = Math.max(0, Math.min(41.999, (z + 220) / 10)),
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j;
  return (DIGITS[j][i] * (1 - a) + DIGITS[j][i + 1] * a) * (1 - b) + (DIGITS[j + 1][i] * (1 - a) + DIGITS[j + 1][i + 1] * a) * b;
}

/** Whatever is drawn into the result lands turned and moved: its origin at (ox, oz), its X axis along (cx, cz). */
function placed(out, [ox, oz], [cx, cz]) {
  const P = ([x, y, z]) => [ox + cx * x - cz * z, y, oz + cz * x + cx * z],
    N = ([x, y, z]) => [cx * x - cz * z, y, cz * x + cx * z];
  return {
    at: (x, z) => [ox + cx * x - cz * z, oz + cz * x + cx * z],
    addTriangle: (s, r, p, n, uv, c) => out.addTriangle(s, r, p.map(P), N(n), uv, c),
    addQuad: (s, r, p, n, uv, c) => out.addQuad(s, r, p.map(P), N(n), uv, c),
    addConvexPolygon: (s, r, p, n, uv, c) => out.addConvexPolygon(s, r, p.map(P), N(n), uv, c),
  };
}

/** A flat convex face of points [x, y, z] in either order, turned to the side `hint` points to. */
function face(out, slot, points, hint, color) {
  const n = [0, 0, 0];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    n[0] += (p[1] - q[1]) * (p[2] + q[2]);
    n[1] += (p[2] - q[2]) * (p[0] + q[0]);
    n[2] += (p[0] - q[0]) * (p[1] + q[1]);
  });
  const right = n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] >= 0;
  fan(out, slot, right ? points : points.slice().reverse(), color);
}

/** The part of a polygon [x, z] on the side of a line where a x + b z <= c. */
function cut(points, a, b, c) {
  const side = ([x, z]) => a * x + b * z - c;
  return points.flatMap((p, i) => {
    const q = points[(i + 1) % points.length],
      s = side(p),
      t = side(q);
    const crossing = s * t < 0 ? [[p[0] + ((q[0] - p[0]) * s) / (s - t), p[1] + ((q[1] - p[1]) * s) / (s - t)]] : [];
    return s <= 0 ? [p, ...crossing] : crossing;
  });
}

/** A convex piece of ground laid over the survey, in squares of `step`. */
function carpet(out, points, step, color, lift = 0) {
  const xs = points.map((p) => p[0]),
    zs = points.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  for (let i = Math.floor(x0 / step); i * step < x1; i++) {
    const column = cut(cut(points, -1, 0, -i * step), 1, 0, (i + 1) * step);
    for (let j = Math.floor(z0 / step); j * step < z1 && column.length > 2; j++) {
      const cell = cut(cut(column, 0, -1, -j * step), 0, 1, (j + 1) * step);
      if (cell.length < 3) continue;
      const p = cell.map(([x, z]) => [x, ground(x, z) + lift, z]);
      for (let k = 1; k + 1 < p.length; k++) {
        const area = (p[k][0] - p[0][0]) * (p[k + 1][2] - p[0][2]) - (p[k][2] - p[0][2]) * (p[k + 1][0] - p[0][0]);
        if (Math.abs(area) > 0.02) face(out, 'turf', [p[0], p[k], p[k + 1]], [0, 1, 0], color);
      }
    }
  }
}

/** Turns the open eastern and southern edges of the ground down, so that no light shows under them. */
function hem(out) {
  const line = [[232, -146], [232, -66], [170, -46], [112, -46], [112, 45], [118, 185], [64, 185]];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 15),
      at = (k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n],
      hint = [b[1] - a[1], 0, a[0] - b[0]];
    for (let k = 0; k < n; k++) {
      const [p, q] = [at(k), at(k + 1)];
      const c = [[p[0], ground(...p), p[1]], [q[0], ground(...q), q[1]]];
      const low = c.map(([x, y, z]) => [x, y - 1.4, z]);
      face(out, 'turf', [c[0], low[0], low[1]], hint, TURF);
      face(out, 'turf', [c[0], low[1], c[1]], hint, TURF);
    }
  }
}

/** Where the curtain wall stands at depth z. */
const wallX = (z) => -152 + ((z + 130) * 58) / 173;
const GROUND = [
  // The quay and its western meadow.
  [GRAVEL, [[-95, -123], [112, -123], [112, -95], [-95, -95]]],
  [TURF, [[wallX(-123), -123], [-95, -123], [-95, -95], [wallX(-95), -95]]],
  [GRAVEL, [[-72.5, -150], [-72.5, -123], [-95, -123], [-206, -211], [-203, -220], [-186, -212]]],
  [TURF, [[-95, -123], [wallX(-123), -123], [-206, -211]]],
  // Two blocks of yards between the streets.
  [TURF, [[wallX(-95), -95], [9, -95], [9, -28], [wallX(-28), -28]]],
  [GRAVEL, [[9, -95], [20, -95], [20, -28], [9, -28]]],
  [TURF, [[20, -95], [92, -95], [92, -28], [20, -28]]],
  [GRAVEL, [[92, -95], [104, -95], [104, -28], [92, -28]]],
  [TURF, [[104, -95], [112, -95], [112, -28], [104, -28]]],
  [TURF, [[wallX(-28), -28], [-80, -28], [-80, -21], [wallX(-21), -21]]],
  [GRAVEL, [[-80, -28], [104, -28], [104, -21], [-80, -21]]],
  [TURF, [[104, -28], [112, -28], [112, -21], [104, -21]]],
  [TURF, [[wallX(-21), -21], [9, -21], [9, 45], [wallX(43), 45]]],
  [GRAVEL, [[9, -21], [20, -21], [20, 45], [9, 45]]],
  [TURF, [[20, -21], [92, -21], [92, 45], [20, 45]]],
  [GRAVEL, [[92, -21], [104, -21], [104, 45], [92, 45]]],
  [TURF, [[104, -21], [112, -21], [112, 45], [104, 45]]],
  // The parade under the barracks.
  [TURF, [[wallX(43), 45], [112, 45], [118, 185], [64, 185], [4.8, 135.5]]],
  [TURF, [[4.8, 135.5], [-15.6, 160.2], [-24, 148], [-8, 136]]],
  // The eastern quay.
  [GRAVEL, [[112, -123], [232, -123], [232, -97], [112, -97]]],
  [GRAVEL, [[167.5, -146], [232, -146], [232, -123], [167.5, -123]]],
  [TURF, [[112, -97], [232, -97], [232, -66], [170, -46], [112, -46]]],
];

/** Each edge of a line of points moved inward by its own distance; corners are where the moved edges meet. */
function inset(points, dists, closed) {
  const n = points.length,
    m = closed ? n : n - 1;
  const lines = Array.from({ length: m }, (_, i) => {
    const p = points[i],
      q = points[(i + 1) % n],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      d = Array.isArray(dists) ? dists[i] : dists;
    const a = (q[1] - p[1]) / l,
      b = -(q[0] - p[0]) / l;
    return { a, b, c: a * p[0] + b * p[1] + d };
  });
  return points.map((p, i) => {
    const s = lines[closed ? (i + m - 1) % m : Math.max(0, i - 1)],
      t = lines[Math.min(i, m - 1)];
    const det = s.a * t.b - s.b * t.a;
    if (Math.abs(det) < 0.05) return [p[0] + t.a * (t.c - t.a * p[0] - t.b * p[1]), p[1] + t.b * (t.c - t.a * p[0] - t.b * p[1])];
    return [(s.c * t.b - s.b * t.c) / det, (s.a * t.c - s.c * t.a) / det];
  });
}

/**
 * A rampart along a line of points (its inside on the side the line's right hand points to in plan): `levels`
 * runs from the foot of the outer face over the top to the ground behind, each with a distance inward `d`, a height
 * `y` (one, or one for each point) and the colour of the strip that leads to it.
 */
function rampart(out, points, steps, detail, closed = false) {
  const levels = steps.filter((s) => detail > (s.fine ? 1 : s.near ? 0 : -1));
  const n = points.length,
    m = closed ? n : n - 1;
  const rings = levels.map(({ d, y }) => inset(points, d, closed).map(([x, z], i) => [x, Array.isArray(y) ? y[i] : y, z]));
  rings.slice(1).forEach((b, k) => {
    const a = rings[k],
      { slot = 'stone', color = RUBBLE } = levels[k + 1];
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % n,
        [p, q] = [points[i], points[j]];
      const inward = [q[1] - p[1], -(q[0] - p[0])],
        l = Math.hypot(...inward),
        rise = b[i][1] + b[j][1] - a[i][1] - a[j][1];
      // Rising faces look outward, falling ones inward, and all of them up.
      const s = rise > 0 ? -1 : 1;
      const hint = [(s * inward[0]) / l, 0.2, (s * inward[1]) / l];
      face(out, slot, [a[i], a[j], b[j]], hint, color);
      face(out, slot, [a[i], b[j], b[i]], hint, color);
    }
  });
  return rings;
}

/** Fills the end of an open rampart with its own profile. */
function rampartEnd(out, rings, i, hint, base) {
  const p = rings.map((r) => r[i]);
  for (let k = 1; k + 1 < p.length; k++) {
    const foot = [p[0][0], base, p[0][2]];
    face(out, 'stone', [foot, p[k], p[k + 1]], hint, RUBBLE);
  }
}

const KING = [[-93, 41.5], [-125.8, 64.8], [-117.5, 143.4], [-47, 180.3], [-15.6, 160.2]];
const SOUTH = [[-15.6, 160.2], [44, 209.4]];
const CURTAIN = [[-152, -130], [-129.2, -62], [-123.4, -44.7], [-116.7, -24.7], [-105.7, 8], [-94, 43]];
const CURTAIN_TOP = [5.9, 6.3, 9.2, 10.9, 11.4, 15];
const DAUPHIN = [[-240.4, -200.6], [-196, -125.2], [-152, -129.6], [-149, -141], [-151, -158], [-157.4, -175], [-167.6, -186.6], [-190, -202.6], [-212.4, -213.6], [-220, -216], [-223.4, -207.4]];

/** The King's Bastion: thick banks behind masonry, embrasures on both flanks, a terreplein and the casemates under it. */
function kingsBastion(out, detail) {
  const line = KING;
  const foot = [4.6, 3.4, 6.2, 5.8, 5.4];
  const top = 16.6;
  const rings = rampart(out, line, [
    { d: -0.9, y: foot },
    { d: 0, y: top - 1.6 },
    { d: [6.4, 0.1, 0.1, 6.4], y: top - 1.5, color: ASHLAR },
    { d: [6.4, 0.5, 0.5, 6.4], y: [top - 1.5, top - 1.4, top + 0.2, top - 1.4, top - 1.5], slot: 'turf', color: BANK, fine: true },
    { d: [6.4, 6.4, 6.4, 6.4], y: [top - 1.6, top + 0.3, top + 0.4, top + 0.3, top - 1.6], slot: 'turf', color: BANK },
    { d: [6.8, 7.6, 7.6, 6.8], y: 14.6, slot: 'turf', color: BANK, near: true },
    { d: [13, 15.6, 15.6, 11.6], y: [14, 14.2, 14.2, 14.2, 14], slot: 'turf', color: TURF },
    { d: [13.1, 15.7, 15.7, 11.7], y: 9, color: RUBBLE },
  ], detail);
  rampartEnd(out, rings, 0, [0.82, 0, -0.57], 4.6);
  rampartEnd(out, rings, 4, [0.84, 0, -0.54], 5.4);
  // The court inside.
  const inner = rings.at(-1).map(([x, , z]) => [x, 9.3, z]);
    const mid = [-70, 9.3, 108];
  for (let i = 0; i < 4; i++) face(out, 'turf', [mid, inner[i], inner[i + 1]], [0, 1, 0], TURF);
  face(out, 'turf', [mid, inner[0], [-84, 9.3, 57]], [0, 1, 0], TURF);
  face(out, 'turf', [mid, [-84, 9.3, 57], [-25, 9.3, 147]], [0, 1, 0], TURF);
  face(out, 'turf', [mid, [-25, 9.3, 147], inner[4]], [0, 1, 0], TURF);
  if (detail < 1) return;
  // Seven merlons on each flank.
  for (const [a, b] of [[KING[0], KING[1]], [KING[3], KING[4]]]) {
    // The frame looks out over the ditch.
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      G = facade([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
    const pitch = (l - 5) / 7;
    for (let i = 0; i < 7; i++) {
      const u = -l / 2 + 2.5 + pitch * (i + 0.5),
        w = pitch / 2;
      merlon(out, G, u, w, top - 1.65, top + 0.4, detail);
      if (detail > 1 && i < 6) cannon(out, G, u + pitch / 2, -5, top - 1.5, detail);
    }
  }
  if (detail > 1) for (const [x, z] of [KING[2], KING[1], KING[3]]) sentry(out, [x + (x < -100 ? 0.4 : -0.2), z - (z > 100 ? 0.4 : -0.4)], top - 1.2, detail);
  if (detail > 1) casemates(out, detail);
}

/** The red doors and loopholes of the casemates under the terreplein. */
function casemates(out, detail) {
  const inner = inset(KING, [13.1, 15.7, 15.7, 11.7], false);
  for (const [i, count] of [[3, 5], [0, 5]]) {
    const [p, q] = [inner[i], inner[i + 1]],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const F = facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(p[0] - q[0]) / l, (p[1] - q[1]) / l]);
    const out1 = F.P(0, 0, 1),
      toward = (out1[0] - (p[0] + q[0]) / 2) * (-70 - p[0]) + (out1[2] - (p[1] + q[1]) / 2) * (108 - p[1]);
    const G = toward > 0 ? F : facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
    for (let k = 0; k < count; k++) {
      const u = ((k + 0.5) / count - 0.5) * (l - 4);
      flat(out, 'boards', G, u - 0.75, u + 0.75, 9.3, 11.6, 0.09, RED);
      if (detail === 3) {
        band(out, 'trim', G, hole(u, 0.75, 9.3, 11.6, 0.3, 4), hole(u, 1.05, 9.3, 11.9, 0.3, 4), 0.12, ASHLAR);
        for (const s of [-1, 1]) flat(out, 'glass', G, u + s * 1.9 - 0.25, u + s * 1.9 + 0.25, 10.6, 11.3, 0.1, DARK);
      }
    }
  }
}

/** A masonry merlon between two embrasures, narrower outside than in. */
function merlon(out, F, u, w, y, Y, detail) {
  const a = w - 0.45,
    b = w - 1.1;
  const p = [[u - a, 0], [u + a, 0], [u + b, -6.2], [u - b, -6.2]].map(([s, d]) => F.P(s, 0, d));
  const at = (k, h) => [p[k][0], h, p[k][2]];
  const c = F.P(u, 0, -3);
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4;
    if (k === 2 && detail < 1) continue;
    face(out, 'stone', [at(k, y), at(j, y), at(j, Y), at(k, Y)], [(p[k][0] + p[j][0]) / 2 - c[0], 0, (p[k][2] + p[j][2]) / 2 - c[2]], RUBBLE);
  }
  face(out, 'trim', [0, 1, 2, 3].map((k) => at(k, Y)), [0, 1, 0], ASHLAR);
}

/** An iron gun on a red garrison carriage, its muzzle along the wall's outward direction. */
function cannon(out, F, u, d, y, detail) {
  fbox(out, 'boards', F, u - 0.42, u + 0.42, y, y + 0.75, d - 0.8, d + 0.7, RED);
  beam(out, 'trim', F.P(u, y + 0.95, d - 1.3), F.P(u, y + 1.1, d + 1.9), detail === 3 ? 0.42 : 0.5, detail === 3 ? 0.42 : 0.5, IRON);
}

/** A stone sentry box corbelled out from a corner. */
function sentry(out, at, y, detail) {
  lathe(out, 'stone', at, [[y - 1.8, 0.1, 0.1], [y - 0.4, 1.1, 1.1], [y + 1.7, 1.1, 1.1], [y + 1.9, 1.3, 1.3], [y + 3.2, 0, 0]], detail === 3 ? 8 : 6, ASHLAR);
}

function dauphin(out, detail) {
  const line = DAUPHIN;
  const thick = [6.6, 2.8, 3.4, 3.4, 3.4, 3.4, 3.4, 3.4, 3, 3, 5];
  const step = thick.map((t) => t + 0.6),
    back = thick.map((t, i) => t + (i === 1 ? 9 : 5.5));
  const top = [7.6, 7.4, 6.9, 6.6, 6.6, 6.7, 6.7, 6.6, 6.8, 7.2, 7.4];
  const rings = rampart(out, line, [
    { d: -0.7, y: -1.6 },
    { d: 0, y: top.map((y) => y - 0.5) },
    { d: 0.02, y: top, color: ASHLAR, fine: true },
    { d: thick, y: top, slot: 'turf', color: BANK },
    { d: step, y: 5, color: RUBBLE, near: true },
    { d: back, y: 4.9, slot: 'turf', color: TURF, near: true },
    { d: back.map((t) => t + 2.4), y: 4, slot: 'turf', color: BANK },
  ], detail, true);
  const floor = rings.at(-1);
  const mid = [-190, 4, -165];
  floor.forEach((p, i) => {
    face(out, 'turf', [mid, p, floor[(i + 1) % floor.length]], [0, 1, 0], TURF);
  });
  if (detail < 1) return dauphinGate(out, detail);
  const powder = placed(out, [-198.2, -165.8], [0.86, -0.51]);
  house(powder, { rect: [-4.4, -5.4, 4.4, 5.4], axis: 'x', y: 4.2, a: 5.6, r: 10.2, b: 5.6, wall: 'rubble', tint: 'grey', blind: true, door: 'e', finial: true }, detail);
  const barracks = placed(out, [-189.6, -151.4], [0.54, 0.84]);
  house(barracks, { rect: [-8.3, -4.7, 8.3, 4.7], axis: 'x', y: 4.1, a: 6.5, r: 9.8, b: 6.5, h: [4, 4], wall: 'rubble', tint: 'red', door: 'a', chim: [[0.72, 0]] }, detail);
  if (detail > 1) {
    // Guns behind the curved harbour battery.
    for (let i = 3; i < 8; i++) {
      const [p, q] = [line[i], line[i + 1]],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const F = facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(p[0] - q[0]) / l, (p[1] - q[1]) / l]),
        o = F.P(0, 0, 1);
      const G = (o[0] - (p[0] + q[0]) / 2) * (190 + (p[0] + q[0]) / 2) + (o[2] - (p[1] + q[1]) / 2) * ((p[1] + q[1]) / 2 + 165) > 0 ? F : facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
      for (const u of l > 20 ? [-l / 4, l / 4] : [0]) cannon(out, G, u, -5.6, 5, detail);
    }
  }
  dauphinGate(out, detail);
}

/** The Dauphin Gate: two ashlar piers with stone vases, the arch with the king's arms between them, and the red drawbridge over the ditch. */
function dauphinGate(out, detail) {
  // Local frame: +Z is the way out over the bridge, X runs along the front.
  const g = placed(out, [-216.4, -221.4], [-0.31, 0.95]);
  const F = facade([0, 1.6], [1, 0]);
  const y = 2.2;
  for (const s of [-1, 1]) {
    abox(g, 'stone', [s * 3.4 - 1.5, -1.6, -1.6], [s * 3.4 + 1.5, y + 6, 1.6], ASHLAR);
    if (detail > 0) {
      abox(g, 'trim', [s * 3.4 - 1.9, y + 6, -2], [s * 3.4 + 1.9, y + 6.7, 2], ASHLAR);
      vase(g, 'trim', [s * 3.4, 0], y + 6.7, 2.6, 0.75, ASHLAR, detail);
    }
    if (detail > 1) flat(g, 'trim', F, s * 3.4 - 0.75, s * 3.4 + 0.75, y + 1.4, y + 5.2, 0.05, rgb('9a9a8c'));
  }
  // The wall between the piers with its round opening, and the shield above.
  const o = detail > 1 ? hole(0, 1.35, y, y + 3.6, 1.35, detail === 3 ? 8 : 4) : [[-1.35, y], [-1.35, y + 3.2], [1.35, y + 3.2], [1.35, y]];
  for (const [G, d] of [[F, -0.6], [facade([0, -1.6], [-1, 0]), -0.6]]) {
    flat(g, 'stone', G, -1.9, -1.35, -1, y + 5, d, ASHLAR);
    flat(g, 'stone', G, 1.35, 1.9, -1, y + 5, d, ASHLAR);
    flat(g, 'stone', G, -1.35, 1.35, -1, y, d, ASHLAR);
    for (let i = 1; i + 2 < o.length; i++) quad4(g, 'stone', G.P(...o[i], d), G.P(...o[i + 1], d), G.P(o[i + 1][0], y + 5, d), G.P(o[i][0], y + 5, d), ASHLAR);
  }
  for (let i = 0; i + 1 < o.length; i++) quad4(g, 'stone', F.P(...o[i], -2.6), F.P(...o[i + 1], -2.6), F.P(...o[i + 1], -0.6), F.P(...o[i], -0.6), SHADE);
  quad4(g, 'stone', F.P(-1.9, y + 5, -0.6), F.P(1.9, y + 5, -0.6), F.P(1.9, y + 5, -2.6), F.P(-1.9, y + 5, -2.6), ASHLAR);
  if (detail > 0) {
    const crest = [[-1.5, y + 5], [-1.2, y + 6.4], [-0.6, y + 7.2], [0.6, y + 7.2], [1.2, y + 6.4], [1.5, y + 5]];
    fan(g, 'trim', crest.slice().reverse().map(([u, v]) => F.P(u, v, -1.1)), ASHLAR);
    fan(g, 'trim', crest.map(([u, v]) => F.P(u, v, -2.1)), ASHLAR);
    for (let i = 0; i + 1 < crest.length; i++) quad4(g, 'trim', F.P(...crest[i], -2.1), F.P(...crest[i + 1], -2.1), F.P(...crest[i + 1], -1.1), F.P(...crest[i], -1.1), ASHLAR);
    if (detail === 3) ball(g, 'trim', [0, y + 6, 0.55], [0.7, 0.85, 0.25], 8, 5, PALE);
  }
  // Loopholed wings beside the gate.
  abox(g, 'stone', [4.9, -1.6, -1.4], [9.6, y + 4.6, 0.7], RUBBLE);
  abox(g, 'stone', [-8, -1.6, -2.4], [-4.9, y + 4.8, 0.7], RUBBLE);
  // The bridge.
  const deck = y - 0.05;
  abox(g, 'boards', [-2, deck - 0.4, 0.9], [2, deck, 30], RED);
  if (detail > 1) for (let k = 0; k < 7; k++) {
    const z = 2.4 + k * 4.4;
    for (const s of [-1, 1]) {
      abox(g, 'boards', [s * 1.9 - 0.14, -1.6, z - 0.14], [s * 1.9 + 0.14, deck + 1.15, z + 0.14], RED);
      if (detail === 3) beam(g, 'boards', [s * 2.9, deck - 0.3, z], [s * 2, deck + 0.95, z], 0.13, 0.13, RED);
    }
  }
  if (detail > 0) for (const s of [-1, 1]) for (const h of detail > 1 ? [0.55, 1.1] : [1.1]) abox(g, 'boards', [s * 1.9 - 0.08, deck + h - 0.08, 1.4], [s * 1.9 + 0.08, deck + h + 0.08, 30], RED);
}

/** The curtain wall between the two bastions and the start of the next one to the south. */
function curtains(out, detail) {
  const line = CURTAIN;
  const wall = rampart(out, line, [
    { d: -0.8, y: [-1.8, -1, 0.6, 1.4, 2.8, 4] },
    { d: 0, y: CURTAIN_TOP.map((y) => y - 0.35) },
    { d: 0.02, y: CURTAIN_TOP, color: ASHLAR, fine: true },
    { d: 1.5, y: CURTAIN_TOP, color: ASHLAR },
    { d: 1.52, y: line.map(([x, z]) => ground(x + 2, z) - 1.2) },
  ], detail);
  rampartEnd(out, wall, 0, [-0.3, 0, -1], -1.8);
  const south = rampart(out, SOUTH, [
    { d: -0.9, y: [5.4, 5] },
    { d: 0, y: [14.9, 13.4] },
    { d: 0.02, y: [15.1, 13.6], color: ASHLAR, fine: true },
    { d: 4.6, y: [15.8, 14.1], slot: 'turf', color: BANK },
    { d: 9, y: [14.4, 12.7], slot: 'turf', color: BANK, fine: true },
    { d: 14, y: [13.8, 12.3], slot: 'turf', color: TURF, near: true },
    { d: 32, y: [9.1, 7.4], slot: 'turf', color: TURF },
    { d: 32.1, y: [5.5, 4.5], color: RUBBLE, fine: true },
  ], detail);
  rampartEnd(out, south, 1, [0.77, 0, 0.64], 5);
  if (detail > 1) for (const z of [-104, -70]) sentry(out, [wallX(z) - 0.2, z], 5.4, detail);
}

const QUAYLINE = [[-184.6, -212.2], [-72.6, -150.3], [-71.6, -123.8], [60, -122.4], [167.6, -126.4], [167.2, -146.4]];

/** The timber quay wall, its rubble toe in the water, and the Porte Frédéric. */
function quay(out, detail) {
  const line = QUAYLINE.slice().reverse();
  const rings = rampart(out, line, [
    { d: -3.4, y: -2.2 },
    { d: -0.05, y: 0.7, color: SHADE, fine: true },
    { d: 0, y: 2.9, slot: 'boards', color: QUAY },
    { d: 1.7, y: 2.9, slot: 'boards', color: QUAY },
    { d: 1.72, y: 0.3, slot: 'boards', color: QUAY, near: true },
  ], detail);
  for (const [i, hint] of [[0, [0, 0, -1]], [5, [-0.87, 0, -0.48]]]) rampartEnd(out, rings, i, hint, -2.2);
  if (detail === 3) {
    // Boulders on the toe of the wall.
    for (let i = 0; i < 5; i++) {
      const [p, q] = [QUAYLINE[i], QUAYLINE[i + 1]],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (let k = 0; k < l / 3; k++) {
        const t = (k + 0.5) / (l / 3),
          w = 0.5 + ((k * 37) % 10) / 4.2,
          size = 0.6 + ((k * 13) % 7) / 10,
          y = 0.6 - w * 0.85,
          nx = (q[1] - p[1]) / l,
          nz = -(q[0] - p[0]) / l;
        lathe(out, 'stone', [p[0] + (q[0] - p[0]) * t + nx * w, p[1] + (q[1] - p[1]) * t + nz * w], [[y - 0.4, size, size], [y + size * 0.5, size * 0.7, size * 0.7], [y + size * 0.8, 0, 0]], 5, k % 3 ? SHADE : RUBBLE);
      }
    }
  }
  frederic(out, detail);
}

/** The Porte Frédéric: a yellow wooden arch under a slate roof with an obelisk on either side. */
function frederic(out, detail) {
  const [x, z, y] = [14.5, -124, 1.5];
  const g = placed(out, [x, z], [1, 0]);
  const h = 6.6,
    n = detail === 3 ? 10 : detail === 2 ? 6 : 2;
  if (detail < 1) {
    steep(g, 'boards', [-3.5, -1.7, 3.5, 1.7], [[-1.5, 0], [y + h, 0], [y + h + 3.4, 1.3]], YELLOW);
    return;
  }
  for (const [G, s] of [[facade([0, 1.7], [1, 0]), 1], [facade([0, -1.7], [-1, 0]), -1]]) {
    const o = arch({ half: 1.55, low: y, spring: y + 3.3, round: true }, n);
    flat(g, 'boards', G, -3.5, -1.55, y - 3, y + h, 0, YELLOW);
    flat(g, 'boards', G, 1.55, 3.5, y - 3, y + h, 0, YELLOW);
    for (let i = 1; i + 2 < o.length; i++) quad4(g, 'boards', G.P(...o[i], 0), G.P(...o[i + 1], 0), G.P(o[i + 1][0], y + h, 0), G.P(o[i][0], y + h, 0), YELLOW);
    if (detail > 1) {
      band(g, 'boards', G, o, arch({ half: 1.95, low: y, spring: y + 3.3, round: true }, n), 0.12, OCHRE);
      course(g, G, -3.6, -1.6, y + 3.1, y + 3.4, 0.16, YELLOW, 'boards');
      course(g, G, 1.6, 3.6, y + 3.1, y + 3.4, 0.16, YELLOW, 'boards');
      flat(g, 'trim', G, -0.8, 0.8, y + 5.5, y + 6.2, 0.1, DARK);
    }
    if (s > 0) for (let i = 0; i + 1 < o.length; i++) quad4(g, 'boards', G.P(...o[i], -3.4), G.P(...o[i + 1], -3.4), G.P(...o[i + 1], 0), G.P(...o[i], 0), OCHRE);
  }
  for (const s of [-1, 1]) {
    flat(g, 'boards', facade([s * 3.5, 0], [0, -s]), -1.7, 1.7, y - 3, y + h, 0, YELLOW);
    // Obelisks on grey plinths.
    steep(g, 'boards', [s * 4.6 - 0.95, -1, s * 4.6 + 0.95, 1], [[y - 3, 0], [y + 2, 0]], QUAY, { top: true });
    steep(g, 'boards', [s * 4.6 - 0.8, -0.8, s * 4.6 + 0.8, 0.8], [[y + 2, 0], [y + 2.7, 0.15], [y + 3, 0.3], [y + 7.4, 0.6]], YELLOW);
    if (detail > 1) knob(g, [s * 4.6, y + 7.9, 0], 0.4, IRON, 'trim');
  }
  steep(g, 'boards', [-3.9, -2.1, 3.9, 2.1], [[y + h - 0.1, 0.35], [y + h + 0.5, 0], [y + h + 0.52, 0.05]], YELLOW, { top: true });
  steep(g, 'roof', [-3.7, -1.9, 3.7, 1.9], [[y + h + 0.5, 0], [y + h + 2.4, 0.75], [y + h + 3.4, 1.88]], SLATE, { top: true });
  if (detail > 1) {
    for (const s of [-1, 1]) knob(g, [s * 1.7, y + h + 3.9, 0], 0.4, IRON, 'trim');
    abox(g, 'boards', [-1.5, y, -0.15], [1.5, y + 1.9, 0], RED);
    abox(g, 'boards', [-2.6, y - 1.8, 2.1], [-0.2, y + 0.3, 4.4], RED);
  }
}

const TINTS = { red: RED, ochre: OCHRE, slate: SLATEBLUE, white: WHITE, grey: GREY };
const WALLS = { rubble: ['stone', RUBBLE], white: ['trim', WHITE], frame: ['trim', WHITE], wood: ['boards', GREY], dark: ['boards', DARKWOOD], board: ['boards', WHITE] };

/**
 * One wing of a house. `rect` is its plan, `axis` the way its ridge runs, `a` and `b` the eaves on the low and the
 * high side of the other axis, `r` the ridge (at `p` across), `h` how far the two hipped ends lean in (0 is a gable).
 * `skip` names sides that stand against another wing (a, b, s, e); `door` the side with the door.
 */
function house(out, w, detail) {
  const { rect: [x0, z0, x1, z1], axis, a, b, r, p = 0.5, h = [0, 0], wall, tint = 'white', roof = SHINGLE, skip = '' } = w;
  const X = axis === 'x';
  const [u0, u1, v0, v1] = X ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const M = (u, y, v) => (X ? [u, y, v] : [v, y, u]);
  const vr = v0 + (v1 - v0) * p;
  const y = w.y ?? Math.min(ground(x0, z0), ground(x1, z0), ground(x0, z1), ground(x1, z1));
  const [slot, color] = WALLS[wall];
  const foot = y - 1.8;
  const o = detail > 1 ? 0.4 : 0;
  const ka = (r - a) / (vr - v0),
    kb = (r - b) / (v1 - vr);
  // Walls.
  if (!skip.includes('a')) face(out, slot, [M(u0, foot, v0), M(u1, foot, v0), M(u1, a, v0), M(u0, a, v0)], M(0, 0, -1), color);
  if (!skip.includes('b')) face(out, slot, [M(u0, foot, v1), M(u1, foot, v1), M(u1, b, v1), M(u0, b, v1)], M(0, 0, 1), color);
  const ends = [['s', u0, -1, h[0]], ['e', u1, 1, h[1]]];
  for (const [k, u, s, lean] of ends) {
    if (skip.includes(k)) continue;
    const low = Math.min(a, b);
    const shape = lean ? [M(u, foot, v0), M(u, foot, v1), M(u, b, v1), M(u, a, v0)] : [M(u, foot, v0), M(u, foot, v1), M(u, b, v1), M(u, r, vr), M(u, a, v0)];
    face(out, slot, shape, M(s, 0, 0), color);
    if (lean && detail > 1 && low < 0) return;
  }
  // The roof: two slopes, or a hip where the end leans in.
  const over = (k) => (skip.includes(k) ? 0 : o);
  const e0 = u0 - over('s'),
    e1 = u1 + over('e');
  const A = (u, d = 0) => M(u, a - ka * (over('a') - d), v0 - over('a') + d),
    B = (u, d = 0) => M(u, b - kb * (over('b') - d), v1 + over('b') - d);
  const R0 = M(h[0] ? u0 + h[0] : e0, r, vr),
    R1 = M(h[1] ? u1 - h[1] : e1, r, vr);
  face(out, 'roof', [A(e0), A(e1), R1, R0], [0, 1, 0], roof);
  face(out, 'roof', [B(e0), B(e1), R1, R0], [0, 1, 0], roof);
  if (h[0]) face(out, 'roof', [A(e0), B(e0), R0], [0, 1, 0], roof);
  if (h[1]) face(out, 'roof', [A(e1), B(e1), R1], [0, 1, 0], roof);
  if (o) {
    // Soffits, and the undersides of the verges.
    if (over('a')) face(out, 'boards', [A(e0), A(e1), M(e1, A(0)[1], v0), M(e0, A(0)[1], v0)], [0, -1, 0], GREY);
    if (over('b')) face(out, 'boards', [B(e0), B(e1), M(e1, B(0)[1], v1), M(e0, B(0)[1], v1)], [0, -1, 0], GREY);
    for (const [k, u, s, lean] of ends) {
      if (skip.includes(k)) continue;
      const e = u + s * o;
      if (lean) face(out, 'boards', [A(e), B(e), M(u, B(0)[1], v1), M(u, A(0)[1], v0)], [0, -1, 0], GREY);
      else {
        const rim = tint === 'red' ? RED : tint === 'ochre' ? OCHRE : GREY;
        const t = 0.28;
        for (const [q, w0] of [[A(e), a], [B(e), b]]) {
          const low = [q[0], q[1] - t, q[2]],
            top = M(e, r, vr),
            under = M(e, r - t, vr);
          face(out, 'boards', [q, top, under, low], M(s, 0, 0), rim);
          if (w0 !== undefined) face(out, 'boards', [low, under, M(u, r - t, vr), M(u, q[1] - t, X ? q[2] : q[0])], [0, -1, 0], GREY);
        }
      }
    }
  }
  if (detail > 0) for (const [t, d = 0, k = 'brick', high = 1.5] of w.chim ?? []) {
    const u = u0 + (u1 - u0) * t,
      v = vr + d,
      c = k === 'brick' ? BRICK : RUBBLE,
      q = k === 'brick' ? 0.5 : 0.6;
    const base = r - Math.abs(d) * (d > 0 ? kb : ka) - 1.2;
    const lo = M(u - q * 1.2, base, v - q),
      hi = M(u + q * 1.2, r + high, v + q);
    abox(out, k === 'brick' ? 'trim' : 'stone', lo, hi, c, { bottom: false });
    if (detail === 3) abox(out, 'trim', M(u - q * 1.2 - 0.12, r + high - 0.3, v - q - 0.12), M(u + q * 1.2 + 0.12, r + high - 0.12, v + q + 0.12), c);
  }
  if (detail > 1 && w.finial) for (const u of [u0 + 0.3, u1 - 0.3]) knob(out, M(u, r + 0.8, vr), 0.3, RED, 'trim');
  if (detail > 1) for (const [side, list] of Object.entries(w.dorm ?? {})) for (const t of list) dormer(out, M, u0 + (u1 - u0) * t, side === 'a' ? [v0, a, ka, 1] : [v1, b, kb, -1], w, detail);
  if (!w.blind || w.door) openings(out, w, detail, { X, u0, u1, v0, v1, foot: y });
}

/** A gabled dormer on a slope: `side` is [eave line, eave height, slope, direction up the slope]. */
function dormer(out, M, u, [v, y, k, s], w, detail) {
  const d0 = 0.7,
    half = 0.62,
    base = y + k * d0,
    top = base + 1.35,
    peak = top + 0.55;
  const back = (q) => (q - y) / k;
  const c = w.wall === 'rubble' || w.wall === 'white' ? (TINTS[w.tint] === WHITE ? GREY : TINTS[w.tint] ?? GREY) : GREY;
  const P = (du, yy, d) => M(u + du, yy, v + s * d);
  face(out, 'boards', [P(-half, base, d0), P(half, base, d0), P(half, top, d0), P(0, peak, d0), P(-half, top, d0)], M(0, 0, -s), c);
  for (const e of [-1, 1]) {
    if (detail > 1) face(out, 'boards', [P(e * half, base, d0), P(e * half, top, d0), P(e * half, top, back(top))], M(e, 0, 0), GREY);
    const g = half + 0.18;
    face(out, 'roof', [P(e * g, top - 0.15, d0 - 0.2), P(0, peak + 0.02, d0 - 0.2), P(0, peak + 0.02, back(peak)), P(e * g, top - 0.15, back(top - 0.15))], [0, 1, 0], w.roof ?? SHINGLE);
  }
  face(out, 'glass', [P(-0.38, base + 0.15, d0 - 0.05), P(0.38, base + 0.15, d0 - 0.05), P(0.38, top - 0.08, d0 - 0.05), P(-0.38, top - 0.08, d0 - 0.05)], M(0, 0, -s), GLASS);
}

/** Every plan that windows must not look into. */
const PLANS = [];
const blocked = (x, z) => PLANS.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);

/** Rows of windows with shutters on every free side of a wing, a door on one of them, and timbers on a framed wall. */
function openings(out, w, detail, { X, u0, u1, v0, v1, foot }) {
  const { a, b, wall, tint = 'white', skip = '', door = '', h = [0, 0] } = w;
  const step = (w.step ?? 3.3) * (detail < 2 ? 2.5 : 1);
  if (detail < 1) return;
  const sides = {
    a: [X ? [(u0 + u1) / 2, v0] : [v0, (u0 + u1) / 2], X ? [-1, 0] : [0, 1], u1 - u0, a],
    b: [X ? [(u0 + u1) / 2, v1] : [v1, (u0 + u1) / 2], X ? [1, 0] : [0, -1], u1 - u0, b],
    s: [X ? [u0, (v0 + v1) / 2] : [(v0 + v1) / 2, u0], X ? [0, 1] : [-1, 0], v1 - v0, Math.min(a, b)],
    e: [X ? [u1, (v0 + v1) / 2] : [(v0 + v1) / 2, u1], X ? [0, -1] : [1, 0], v1 - v0, Math.min(a, b)],
  };
  const shade = TINTS[tint] ?? WHITE;
  for (const [k, [mid, along, length, eave]] of Object.entries(sides)) {
    if (skip.includes(k)) continue;
    const F = facade(mid, along);
    const n = Math.max(1, Math.round((length - 1.4) / step)),
      pitch = (length - 1) / n;
    const doorAt = door.includes(k) ? Math.floor(n / 2) : -1;
    const plan = w.free ?? ((u) => {
      const q = F.P(u, 0, 1.2);
      return !blocked(q[0], q[2]);
    });
    const level = (u) => {
      if (w.y !== undefined) return foot;
      const q = F.P(u, 0, 0.5);
      return ground(q[0], q[2]);
    };
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n / 2) * pitch;
      if (!plan(u)) continue;
      const g = level(u);
      const rows = Math.max(1, Math.floor((eave - g - 0.3) / 2.45));
      for (let j = 0; j < rows; j++) {
        const top = eave - 0.5 - j * Math.min(2.9, (eave - g - 0.3) / rows),
          low = top - 1.45;
        if (i === doorAt && j === rows - 1) {
          const t = Math.min(top, g + 2.4);
          flat(out, 'boards', F, u - 0.55, u + 0.55, g - 0.1, t, 0.1, tint === 'white' ? GREY : shade);
          if (detail === 3) {
            band(out, 'trim', F, hole(u, 0.55, g - 0.1, t, 0, 1), hole(u, 0.75, g - 0.1, t + 0.2, 0, 1), 0.14, wall === 'rubble' ? ASHLAR : shade);
            fbox(out, 'stone', F, u - 0.9, u + 0.9, g - 0.6, g + 0.1, 0, 0.9, ASHLAR);
          }
          continue;
        }
        if (w.blind || low < g + 0.35) continue;
        if (detail < 2) {
          if ('ab'.includes(k)) flat(out, 'glass', F, u - 0.9, u + 0.9, low, top, 0.08, GLASS);
          continue;
        }
        win(out, F, u, { low, top, half: 0.48, frame: detail === 3 ? 0.14 : 0, proud: 0.1, sill: false, bars: [1, 3], trim: wall === 'rubble' ? ASHLAR : tint === 'white' ? GREY : shade }, detail);
        if (tint !== 'none') for (const s of [-1, 1]) {
          const m = u + s * 0.92;
          if (detail === 3) fbox(out, 'boards', F, m - 0.26, m + 0.26, low - 0.05, top + 0.05, 0.02, 0.1, shade);
          else flat(out, 'boards', F, m - 0.26, m + 0.26, low - 0.05, top + 0.05, 0.08, shade);
        }
      }
    }
    if (wall === 'frame' && detail > 1) {
      // Dark posts, a sill and a plate, with braces at the corners.
      const g = Math.max(level(-length / 2), level(length / 2), level(0)) + 0.35;
      const free = plan(-length / 2 + 0.5) && plan(length / 2 - 0.5) && plan(0);
      if (!free) continue;
      for (const [y0, y1] of [[g, g + 0.26], [eave - 0.3, eave - 0.02]]) flat(out, 'boards', F, -length / 2, length / 2, y0, y1, 0.06, DARKWOOD);
      for (let i = 0; i <= n; i++) {
        const u = Math.max(-length / 2 + 0.16, Math.min(length / 2 - 0.16, (i - n / 2) * pitch));
        flat(out, 'boards', F, u - 0.15, u + 0.15, g, eave - 0.3, 0.05, DARKWOOD);
        if (detail === 3 && i < n) for (const s of [-1, 1]) flat(out, 'boards', F, u + pitch / 2 + s * 0.72 - 0.09, u + pitch / 2 + s * 0.72 + 0.09, g + 0.26, eave - 0.3, 0.045, DARKWOOD);
      }
      if (detail === 3) for (const s of [-1, 1]) strip(out, 'boards', F, ...(s > 0 ? [[length / 2 - 1.5, eave - 0.35], [length / 2 - 0.3, eave - 1.7]] : [[-length / 2 + 0.3, eave - 1.7], [-length / 2 + 1.5, eave - 0.35]]), 0.055, 0.18, DARKWOOD);
    }
  }
  if (wall === 'rubble' && detail === 3 && !w.plain) {
    for (const [k, [mid, along, length, eave]] of Object.entries(sides)) {
      if (skip.includes(k) || h[0] < 0) continue;
      const F = facade(mid, along);
      for (const s of [-1, 1]) flat(out, 'trim', F, s > 0 ? length / 2 - 0.5 : -length / 2, s > 0 ? length / 2 : -length / 2 + 0.5, foot - 0.5, eave - 0.05, 0.03, ASHLAR);
    }
  }
}

/** Two wings that meet at a corner under one roof: `corner` is the outer one, the legs run to `x` and to `z`. */
function ell(out, { corner: [cx, cz], x, z, wide: [wa, wb], ridge: [ra, rb], eo, ei, r, h = [0, 0], first = {}, second = {}, ...w }, detail) {
  const sx = Math.sign(x - cx),
    sz = Math.sign(z - cz);
  const [slot, color] = WALLS[first.wall ?? w.wall],
    [slotB, colorB] = WALLS[second.wall ?? w.wall];
  const o = detail > 1 ? 0.4 : 0;
  const inner = [cx + sx * wb, cz + sz * wa],
    top = [cx + sx * rb, r, cz + sz * ra];
  const foot = Math.min(ground(cx, cz), ground(x, cz), ground(cx, z), ground(...inner)) - 1.8;
  const roof = w.roof ?? SHINGLE;
  const wallTo = (s, c, p, q, y, hint) => face(out, s, [[p[0], foot, p[1]], [q[0], foot, q[1]], [q[0], y, q[1]], [p[0], y, p[1]]], hint, c);
  wallTo(slot, color, [cx, cz], [x, cz], eo, [0, 0, -sz]);
  wallTo(slotB, colorB, [cx, cz], [cx, z], eo, [-sx, 0, 0]);
  wallTo(slot, color, inner, [x, inner[1]], ei, [0, 0, sz]);
  wallTo(slotB, colorB, inner, [inner[0], z], ei, [sx, 0, 0]);
  const oa = (r - eo) / ra,
    ob = (r - eo) / rb,
    ia = (r - ei) / (wa - ra),
    ib = (r - ei) / (wb - rb);
  const skip = w.skip ?? '';
  const xe = x + (h[0] || skip.includes('x') ? 0 : sx * o),
    ze = z + (h[1] || skip.includes('z') ? 0 : sz * o);
  const xr = h[0] ? x - sx * h[0] : xe,
    zr = h[1] ? z - sz * h[1] : ze;
  const outer = [cx - sx * o, eo, cz - sz * o];
  const lowA = eo - oa * o,
    lowB = eo - ob * o;
  outer[1] = Math.min(lowA, lowB);
  const kneeY = ei - Math.max(ia, ib) * o,
    knee = [inner[0] + sx * o, kneeY, inner[1] + sz * o];
  const xq = xe + (h[0] ? sx * o : 0),
    zq = ze + (h[1] ? sz * o : 0);
  const up = [0, 1, 0];
  // Leg along x: outer slope, inner slope; then the leg along z.
  const plane = (points) => {
    face(out, 'roof', points.slice(0, 3), up, roof);
    face(out, 'roof', [points[0], points[2], points[3]], up, roof);
  };
  plane([top, [xr, r, top[2]], [xq, lowA, cz - sz * o], outer]);
  plane([top, [xr, r, top[2]], [xq, ei - ia * o, inner[1] + sz * o], knee]);
  plane([top, [top[0], r, zr], [cx - sx * o, lowB, zq], outer]);
  plane([top, [top[0], r, zr], [inner[0] + sx * o, ei - ib * o, zq], knee]);
  if (!skip.includes('x')) {
    if (h[0]) face(out, 'roof', [[xr, r, top[2]], [xq, lowA, cz - sz * o], [xq, ei - ia * o, inner[1] + sz * o]], up, roof);
    face(out, slot, [[x, foot, cz], [x, foot, inner[1]], [x, ei, inner[1]], ...(h[0] ? [] : [[x, r, top[2]]]), [x, eo, cz]], [sx, 0, 0], color);
  }
  if (!skip.includes('z')) {
    if (h[1]) face(out, 'roof', [[top[0], r, zr], [cx - sx * o, lowB, zq], [inner[0] + sx * o, ei - ib * o, zq]], up, roof);
    face(out, slotB, [[cx, foot, z], [inner[0], foot, z], [inner[0], ei, z], ...(h[1] ? [] : [[top[0], r, z]]), [cx, eo, z]], [0, 0, sz], colorB);
  }
  // Openings and chimneys come from two plain wings whose own walls are left out.
  const rectA = [Math.min(cx, x), Math.min(cz, inner[1]), Math.max(cx, x), Math.max(cz, inner[1])],
    rectB = [Math.min(cx, inner[0]), Math.min(cz, z), Math.max(cx, inner[0]), Math.max(cz, z)];
  const wings = [
    [rectA, true, sz > 0 ? [eo, ei] : [ei, eo], (sx > 0 ? 's' : 'e') + (skip.includes('x') ? (sx > 0 ? 'e' : 's') : ''), first],
    [rectB, false, sx > 0 ? [eo, ei] : [ei, eo], (sz > 0 ? 's' : 'e') + (skip.includes('z') ? (sz > 0 ? 'e' : 's') : ''), second],
  ];
  for (const [[x0, z0, x1, z1], X, [a, b], hide, own] of wings) {
    const [u0, u1, v0, v1] = X ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
    openings(out, { wall: w.wall, tint: w.tint, step: w.step, y: w.y, free: w.free, ...own, a, b, skip: hide + (own.skip ?? '') }, detail, { X, u0, u1, v0, v1, foot: foot + 1.8 });
  }
  if (detail > 0) for (const [px, pz, k = 'brick', high = 1.5] of w.stacks ?? []) {
    const c = k === 'brick' ? BRICK : RUBBLE,
      q = k === 'brick' ? 0.55 : 0.65;
    abox(out, k === 'brick' ? 'trim' : 'stone', [px - q, r - 3, pz - q], [px + q, r + high, pz + q], c, { bottom: false });
    if (detail === 3) abox(out, 'trim', [px - q - 0.12, r + high - 0.3, pz - q - 0.12], [px + q + 0.12, r + high - 0.12, pz + q + 0.12], c);
  }
  if (detail > 1) for (const [axis, side, t] of w.dorm ?? []) {
    const X = axis === 'x';
    const M = (u, y, v) => (X ? [u, y, v] : [v, y, u]);
    const spec = side === 'o' ? (X ? [cz, eo, oa, sz] : [cx, eo, ob, sx]) : X ? [inner[1], ei, ia, -sz] : [inner[0], ei, ib, -sx];
    dormer(out, M, t, spec, { wall: w.wall, tint: w.tint, roof }, detail);
  }
}

const HOUSES = [
  { rect: [3, -61, 9, -43], axis: 'z', a: 6.2, r: 8.6, b: 6.4, wall: 'rubble', tint: 'red', skip: 'se', door: 'b' },
  { rect: [-45, -35, -21, -28], axis: 'x', a: 5.6, r: 9.2, b: 6.2, p: 0.55, wall: 'rubble', tint: 'red', door: 'a', chim: [[0.68, 0]] },
  { rect: [-78, -40, -50, -28], axis: 'x', a: 5.3, r: 11.7, b: 6.7, p: 0.56, wall: 'rubble', tint: 'red', door: 'b', chim: [[0.16, 0.3], [0.5, 0.3], [0.97, 0]], dorm: { b: [0.3, 0.68], a: [0.4, 0.75] } },
  { rect: [-79, -95, -69, -40], axis: 'z', a: 4.6, r: 7.9, b: 5, p: 0.53, wall: 'rubble', tint: 'red', skip: 'e', door: 'b', step: 5 },
  { rect: [-95, -101, -85, -80], axis: 'z', a: 5, r: 9.3, b: 5, wall: 'frame', tint: 'ochre', door: 'a', chim: [[0.3, 0], [0.62, 0]], dorm: { a: [0.2, 0.5, 0.8], b: [0.2, 0.5, 0.8] } },
  { rect: [-49, -21, -33, -12], axis: 'x', a: 9, r: 14.2, b: 9.3, h: [3.4, 3.4], p: 0.55, wall: 'wood', tint: 'grey', door: 'a', chim: [[0.3, 0], [0.7, 0]], dorm: { a: [0.35, 0.65] } },
  { rect: [-30, -21, -19, -12], axis: 'x', a: 7.1, r: 10.9, b: 7, h: [3, 0], wall: 'white', tint: 'red', door: 'a', chim: [[0.6, 0]], dorm: { a: [0.62] } },
  { rect: [-17, -20, -10, -10], axis: 'z', a: 7.6, r: 11, b: 8, wall: 'wood', tint: 'none', p: 0.55, door: 's' },
  { rect: [-10, -21, 1, -13], axis: 'x', a: 6.6, r: 10.6, b: 6.7, wall: 'board', tint: 'red', skip: 'se', door: 'a' },
  { rect: [1, -21, 10, -6], axis: 'z', a: 8.9, r: 13.6, b: 8.8, h: [2.6, 2.2], wall: 'frame', tint: 'red', door: 'b', chim: [[0.26, 0], [0.78, 0, 'stone']], dorm: { b: [0.5] } },
  { rect: [-78, -9, -71, 0], axis: 'z', a: 6.3, r: 9, b: 6.5, h: [2, 0], wall: 'wood', tint: 'none', door: 'b' },
  { rect: [-17, 5, -10, 12], axis: 'x', a: 7.9, r: 11, b: 7.9, wall: 'wood', tint: 'none', door: 'a' },
  { rect: [-7, 2, -2, 6], axis: 'x', a: 7.4, r: 9.3, b: 7.4, wall: 'wood', tint: 'none', blind: true, door: 'b' },
  { rect: [-14, -9.8, -7, -4], axis: 'x', a: 7.2, r: 8.9, b: 6.7, p: 0.35, wall: 'wood', tint: 'none', blind: true, door: 'b' },
  { rect: [-2, 15, 10, 24], axis: 'x', a: 9.2, r: 13.5, b: 9.2, h: [0, 3], p: 0.48, wall: 'frame', tint: 'slate', door: 'a', chim: [[0.4, 0]], dorm: { a: [0.3, 0.65] } },
  { rect: [21, 25, 42, 36], axis: 'x', a: 10.2, r: 16.6, b: 10.2, h: [3.4, 3.4], wall: 'white', tint: 'slate', door: 'a', chim: [[0.34, 0], [0.7, 0]], dorm: { a: [0.3, 0.5, 0.7], b: [0.35, 0.65] } },
  { rect: [54, -21, 62, -7], axis: 'z', a: 7.9, r: 12.4, b: 7.9, h: [2.8, 2.4], wall: 'wood', tint: 'ochre', door: 'a', chim: [[0.5, 0]] },
  { rect: [20, -47, 28, -28], axis: 'z', a: 9.1, r: 13.3, b: 9, h: [0, 3], wall: 'white', tint: 'slate', base: 6.1, door: 'a', chim: [[0.2, 0], [0.72, 0]], dorm: { a: [0.35, 0.6] } },
  { rect: [28, -47, 38, -41], axis: 'x', a: 5.4, r: 6.8, b: 4.9, wall: 'wood', tint: 'none', skip: 's', blind: true, door: 'b' },
  { rect: [20, -61, 28, -47], axis: 'z', a: 5, r: 8, b: 5, wall: 'white', tint: 'red', skip: 'se', door: 'a', chim: [[0.7, 0]] },
  { rect: [20, -73, 28, -61], axis: 'z', a: 5.8, r: 9.2, b: 5.6, wall: 'frame', tint: 'slate', skip: 's', door: 'a', chim: [[0.15, 0, 'stone', 1.8], [0.8, 0, 'stone', 1.8]], dorm: { a: [0.35, 0.65] } },
  { rect: [28, -67, 42, -61], axis: 'x', a: 4.6, r: 6.9, b: 4.6, wall: 'wood', tint: 'none', skip: 's', door: 'a' },
  { rect: [20, -94, 28, -73], axis: 'z', a: 7.6, r: 11.2, b: 7.8, h: [2, 0], p: 0.6, wall: 'rubble', tint: 'slate', door: 'as', chim: [[0.3, 0], [0.9, 0, 'stone', 1.8]], dorm: { a: [0.3, 0.6], b: [0.45] } },
  { rect: [28, -94, 36, -75], axis: 'z', a: 7, r: 8.3, b: 4.7, p: 0.5, h: [2, 2], wall: 'wood', tint: 'white', skip: 'a', door: 'b' },
  { rect: [37.4, -94, 44, -83], axis: 'z', a: 4.8, r: 8, b: 4.4, h: [2.4, 0], p: 0.53, wall: 'wood', tint: 'ochre', door: 's', chim: [[0.6, 0]] },
  { rect: [53, -95, 65, -84], axis: 'x', a: 7.9, r: 11.9, b: 7.5, p: 0.55, wall: 'rubble', tint: 'slate', door: 'a', chim: [[0.07, 0], [0.93, 0]], dorm: { a: [0.3, 0.7] } },
  { rect: [51, -37, 67, -28], axis: 'x', a: 6.5, r: 11, b: 6.9, p: 0.55, wall: 'rubble', tint: 'white', door: 'b', chim: [[0.06, 0], [0.94, 0]], dorm: { b: [0.3, 0.7] } },
  { rect: [69, -34, 91, -28], axis: 'x', a: 5.6, r: 8.2, b: 5.7, wall: 'wood', tint: 'grey', door: 'ab', step: 4.4 },
  { rect: [77, -96, 92, -79], axis: 'z', a: 9.5, r: 15.7, b: 9.6, h: [3.8, 0], p: 0.54, wall: 'rubble', tint: 'white', door: 'as', chim: [[0.25, 0, 'brick', 1.8], [0.9, 1, 'brick', 1.8], [0.72, -4.6, 'brick', 0.6]], dorm: { a: [0.3, 0.6], b: [0.3, 0.6] } },
  { rect: [84, -79, 92, -48], axis: 'z', a: 8.8, r: 13, b: 8.6, h: [0, 3], wall: 'rubble', tint: 'white', skip: 's', door: 'a', chim: [[0.33, 0], [0.55, 0]], dorm: { a: [0.18, 0.45, 0.72], b: [0.2, 0.44, 0.68] } },
  { rect: [76, -42, 81, -38], axis: 'x', a: 7, r: 10.1, b: 7, h: [2.4, 2.4], wall: 'wood', tint: 'none', blind: true, door: 'b' },
  { rect: [159, -94, 168, -76], axis: 'z', a: 4.9, r: 8.7, b: 5, h: [3, 0], p: 0.55, wall: 'white', tint: 'ochre', skip: 'e', door: 's', chim: [[0.55, 0]] },
  { rect: [159, -76, 168, -53], axis: 'z', a: 5.8, r: 10.1, b: 5.9, h: [0, 2.4], p: 0.55, wall: 'wood', tint: 'white', door: 'a', chim: [[0.35, 0], [0.7, 0]] },
  { rect: [171, -95, 179, -85], axis: 'z', a: 4.4, r: 7.7, b: 4.4, h: [2.4, 2.4], wall: 'wood', tint: 'ochre', door: 's', chim: [[0.5, 0]] },
  { rect: [173, -83, 180, -75], axis: 'z', a: 4.4, r: 7.2, b: 4.4, h: [2, 0], wall: 'wood', tint: 'none', door: 'a' },
  { rect: [183, -122, 206, -113], axis: 'x', a: 7.6, r: 11.4, b: 7.4, h: [1.6, 1.6], wall: 'wood', tint: 'white', door: 'b', chim: [[0.3, 0], [0.7, 0]], dorm: { b: [0.3, 0.5, 0.7] } },
  { rect: [183, -113, 192, -108], axis: 'z', a: 4.9, r: 8, b: 4.9, wall: 'wood', tint: 'white', skip: 'se' },
  { rect: [183, -108, 204, -100], axis: 'x', a: 5, r: 8, b: 4.7, h: [2.4, 0], wall: 'white', tint: 'red', door: 'b', chim: [[0.5, 0]] },
  { rect: [184, -140, 192, -122], axis: 'z', a: 5.1, r: 8.5, b: 5.3, h: [2, 0], wall: 'wood', tint: 'ochre', skip: 'e', door: 'a', chim: [[0.4, 0]] },
  { rect: [192, -134, 206, -125], axis: 'x', a: 3.9, r: 6.7, b: 3.8, p: 0.55, wall: 'wood', tint: 'white', skip: 's', door: 'b' },
  { rect: [103.4, 125.6, 112.6, 151], axis: 'z', a: 12.2, r: 16.4, b: 12.2, wall: 'rubble', tint: 'white', door: 's', chim: [[0.2, 0], [0.8, 0]], dorm: { a: [0.25, 0.5, 0.75], b: [0.25, 0.5, 0.75] } },
  { rect: [103.6, 109.4, 112, 119.6], axis: 'z', a: 11.6, r: 15.6, b: 11.6, wall: 'rubble', tint: 'white', door: 's', chim: [[0.85, 0]] },
];
const ELLS = [
  // The King's storehouse on the quay.
  { corner: [9, -95], x: -31, z: -61, wide: [15, 14], ridge: [5, 4.2], eo: 6.6, ei: 3.9, r: 9.7, wall: 'rubble', tint: 'red', first: { door: 'a', step: 3.8 }, second: { door: 'b', step: 3.8 }, stacks: [[5, -84]] },
  // The engineer's residence.
  { corner: [9, -29], x: -17, z: -43, wide: [9, 9.4], ridge: [4.2, 4.2], eo: 8.8, ei: 8.5, r: 13.3, wall: 'rubble', tint: 'white', first: { door: 'b' }, stacks: [[-14.6, -33.2], [-3, -33.2], [4.8, -40.6]], dorm: [['x', 'o', -10], ['x', 'o', -4.5], ['x', 'o', 1], ['x', 'i', -9]] },
  // De la Vallière: a stone house and a wing of dark boards.
  { corner: [20, -21], x: 41, z: 0, wide: [8.2, 9], ridge: [4.1, 4.7], eo: 8.6, ei: 8.4, r: 12.5, h: [3, 0], wall: 'rubble', tint: 'ochre', second: { wall: 'dark', door: 'b' }, first: { door: 'a' }, stacks: [[24.7, -11.5, 'stone'], [24.7, -4, 'stone'], [31, -16.9]], dorm: [['x', 'i', 32], ['x', 'i', 36.5], ['z', 'i', -9], ['z', 'i', -4.5], ['z', 'o', -12], ['z', 'o', -5]] },
  { corner: [118, -95], x: 127.6, z: -76.4, wide: [9, 8.6], ridge: [4.2, 4.8], eo: 7.9, ei: 8.6, r: 12.6, wall: 'wood', tint: 'white', skip: 'x', first: { door: 'a' }, stacks: [[122.8, -84]], dorm: [['z', 'o', -86], ['z', 'o', -81]] },
  { corner: [137, -95], x: 127.6, z: -79.4, wide: [9, 8], ridge: [4.2, 3.6], eo: 7.9, ei: 8.6, r: 12.6, wall: 'wood', tint: 'white', skip: 'x', stacks: [[133.4, -84]] },
  { corner: [153, -95], x: 137, z: -72, wide: [10, 9], ridge: [5, 4], eo: 6.1, ei: 5.5, r: 9.4, wall: 'white', tint: 'ochre', skip: 'x', second: { door: 'b' }, stacks: [[143, -90], [149, -79]] },
];
/** Houses that stand at an angle: [the point their frame hangs from, its X axis, how to draw them]. */
const TURNED = [
  { at: [-32, 69], along: [0.832, -0.555], guard: true },
  { at: [215.4, -91.4], along: [0.96, -0.282], y: 1.8, ell: { corner: [0, 0], x: -35, z: 16.5, wide: [9, 8.4], ridge: [4.5, 4.2], eo: 6, ei: 6, r: 10, wall: 'wood', tint: 'white', first: { door: 'b' }, stacks: [[-8, 4.5], [-24, 4.5]] } },
  { at: [214.6, -102.4], along: [0.936, -0.351], y: 1.4, house: { rect: [-8.4, -3.8, 8.4, 3.8], axis: 'x', a: 5.6, r: 8.7, b: 5.6, h: [0, 2.2], wall: 'white', tint: 'ochre', door: 'b', chim: [[0.4, 0]] } },
];
for (const w of HOUSES) PLANS.push(w.rect);
for (const { corner: [cx, cz], x, z, wide: [wa, wb] } of ELLS) {
  const ix = cx + Math.sign(x - cx) * wb,
    iz = cz + Math.sign(z - cz) * wa;
  PLANS.push([Math.min(cx, x), Math.min(cz, iz), Math.max(cx, x), Math.max(cz, iz)], [Math.min(cx, ix), Math.min(cz, z), Math.max(cx, ix), Math.max(cz, z)]);
}

/** The guardhouse before the barracks: rubble under a hipped roof, with an open arcade of timber posts towards the parade. */
function guardhouse(out, detail) {
  const y = 9.4;
  const b = [-2.6, -4.8, 5.4, 4.8];
  abox(out, 'stone', [b[0], y - 1.5, b[1]], [b[2], 12.4, b[3]], RUBBLE, { top: false });
  hip(out, 'roof', [-5.8, -5.2, 5.8, 5.2], 12.2, [-0.9, -1.2, 1.1, 1.2], 16.6, SHINGLE, { top: true });
  if (detail < 1) return;
  face(out, 'boards', [[-5.8, 12.2, -5.2], [5.8, 12.2, -5.2], [5.8, 12.2, 5.2], [-5.8, 12.2, 5.2]], [0, -1, 0], GREY);
  abox(out, 'trim', [-0.5, 15, -0.5], [0.5, 17.8, 0.5], BRICK, { bottom: false });
  if (detail < 2) return;
  const F = facade([-5.2, 0], [0, 1]);
  for (let i = 0; i < 5; i++) {
    const u = -4.6 + i * 2.3;
    fbox(out, 'boards', F, u - 0.15, u + 0.15, y - 0.6, 12.2, -0.3, 0, GREY);
    if (detail === 3 && i < 4) for (const s of [0, 1]) strip(out, 'boards', F, ...(s ? [[u + 1.5, 12.1], [u + 2.2, 11.3]] : [[u + 0.1, 11.3], [u + 0.8, 12.1]]), 0.02, 0.2, GREY);
  }
  const D = facade([-2.6, 0], [0, 1]);
  for (const u of [-2.4, 0.2, 2.8]) flat(out, 'boards', D, u - 0.6, u + 0.6, y, y + 2.2, 0.08, RED);
  for (const [G, us] of [[facade([1.4, 4.8], [1, 0]), [0]], [facade([1.4, -4.8], [-1, 0]), [0]], [facade([5.4, 0], [0, -1]), [-2, 2]]]) for (const u of us) win(out, G, u, { low: y + 0.9, top: y + 2.3, half: 0.5, frame: 0.16, sill: false, trim: RED, bars: [1, 2] }, detail);
}

/** The King's Bastion barracks: 114 m of rubble and brick under slate, with the governor's wing at one end and the belfry over the passage. +Z faces the town. */
function barracks(plain, detail) {
  const out = placed(plain, [-48.3, 97.3], [-0.56, -0.828]);
  const wallAt = (rect, y, Y) => abox(out, 'stone', [rect[0], y, rect[1]], [rect[2], Y, rect[3]], RUBBLE, { top: false, bottom: false });
  const MAIN = [-41, -7.6, 41, 7.6],
    WEST = [-57, -8.4, -41, 9.8],
    EAST = [41, -8.2, 57, 9.8];
  const eave = 15.5;
  wallAt(MAIN, 6.4, eave);
  wallAt(EAST, 5.8, eave);
  wallAt(WEST, 6, 17.7);
  const o = detail > 1 ? 0.45 : 0.1;
  // Main roof, then the hips of the two pavilions.
  for (const s of [-1, 1]) face(out, 'roof', [[-41, eave - 0.2, s * (7.6 + o)], [41.2, eave - 0.2, s * (7.6 + o)], [48.6, 20.9, 0], [-46, 20.9, 0]], [0, 1, 0], SLATE);
  hip(out, 'roof', grow(EAST, o), eave - 0.2, [48.4, -1, 49.4, 5.6], 20.9, SLATE, { top: true });
  hip(out, 'roof', grow(WEST, o), 17.5, [-49.4, -1.6, -48.6, 4.4], 25.4, SLATE, { top: true });
  if (detail > 1) for (const [r, y] of [[MAIN, eave], [EAST, eave], [WEST, 17.7]]) {
    // Eaves.
    const q = grow(r, o);
    face(out, 'trim', [[q[0], y - 0.22, q[1]], [q[2], y - 0.22, q[1]], [q[2], y - 0.22, q[3]], [q[0], y - 0.22, q[3]]], [0, -1, 0], ASHLAR);
  }
  // The belfry: a clock on a stone block, an open lantern, a bell-shaped cap and a spire.
  abox(out, 'stone', [-2.9, 17, -2.9], [2.9, 22.6, 2.9], RUBBLE, { bottom: false });
  if (detail > 0) abox(out, 'trim', [-3.2, 22.6, -3.2], [3.2, 23, 3.2], ASHLAR, { bottom: detail > 1 });
  const n = 8;
  if (detail < 2) lathe(out, 'roof', [0, 0], [[23, 1.7, 1.7], [27.3, 1.6, 1.6]], detail ? n : 4, LEAD);
  else {
    lathe(out, 'roof', [0, 0], [[23, 1.95, 1.95], [24.1, 1.85, 1.85], [24.12, 0.4, 0.4]], n, LEAD);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * 2 * Math.PI;
      beam(out, 'trim', [1.62 * Math.cos(a), 24, 1.62 * Math.sin(a)], [1.62 * Math.cos(a), 27.2, 1.62 * Math.sin(a)], 0.36, 0.36, LEAD);
    }
    lathe(out, 'trim', [0, 0], [[24.6, 0.55, 0.55], [25.6, 0.35, 0.35], [25.9, 0, 0]], 6, GILT);
    lathe(out, 'roof', [0, 0], [[26.6, 1.2, 1.2], [26.62, 1.85, 1.85], [27.3, 1.9, 1.9]], n, LEAD);
  }
  lathe(out, 'roof', [0, 0], detail > 0 ? [[27.3, 2.15, 2.15], [27.5, 2.1, 2.1], [28.5, 1.6, 1.6], [29.4, 0.95, 0.95], [30.4, 0.8, 0.8], [30.6, 0.95, 0.95], [36, 0.05, 0.05]] : [[27.3, 2, 2], [29.4, 0.95, 0.95], [36, 0, 0]], detail ? n : 4, SLATE);
  if (detail > 1) knob(out, [0, 36.5, 0], 0.5, RED, 'trim');
  // Chimneys in pairs on both slopes.
  if (detail > 0) {
    for (const [x, z] of [[36, 2.4], [30, 2.4], [27, -2.6], [15, 2.4], [9, 2.4], [15, -2.6], [36, -2.6], [42.5, 2.6], [42.5, -2.4], [9, -2.6], [-20.6, -2.6], [-30, 2.4], [-30, -2.6], [-36, 2.4], [-36, -2.6]]) stack(out, x, z, 17.6, 23.2, detail);
    for (const [x, z] of [[-46.6, -1.4], [-52.2, -0.6], [-46.8, 5.4]]) stack(out, x, z, 21, 27.6, detail);
  }
  // Windows of both storeys on the two long sides; the chapel's four tall ones lie left of the passage.
  const town = facade([0, 7.6], [1, 0]),
    yard = facade([0, -7.6], [-1, 0]);
  for (const [F, side] of [[town, 1], [yard, -1]]) {
    for (let i = 0; i < 20; i++) {
      const x = -39 + i * 4.105;
      if (Math.abs(x) < 3.4) continue;
      const u = x * side,
        chapel = x > -21.5 && x < -3.4;
      if (chapel) barrackWindow(out, F, u, 11.2, 14.7, 0.75, 0.35, detail, false);
      else {
        barrackWindow(out, F, u, 13.3, 14.9, 0.55, 0.15, detail, true);
        if (i % 4 === 1 && side < 0) door(out, F, u, 10.1, 12.5, detail);
        else barrackWindow(out, F, u, 10.8, 12.3, 0.55, 0.15, detail, true);
      }
    }
    if (detail > 1) for (const [a, b] of [[-41, -2.6], [2.6, 41]]) course(out, F, side > 0 ? a : -b, side > 0 ? b : -a, 12.72, 12.98, 0.08, BRICK);
    if (detail > 1) for (const x of [-34, -26, 12, 21, 32]) barrackDormer(out, x, side);
  }
  // The pavilions: town front, end and court side.
  for (const [r, low, high, s] of [[WEST, 11, 14.2, -1], [EAST, 10.6, 13.2, 1]]) {
    const tall = s < 0 ? 2 : 1.6;
    const mid = (r[0] + r[2]) / 2;
    const sides = [
      [facade([mid, r[3]], [1, 0]), 16, 4],
      [facade([mid, r[1]], [-1, 0]), 16, 4],
      [facade([s < 0 ? r[0] : r[2], (r[1] + r[3]) / 2], [0, s < 0 ? 1 : -1]), 18, 4],
    ];
    for (const [F, l, n2] of sides) {
      for (let i = 0; i < n2; i++) {
        const u = (i + 0.5 - n2 / 2) * (l / n2 - 0.2);
        for (const y of [low, high]) barrackWindow(out, F, u, y, y + tall, 0.62, 0.2, detail, true);
      }
      if (detail > 1) {
        course(out, F, -l / 2, l / 2, high - 0.75, high - 0.5, 0.08, BRICK);
        course(out, F, -l / 2, l / 2, low - 0.9, low - 0.6, 0.08, BRICK);
        for (const e of [-1, 1]) flat(out, 'trim', F, e > 0 ? l / 2 - 0.7 : -l / 2, e > 0 ? l / 2 : -l / 2 + 0.7, 6.4, s < 0 ? 17.4 : eave - 0.2, 0.05, BRICK);
      }
      if (detail > 1 && s < 0) for (const u of [-4, 0, 4]) flat(out, 'glass', F, u - 0.3, u + 0.3, 8.7, 9.2, 0.05, DARK);
    }
    if (s < 0 && detail > 1) for (const x of [-52.6, -45.4]) for (const e of [-1, 1]) barrackDormer(out, x, e, e > 0 ? r[3] : -r[1], 17.7, 1.38);
  }
  passage(out, detail);
}
const stack = (out, x, z, y, Y, detail) => {
  abox(out, 'trim', [x - 0.55, y, z - 0.95], [x + 0.55, Y, z + 0.95], BRICK, { bottom: false });
  if (detail === 3) abox(out, 'trim', [x - 0.68, Y - 0.45, z - 1.08], [x + 0.68, Y - 0.2, z + 1.08], BRICK);
};
function door(out, F, u, y, Y, detail) {
  flat(out, 'boards', F, u - 0.65, u + 0.65, y, Y, 0.07, RED);
  if (detail === 3) band(out, 'trim', F, hole(u, 0.65, y, Y, 0.2, 2), hole(u, 0.95, y, Y + 0.3, 0.2, 2), 0.1, BRICK);
}
/** A window with a brick surround and red shutters thrown open. */
function barrackWindow(out, F, u, low, top, half, rise, detail, shutters) {
  if (detail < 1) return;
  if (detail === 1) {
    flat(out, 'glass', F, u - half - (shutters ? 0.7 : 0), u + half + (shutters ? 0.7 : 0), low, top, 0.06, shutters ? rgb('7c4a42') : GLASS);
    return;
  }
  win(out, F, u, { low, top, half, rise, frame: 0.3, proud: 0.08, sill: false, bars: [1, 3], trim: BRICK, sash: shutters ? SASH : BRICK }, detail);
  if (shutters) for (const s of [-1, 1]) {
    const m = u + s * (half + 0.42);
    if (detail === 3) fbox(out, 'boards', F, m - 0.34, m + 0.34, low, top, 0.02, 0.14, RED);
    else flat(out, 'boards', F, m - 0.34, m + 0.34, low, top, 0.12, RED);
  }
}
function barrackDormer(out, x, side, edge = 7.6, eave = 15.5, k = 0.71) {
  const M = (u, y, v) => [u, y, v];
  dormer(out, M, x, [side * edge, eave, k, -side], { wall: 'rubble', tint: 'red', roof: SLATE }, 2);
}

/** The carved stone frontispiece round the passage, and the red bridge over the dry moat on the town side. */
function passage(out, detail) {
  for (const [F, s] of [[facade([0, 7.6], [1, 0]), 1], [facade([0, -7.6], [-1, 0]), -1]]) {
    if (detail < 1) return;
    fbox(out, 'trim', F, -2.6, 2.6, 7, 16.2, 0, 0.35, ASHLAR, {});
    fbox(out, 'trim', F, -2.9, 2.9, 16.2, 16.7, 0, 0.7, ASHLAR, { bottom: true });
    const o = hole(0, 1.3, 10.1, 13, 0.9, detail === 3 ? 8 : detail === 2 ? 4 : 1);
    pane(out, 'glass', F, o, 0.42, DARK);
    if (detail > 1) {
      flat(out, 'trim', F, -1.35, 1.35, 13.7, 15.7, 0.42, s > 0 ? rgb('8f959b') : RED);
      const crest = [[-1.9, 16.7], [-1.5, 17.6], [-0.7, 18.7], [0.7, 18.7], [1.5, 17.6], [1.9, 16.7]];
      fan(out, 'trim', crest.slice().reverse().map(([u, y]) => F.P(u, y, 0.35)), PALE);
      for (let i = 0; i + 1 < crest.length; i++) quad4(out, 'trim', F.P(...crest[i], -0.4), F.P(...crest[i + 1], -0.4), F.P(...crest[i + 1], 0.35), F.P(...crest[i], 0.35), ASHLAR);
      if (detail === 3) ball(out, 'trim', F.P(0, 17.6, 0.35), [0.7, 0.75, 0.3], 8, 4, ASHLAR);
      const C = facade([0, s * 2.9], [s, 0]);
      dial(out, C, 0, 21.1, 0.85, 0.06, detail, { face: rgb('2f4fa0'), gilt: GILT, slot: 'trim' });
    }
  }
  if (detail < 2) {
    if (detail === 1) abox(out, 'boards', [-2, 9.6, 7.8], [2, 10.1, 17], RED);
    return;
  }
  abox(out, 'boards', [-2, 9.7, 7.9], [2, 10.05, 18], RED);
  for (const s of [-1, 1]) {
    for (const h of [0.55, 1.1]) abox(out, 'boards', [s * 1.9 - 0.07, 10.05 + h - 0.09, 8], [s * 1.9 + 0.07, 10.05 + h + 0.06, 18], RED);
    for (let k = 0; k < 5; k++) abox(out, 'boards', [s * 1.9 - 0.13, 7, 8.4 + k * 2.3], [s * 1.9 + 0.13, 11.3, 8.66 + k * 2.3], RED);
  }
}

/** Palings, yard walls and garden beds: [kind, points of a line]. */
const FENCES = [
  ['w', [-69, -94], [-32, -94]], ['w', [-45, -76], [-45, -38]], ['w', [-21, -60], [-21, -39]], ['w', [-48, -60], [-5, -60]],
  ['w', [-50, -21], [-50, 3], [-76, 8]], ['w', [-50, 3], [-30, -0.5]], ['w', [-30, -12], [-30, 26], [-10, 26], [-10, -9]], ['w', [-30, 10], [-18, 10]], ['w', [-10, 13], [-3, 13]], ['w', [-96, -106], [-118, -118], [-118, -108], [-103, -80], [-95, -79]],
  ['w', [21, 0], [21, 25]], ['w', [21, 8.5], [62, 8.5]], ['w', [39.5, 8.5], [39.5, 25]], ['w', [62, -7], [62, 36], [44, 36]], ['w', [62.5, -84], [62.5, -61], [67.5, -61], [67.5, -38]], ['w', [64, -75], [83, -75]], ['w', [68, -48], [83, -48]], ['w', [92, -48], [92, -34]],
  ['s', [-45, 69], [-30, 57], [-14, 57.5]], ['s', [-6, 58], [5, 60], [-3, 93], [-22.5, 105]], ['s', [-11, 42], [-10, 57]],
  ['w', [-77, 146], [-56, 133], [-41, 148]],
];
const BEDS = [[24, 11, 37, 23], [42, 11, 59, 33], [66, -73, 82, -51]];

function yards(out, detail) {
  for (const [kind, ...line] of FENCES) if (detail > 1 || kind === 's') line.slice(1).forEach((q, i) => {
    const p = line[i],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = Math.max(1, Math.round(l / (detail > 2 ? 10 : 20)));
    const t = kind === 's' ? 0.45 : 0.08,
      h = kind === 's' ? 1.3 : 1.75,
      nx = ((q[1] - p[1]) / l) * t,
      nz = (-(q[0] - p[0]) / l) * t;
    for (let k = 0; k < n; k++) {
      const a = [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n],
        b = [p[0] + ((q[0] - p[0]) * (k + 1)) / n, p[1] + ((q[1] - p[1]) * (k + 1)) / n];
      const ya = ground(...a),
        yb = ground(...b);
      const slot = kind === 's' ? 'stone' : 'boards',
        c = kind === 's' ? RUBBLE : GREY;
      for (const s of [-1, 1]) face(out, slot, [[a[0] + s * nx, ya - 0.7, a[1] + s * nz], [b[0] + s * nx, yb - 0.7, b[1] + s * nz], [b[0] + s * nx, yb + h, b[1] + s * nz], [a[0] + s * nx, ya + h, a[1] + s * nz]], [s * nx, 0, s * nz], c);
      if (detail === 3 || kind === 's') face(out, slot, [[a[0] - nx, ya + h, a[1] - nz], [b[0] - nx, yb + h, b[1] - nz], [b[0] + nx, yb + h, b[1] + nz], [a[0] + nx, ya + h, a[1] + nz]], [0, 1, 0], c);
      if (detail === 3 && kind === 'w') for (let m = 0; m < 4; m++) {
        const e = (m + 0.5) / 4,
          x = a[0] + (b[0] - a[0]) * e,
          z = a[1] + (b[1] - a[1]) * e,
          y = ya + (yb - ya) * e;
        abox(out, 'boards', [x - 0.1, y - 0.5, z - 0.1], [x + 0.1, y + h + 0.15, z + 0.1], GREY, { bottom: false });
      }
    }
  });
  // Parterres: squares of earth and green round a path.
  for (const [x0, z0, x1, z1] of BEDS) {
    const size = [30, 30, 9, 4.5][detail],
      nx = Math.ceil((x1 - x0) / size),
      nz = Math.ceil((z1 - z0) / size);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const ax = x0 + ((x1 - x0) * i) / nx,
        az = z0 + ((z1 - z0) * j) / nz,
        w = (x1 - x0) / nx - 1,
        d = (z1 - z0) / nz - 1,
        y = ground(ax + w / 2, az + d / 2);
      abox(out, 'trim', [ax, y - 0.5, az], [ax + w, y + 0.28, az + d], (i + j) % 2 ? BED : LEAF, { bottom: false });
      if (detail === 3) for (let k = 0; k < 3; k++) lathe(out, 'trim', [ax + w * (0.2 + 0.3 * k), az + d / 2], [[y + 0.28, 0.35, 0.35], [y + 0.75 + 0.1 * ((i + k) % 3), 0.3, 0.3], [y + 0.95, 0, 0]], 5, LEAF);
    }
  }
}

function build(out, detail) {
  const step = [80, 40, 15, 10][detail];
  if (detail > 0) for (const [color, points] of GROUND) carpet(out, points, step, color);
  else for (const [color, points] of [[TURF, [[wallX(-95), -95], [112, -95], [112, 45], [118, 185], [64, 185], [4.8, 135.5], [wallX(43), 45]]], [GRAVEL, [[wallX(-123), -123], [112, -123], [112, -95], [wallX(-95), -95]]], [GRAVEL, [[112, -123], [232, -123], [232, -66], [170, -46], [112, -46]]]]) carpet(out, points, step, color);
  if (detail > 1) hem(out);
  if (detail > 1) {
    // The way up from the town to the guardhouse and the bridge.
    carpet(out, [[9, 45], [20, 45], [-6, 60], [-12, 57]], 10, GRAVEL, 0.05);
    carpet(out, [[-12, 57], [-6, 60], [-28, 88], [-33, 85]], 10, GRAVEL, 0.05);
  }
  kingsBastion(out, detail);
  dauphin(out, detail);
  curtains(out, detail);
  quay(out, detail);
  barracks(out, detail);
  for (const w of HOUSES) if (detail > 0 || (w.rect[2] - w.rect[0]) * (w.rect[3] - w.rect[1]) > 165) house(out, w, detail);
  for (const w of ELLS) ell(out, w, detail);
  for (const t of TURNED) if (detail > 0 || t.ell) {
    const g = placed(out, t.at, t.along);
    if (t.guard) guardhouse(g, detail);
    else if (t.house) house(g, { ...t.house, y: t.y, free: () => true }, detail);
    else ell(g, { ...t.ell, y: t.y, free: () => true }, detail);
  }
  if (detail < 1) return;
  // The dovecote in the governor's yard, the icehouse by the wall.
  const dove = placed(out, [-52.3, 135.3], [0.56, 0.83]);
  abox(dove, 'boards', [-1.7, 8, -1.7], [1.7, 12, 1.7], GREY);
  abox(dove, 'boards', [-2.1, 12, -2.1], [2.1, 14.6, 2.1], GREY);
  hip(dove, 'roof', [-2.5, -2.5, 2.5, 2.5], 14.5, [0, 0, 0, 0], 17.4, SHINGLE);
  lathe(out, 'roof', [-34, 14.5], [[5.5, 3.6, 3.6], [8, 3.6, 3.6], [8.02, 4, 4], [12, 0, 0]], detail > 1 ? 12 : 6, THATCH);
  yards(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: ['turf'] }), { over: OVER });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
