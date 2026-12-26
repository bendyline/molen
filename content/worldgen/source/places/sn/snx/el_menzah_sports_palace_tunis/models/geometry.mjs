/**
 * Palais des Sports d'El Menzah, Tunis: a shallow concrete dome whose shell comes down on 32
 * leaning legs, over a round glass wall, on a raised square podium.
 *
 * The podium and the circle of the legs' feet come from the map. The other radii and heights are
 * solved from two photographs together, with the mapped front edge of the podium as the scale.
 * +Z is the south front with the stairs; y = 0 is the ground there.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  shell: { slot: 'roof', graph: 'plaster_lime', roughness: 0.84, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'sports hall glazing and signs',
    roughness: 0.4,
    metallic: 0.03,
  },
};
const white = rgb('e4dfd2'),
  shellWhite = rgb('ebe6d9'),
  faded = rgb('dbd5c6'),
  edge = rgb('cfccc2'),
  soffit = rgb('b9b4a6'),
  floor = rgb('a9a194'),
  wall = rgb('c6c3b9'),
  glass = rgb('3a4c60'),
  dark = rgb('232c38'),
  mullion = rgb('c3c2b8'),
  blue = rgb('3f6fa8'),
  sign = rgb('1f4490'),
  gutter = rgb('5d5a52');

const BAYS = 32,
  STEP = (2 * Math.PI) / BAYS,
  /** Top of the podium and its edge band. */
  DECK = 3.6,
  BAND = 0.9,
  FOOTING = -2.6;
/** The shell is part of a sphere; heights are above the ground at the front. */
const R = 47.7,
  APEX = DECK + 22.3;
const shellY = (r) => APEX - R + Math.sqrt(R * R - r * r);
const FOOT = [39.8, DECK],
  KNEE = [37.4, DECK + 4.45],
  EAVE = 34.9,
  GLASS = 32.6;
/** Podium outline, counterclockwise from above, starting at the south-west corner. */
const [W, E0, E1, S0, N0, EB] = [-52.6, 46.8, 54.3, 45, -51.4, 11.9];
const polar = (r, a, y) => [r * Math.sin(a), y, r * Math.cos(a)];

/** A bar with a square section between two points, drawn on its four long sides. */
function rod(out, slot, a, b, w, color) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    flat = Math.hypot(d[0], d[2]) || 1e-9,
    side = Math.hypot(d[0], d[2]) < 1e-6 ? [w / 2, 0, 0] : [(-d[2] / flat) * (w / 2), 0, (d[0] / flat) * (w / 2)],
    up = Math.hypot(d[0], d[2]) < 1e-6 ? [0, 0, w / 2] : [0, w / 2, 0];
  const c = (p, s, u) => p.map((v, i) => v + s * side[i] + u * up[i]);
  const k = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < 4; i++) {
    const [s0, u0] = k[i],
      [s1, u1] = k[(i + 1) % 4];
    quad4(out, slot, c(a, s0, u0), c(a, s1, u1), c(b, s1, u1), c(b, s0, u0), color);
  }
}
function dome(out, level) {
  const per = [1, 1, 2, 4][level],
    n = level ? BAYS * per : 16,
    rows = [4, 5, 8, 11][level];
  // The edge hangs lower at the legs and arches up between them.
  const edgeR = (a) => {
    if (level < 2) return EAVE - 0.2;
    const t = Math.abs(((a / STEP + 1000) % 1) - 0.5) * 2;
    return EAVE + 0.1 - 0.5 * (1 - t ** 2.2);
  };
  const start = level ? 0 : STEP / 2;
  for (let i = 0; i < n; i++) {
    const a = start + (i * 2 * Math.PI) / n,
      b = start + ((i + 1) * 2 * Math.PI) / n;
    const [ra, rb] = [edgeR(a), edgeR(b)];
    for (let j = 0; j < rows; j++) {
      const f = (r, k) => r * Math.sin(((k / rows) * Math.PI) / 2) ** 0.9;
      const p = (t, r, k) => polar(f(r, k), t, shellY(f(r, k)));
      if (j) quad4(out, 'shell', p(a, ra, j + 1), p(b, rb, j + 1), p(b, rb, j), p(a, ra, j), shellWhite);
      else tri(out, 'shell', p(a, ra, 1), p(b, rb, 1), [0, APEX, 0], shellWhite);
    }
    // Thick edge and the soffit up to the glass wall.
    const low = (t, r) => polar(r - 0.45, t, shellY(r) - 0.5);
    quad4(out, 'shell', low(a, ra), low(b, rb), polar(rb, b, shellY(rb)), polar(ra, a, shellY(ra)), white);
    if (level) quad4(out, 'shell', polar(GLASS - 0.1, a, DECK + 7.6), polar(GLASS - 0.1, b, DECK + 7.6), low(b, rb), low(a, ra), soffit);
    if (level < 2) continue;
    // Rain gutter, a dark line round the shell above the edge.
    const g = (t, r) => polar(r + 0.04, t, shellY(r) + 0.05);
    quad4(out, 'rail', g(a, 33.35), g(b, 33.35), g(b, 33.2), g(a, 33.2), gutter);
  }
  if (level < 2) return;
  // Weathered fields where the ribs of the shell show through.
  for (let i = 0; i < BAYS; i++)
    for (const [r0, r1] of [[7.5, 10.5], [12.5, 16], [18.5, 22]]) {
      const a = (i + 0.2) * STEP,
        b = (i + 0.8) * STEP,
        p = (r, t) => polar(r + 0.01, t, shellY(r) + 0.05);
      quad4(out, 'shell', p(r1, a), p(r1, b), p(r0, b), p(r0, a), faded);
    }
  // Small vents round the crown and the lightning rod.
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3,
      c = polar(2.3, a, shellY(2.3) - 0.05),
      q = [[-0.55, -0.55], [0.55, -0.55], [0.55, 0.55], [-0.55, 0.55]].map(([x, z]) => [c[0] + x, c[1], c[2] + z]);
    for (let j = 0; j < 4; j++) tri(out, 'shell', q[(j + 1) % 4], q[j], [c[0], c[1] + 0.75, c[2]], faded);
  }
  rod(out, 'rail', [0, APEX, 0], [0, APEX + 1.6, 0], 0.08, gutter);
}
function legs(out, level) {
  const half = 0.32;
  // Outline of a leg in its own plane as distance from the middle and height.
  const outer = [[FOOT[0] + 0.05, FOOT[1] - 0.1], KNEE, [EAVE + 0.05, shellY(EAVE) - 0.15]],
    inner = [[FOOT[0] - 1.5, FOOT[1] - 0.1], [KNEE[0] - 1.25, KNEE[1] - 0.55], [EAVE - 1.15, shellY(EAVE) - 0.75]];
  for (let i = 0; i < BAYS; i++) {
    const a = (i + 0.5) * STEP,
      P = ([r, y], s) => [r * Math.sin(a) + s * half * Math.cos(a), y, r * Math.cos(a) - s * half * Math.sin(a)];
    if (!level) {
      if (i % 2) continue;
      const w = 2.2;
      const Q = ([r, y], s) => [r * Math.sin(a) + s * half * w * Math.cos(a), y, r * Math.cos(a) - s * half * w * Math.sin(a)];
      quad4(out, 'concrete', Q(outer[0], -1), Q(outer[0], 1), Q(outer[2], 1), Q(outer[2], -1), white);
      quad4(out, 'concrete', Q(outer[0], 1), Q(outer[0], -1), Q(outer[2], -1), Q(outer[2], 1), white);
      continue;
    }
    for (let k = 0; k < 2; k++) {
      quad4(out, 'concrete', P(outer[k], -1), P(outer[k], 1), P(outer[k + 1], 1), P(outer[k + 1], -1), white);
      quad4(out, 'concrete', P(outer[k], 1), P(inner[k], 1), P(inner[k + 1], 1), P(outer[k + 1], 1), white);
      quad4(out, 'concrete', P(inner[k], -1), P(outer[k], -1), P(outer[k + 1], -1), P(inner[k + 1], -1), white);
      if (level > 1) quad4(out, 'concrete', P(inner[k], 1), P(inner[k], -1), P(inner[k + 1], -1), P(inner[k + 1], 1), white);
    }
    if (level < 2) continue;
    // Haunched beam from the knee back to the glass wall.
    const y = KNEE[1],
      beam = [[GLASS + 0.02, y - 0.75], [35.2, y - 0.62], [36.35, y - 1.15], [37, y - 0.05], [36.4, y + 0.08], [GLASS + 0.02, y - 0.1]];
    for (const part of [[0, 1, 4, 5], [1, 2, 3, 4]]) {
      fan(out, 'concrete', part.map((q) => P(beam[q], 0.8)), white);
      fan(out, 'concrete', [...part].reverse().map((q) => P(beam[q], -0.8)), white);
    }
    for (const k of [0, 1, 4]) quad4(out, 'concrete', P(beam[k], 0.8), P(beam[k], -0.8), P(beam[k + 1], -0.8), P(beam[k + 1], 0.8), k < 2 ? soffit : white);
  }
  // Ring that ties the knees together, straight between the legs.
  const [y0, y1] = [KNEE[1] - 0.22, KNEE[1] + 0.28],
    [r0, r1] = [KNEE[0] - 0.55, KNEE[0] + 0.12];
  for (let i = 0; i < BAYS; i++) {
    const a = (i - 0.5) * STEP,
      b = (i + 0.5) * STEP;
    if (!level && i % 2) continue;
    const c = level ? b : (i + 1.5) * STEP,
      p = (r, t, y) => polar(r, t, y);
    quad4(out, 'concrete', p(r1, a, y0), p(r1, c, y0), p(r1, c, y1), p(r1, a, y1), white);
    if (!level) continue;
    quad4(out, 'concrete', p(r1, a, y1), p(r1, b, y1), p(r0, b, y1), p(r0, a, y1), white);
    quad4(out, 'concrete', p(r0, a, y0), p(r0, b, y0), p(r1, b, y0), p(r1, a, y0), soffit);
    if (level > 1) quad4(out, 'concrete', p(r0, b, y0), p(r0, a, y0), p(r0, a, y1), p(r0, b, y1), white);
  }
}
function glazing(out, level) {
  const n = level ? BAYS : 16,
    top = DECK + 7.7;
  for (let i = 0; i < n; i++) {
    const a = ((i - 0.5) * 2 * Math.PI) / n,
      b = ((i + 0.5) * 2 * Math.PI) / n,
      p = polar(GLASS, a, 0),
      q = polar(GLASS, b, 0),
      F = facade([p[0], p[2]], [q[0] - p[0], q[2] - p[2]]),
      l = Math.hypot(q[0] - p[0], q[2] - p[2]);
    quad4(out, 'glass', F.P(0, DECK, 0), F.P(l, DECK, 0), F.P(l, top, 0), F.P(0, top, 0), glass);
    if (level < 2) {
      if (level) quad4(out, 'rail', F.P(0, DECK + 2.1, 0.05), F.P(l, DECK + 2.1, 0.05), F.P(l, DECK + 2.35, 0.05), F.P(0, DECK + 2.35, 0.05), mullion);
      continue;
    }
    const strip = (u0, u1, y0, y1, d, color = mullion) => {
      quad4(out, 'rail', F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
      if (level < 3) return;
      if (u1 - u0 > y1 - y0) quad4(out, 'rail', F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
      else for (const [u, s] of [[u0, 1], [u1, -1]]) quad4(out, 'rail', F.P(u, y0, s > 0 ? 0 : d), F.P(u, y0, s > 0 ? d : 0), F.P(u, y1, s > 0 ? d : 0), F.P(u, y1, s > 0 ? 0 : d), color);
    };
    for (const h of level > 2 ? [0.05, 1.05, 2.15, 3.45, 5, 6.2] : [0.05, 2.15, 5]) strip(0, l, DECK + h, DECK + h + 0.12, 0.09);
    for (const u of level > 2 ? [0, 0.25, 0.5, 0.75] : [0, 0.5]) strip(u * l, u * l + 0.13, DECK, top, 0.12);
    if (level > 2) for (const u of [0.125, 0.625]) strip(u * l, u * l + 0.06, DECK + 2.15, DECK + 3.45, 0.07);
    // Pale blinds behind the upper panes away from the front.
    if (i > 2 && i < BAYS - 2 && i % 8 !== 0)
      quad4(out, 'glass', F.P(0.15, DECK + 5.1, 0.04), F.P(l, DECK + 5.1, 0.04), F.P(l, top, 0.04), F.P(0.15, top, 0.04), rgb('97a09f'));
    if (i) continue;
    // Entrance of the stand of honour and its signs.
    const m = l / 2;
    for (const u of [m - 0.95, m + 0.05]) quad4(out, 'glass', F.P(u, DECK, 0.14), F.P(u + 0.9, DECK, 0.14), F.P(u + 0.9, DECK + 2.1, 0.14), F.P(u, DECK + 2.1, 0.14), dark);
    fbox(out, 'glass', F, m - 0.8, m + 0.8, DECK + 2.35, DECK + 3, 0.1, 0.2, sign);
  }
  if (level < 2) return;
  const F = facade([-2.65, KNEE[0] + 0.2], [1, 0]);
  fbox(out, 'glass', F, 0, 5.3, KNEE[1] - 0.45, KNEE[1] + 0.5, -0.05, 0.12, sign, { bottom: true });
  quad4(out, 'glass', F.P(1.35, KNEE[1] - 0.32, 0.14), F.P(4, KNEE[1] - 0.32, 0.14), F.P(4, KNEE[1] - 0.12, 0.14), F.P(1.35, KNEE[1] - 0.12, 0.14), rgb('dfe4ea'));
  quad4(out, 'glass', F.P(0.7, KNEE[1] + 0.05, 0.14), F.P(4.4, KNEE[1] + 0.05, 0.14), F.P(4.4, KNEE[1] + 0.33, 0.14), F.P(0.7, KNEE[1] + 0.33, 0.14), rgb('dfe4ea'));
}

/** Blue railing with four rails from a to b, given as [x, y, z] at floor level. */
function railing(out, a, b, level) {
  if (level < 2) return;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    n = Math.max(1, Math.round(l / (level > 2 ? 2.6 : 5.2)));
  const lift = (p, h) => [p[0], p[1] + h, p[2]];
  for (const h of level > 2 ? [0.25, 0.47, 0.69, 0.9] : [0.45, 0.9]) rod(out, 'rail', lift(a, h), lift(b, h), 0.05, blue);
  for (let i = 0; i <= n; i++) {
    const p = a.map((v, k) => v + ((b[k] - v) * i) / n);
    rod(out, 'rail', p, lift(p, 0.95), 0.08, blue);
  }
}
/** Broad steps from the deck at z0 down to the ground at z1. */
function flight(out, x0, x1, z0, z1, level, { risers = 22, solid = true, rails = true } = {}) {
  const n = level > 2 ? risers : level > 1 ? Math.round(risers / 2) : 1,
    s = Math.sign(z1 - z0);
  const profile = [];
  for (let i = 0; i < n; i++) {
    const y1 = DECK * (1 - i / n),
      y0 = DECK * (1 - (i + 1) / n),
      za = z0 + ((z1 - z0) * i) / n,
      zb = z0 + ((z1 - z0) * (i + 1)) / n;
    if (level < 2) {
      quad4(out, 'paving', [x0, y0, zb], [x1, y0, zb], [x1, y1, za], [x0, y1, za], floor);
      profile.push([za, y1], [zb, y0]);
      continue;
    }
    // Riser at the top of every step, then its tread.
    quad4(out, 'paving', [x0, y0, za], [x1, y0, za], [x1, y1, za], [x0, y1, za], edge);
    quad4(out, 'paving', [x0, y0, zb], [x1, y0, zb], [x1, y0, za], [x0, y0, za], i % 2 ? floor : rgb('b3ab9e'));
  }
  // Closed cheeks a hand higher than the steps.
  for (const [x, w] of [[x0, 0.3], [x1 - 0.3, 0.3]]) {
    const lo = solid ? FOOTING : -0.6,
      h = level > 1 ? 0.12 : 0.02;
    const side = [[z0, lo], [z1, lo], [z1, h], [z0, DECK + h]];
    fan(out, 'concrete', side.map(([z, y]) => [x, y, z]), edge);
    fan(out, 'concrete', side.map(([z, y]) => [x + w, y, z]), edge);
    quad4(out, 'concrete', [x, h, z1], [x + w, h, z1], [x + w, DECK + h, z0], [x, DECK + h, z0], edge);
    quad4(out, 'concrete', [x, lo, z1], [x + w, lo, z1], [x + w, h, z1], [x, h, z1], edge);
    if (rails) railing(out, [x + w / 2, DECK + h, z0 + s * 0.05], [x + w / 2, h, z1 - s * 0.1], level);
  }
}
function podium(out, level) {
  const deck = (x0, x1, z0, z1) => quad4(out, 'paving', [x0, DECK, z1], [x1, DECK, z1], [x1, DECK, z0], [x0, DECK, z0], floor);
  deck(W, E0, N0, S0);
  deck(E0, E1, EB, S0);
  const loop = [[W, S0], [E1, S0], [E1, EB], [E0, EB], [E0, N0], [W, N0]];
  const inset = 2.3;
  for (let i = 0; i < loop.length; i++) {
    const [a, b] = [loop[i], loop[(i + 1) % loop.length]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const west = i === 5;
    if (west) {
      quad4(out, 'concrete', F.P(0, FOOTING, 0), F.P(l, FOOTING, 0), F.P(l, DECK, 0), F.P(0, DECK, 0), edge);
      continue;
    }
    quad4(out, 'concrete', F.P(0, DECK - BAND, 0), F.P(l, DECK - BAND, 0), F.P(l, DECK, 0), F.P(0, DECK, 0), edge);
    // Soffit, then the recessed ground floor.
    const back = -inset,
      u0 = i === 3 ? 0 : 0.01;
    quad4(out, 'concrete', F.P(u0, DECK - BAND, back), F.P(l, DECK - BAND, back), F.P(l, DECK - BAND, 0), F.P(u0, DECK - BAND, 0), soffit);
    if (level) {
      quad4(out, 'concrete', F.P(0, FOOTING, back), F.P(l, FOOTING, back), F.P(l, 0.5, back), F.P(0, 0.5, back), wall);
      quad4(out, 'glass', F.P(0, 0.5, back), F.P(l, 0.5, back), F.P(l, DECK - BAND, back), F.P(0, DECK - BAND, back), dark);
      // The ends of the recess are closed by cross walls.
      const ends = i === 0 ? [l] : i === 4 ? [0] : [0, l];
      for (const u of ends) quad4(out, 'concrete', F.P(u, FOOTING, back), F.P(u, FOOTING, 0), F.P(u, DECK - BAND, 0), F.P(u, DECK - BAND, back), wall);
    } else quad4(out, 'glass', F.P(0, FOOTING, back), F.P(l, FOOTING, back), F.P(l, DECK - BAND, back), F.P(0, DECK - BAND, back), dark);
    if (!level) continue;
    const mid = i === 0 ? -a[0] : l / 2,
      pitch = level > 1 ? 8 : 16;
    for (let k = -8; k < 8; k++) {
      const u = mid + (k + 0.5) * pitch;
      if (u < 0.6 || u > l - 0.6) continue;
      fbox(out, 'concrete', F, u - 0.38, u + 0.38, FOOTING, DECK - BAND, level > 1 ? -1.1 : -0.9, -0.35, white);
      if (level < 2) continue;
      // Mullions and a transom in the bay beside the pier.
      for (let m = 1; m < 4; m++) {
        const v = u + (m * pitch) / 4;
        if (v < l - 0.3) quad4(out, 'rail', F.P(v - 0.05, 0.5, back + 0.05), F.P(v + 0.05, 0.5, back + 0.05), F.P(v + 0.05, DECK - BAND, back + 0.05), F.P(v - 0.05, DECK - BAND, back + 0.05), mullion);
      }
    }
    if (level > 1) quad4(out, 'rail', F.P(0, 2.05, back + 0.06), F.P(l, 2.05, back + 0.06), F.P(l, 2.15, back + 0.06), F.P(0, 2.15, back + 0.06), mullion);
    if (i === 0 && level > 1) {
      // Glazed doors on both sides of the stairs.
      for (const x of [-2.9, 2.9]) {
        quad4(out, 'concrete', F.P(mid + x - 1.1, 0, back + 0.08), F.P(mid + x + 1.1, 0, back + 0.08), F.P(mid + x + 1.1, 2.3, back + 0.08), F.P(mid + x - 1.1, 2.3, back + 0.08), mullion);
        for (const u of [-0.95, 0.07]) quad4(out, 'glass', F.P(mid + x + u, 0.1, back + 0.12), F.P(mid + x + u + 0.88, 0.1, back + 0.12), F.P(mid + x + u + 0.88, 2.1, back + 0.12), F.P(mid + x + u, 2.1, back + 0.12), dark);
      }
    }
  }
  const [WX, EX] = [-42.8, 40.7];
  // Stairs of honour, then the broad stepped ramps at the corners.
  flight(out, -1.7, 1.7, S0, S0 + 5.6, level, { risers: 22, solid: false });
  if (level < 2) quad4(out, 'concrete', [-1.7, -0.6, S0 + 5.6], [1.7, -0.6, S0 + 5.6], [1.7, 0, S0 + 5.6], [-1.7, 0, S0 + 5.6], edge);
  flight(out, W, WX, S0, 63, level);
  flight(out, W, WX, N0, -68.8, level);
  flight(out, EX, E0, N0, -79, level);
  const y = DECK,
    d = 0.15;
  const run = (a, b) => railing(out, [a[0], y, a[1]], [b[0], y, b[1]], level);
  run([WX, S0 - d], [-1.7, S0 - d]);
  run([1.7, S0 - d], [E1 - d, S0 - d]);
  run([E1 - d, S0 - d], [E1 - d, EB + d]);
  run([E1 - d, EB + d], [E0 - d, EB + d]);
  run([E0 - d, EB + d], [E0 - d, N0]);
  run([EX, N0 + d], [WX, N0 + d]);
}
function build(out, level) {
  podium(out, level);
  glazing(out, level);
  legs(out, level);
  dome(out, level);
}
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 40000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 15900 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 3950 });
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 990 });
