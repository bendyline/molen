/**
 * Bangladesh National Museum, Shahbagh, Dhaka (Syed Mainul Hossain, opened 1983): four ranges of galleries round a court, each
 * roofed by thirteen concrete barrel vaults that end in shell hoods over the blank outer walls; an arcade of square piers below,
 * a tower with hollowed slab tops in every corner, a flat-roofed core in the court and a thin lattice mast on its roof.
 *
 * Frame: metres, Y=0 the paving of the arcade, +Z the front to the garden and Shahbagh road (east), +X north. Plan from the
 * mapped outlines; heights solved from an aerial picture, a front view and a corner view through the mapped corners.
 */
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { TAU, SIDES, block, face, faces, flat, lid, looking, mix, mould, offset, outOf, pick, range, rect, rod, span, stairs, strip, stud, turn, wall } from './parts.mjs';

const WALL = rgb('ebd7bd'),
  PIER = rgb('edd9c1'),
  PINK = rgb('dfbbab'),
  LINE = rgb('cfb8a1'),
  VAULT = rgb('b9a994'),
  HOOD = rgb('cfbda5'),
  SOFFIT = rgb('cdbba6'),
  ROOF = rgb('dccbb1'),
  DUSTY = rgb('d3c4ab'),
  GLASS = rgb('2f3536'),
  BAR = rgb('59605e'),
  SLOT = rgb('3a3230'),
  GREY = rgb('77705f'),
  PAVE = rgb('8f746b'),
  STEP = rgb('b8a797'),
  SIGN = rgb('9a5254'),
  DECK = rgb('6f6259'),
  RUST = rgb('a8603a'),
  YELLOW = rgb('dcc27c'),
  MAST = rgb('a5675a');

const SPRING = 18.75; // sill of the half-round windows and foot of the vaults
const CROWN = 21.05; // top of the vaults
const BEAM = 9.4; // underside of the upper storeys
const BACK = 5.1; // depth of the arcade
const LOW = -0.6; // the drive round the building

/** The four ranges: outer face, court face, how far out each stands, bay width, end wall. `court`: bays seen from the court. */
const RANGES = [
  { F: looking.front(0), G: looking.back(0), at: 48.6, inner: 30.06, bay: 4.5, end: 29.5, hidden: 11, front: true, windows: true },
  { F: looking.back(0), G: looking.front(0), at: 48.6, inner: 30.06, bay: 4.5, end: 29.5, hidden: 7, windows: true },
  { F: looking.left(0), G: looking.right(0), at: 47.7, inner: 29.65, bay: 4.63, end: 30.3, hidden: 0 },
  { F: looking.right(0), G: looking.left(0), at: 47.7, inner: 29.65, bay: 4.63, end: 30.3, hidden: 0 },
];

/** A long opening with rounded ends: dark pane, or a hole with reveals and rounded corners. */
function slot(out, F, u, half, low, high, d, detail, color = WALL) {
  if (detail < 3) return flat(out, 'dark', F, u - half, u + half, low, high, d + 0.02, SLOT);
  flat(out, 'dark', F, u - half, u + half, low, high, d - 0.3, SLOT);
  flatReveal(out, F, u - half, u + half, low, high, d - 0.3, d);
  const r = (high - low) * 0.42;
  for (const s of SIDES) for (const [y, k] of [[low, 1], [high, -1]]) {
    const c = u + s * half;
    const tip = F.P(c - s * r * 0.3, y + k * r * 0.3, d);
    face(out, 'wall', [F.P(c, y, d), F.P(c - s * r, y, d), tip], outOf(F), color);
    face(out, 'wall', [F.P(c, y, d), tip, F.P(c, y + k * r, d)], outOf(F), color);
  }
}
/** The four sides of a rectangular hole from depth d0 out to d1. */
function flatReveal(out, F, a, b, y, Y, d0, d1, color = SOFFIT) {
  const P = F.P;
  quad4(out, 'wall', P(a, y, d1), P(b, y, d1), P(b, y, d0), P(a, y, d0), color);
  quad4(out, 'wall', P(a, Y, d0), P(b, Y, d0), P(b, Y, d1), P(a, Y, d1), color);
  quad4(out, 'wall', P(a, y, d1), P(a, y, d0), P(a, Y, d0), P(a, Y, d1), color);
  quad4(out, 'wall', P(b, y, d0), P(b, y, d1), P(b, Y, d1), P(b, Y, d0), color);
}
/** An upright window: a dark pane, or a hole with reveals on the closest level. The wall itself is pierced by its caller. */
function light(out, F, u, half, low, high, d, detail, deep = 0.25) {
  if (detail < 3) return flat(out, 'dark', F, u - half, u + half, low, high, d + 0.02, GLASS);
  flat(out, 'dark', F, u - half, u + half, low, high, d - deep, GLASS);
  flatReveal(out, F, u - half, u + half, low, high, d - deep, d);
}
const hole = (u, half, low, high) => ({ u, half, low, spring: high, kind: 'flat' });

/** One vault from the court face to the outer wall, with its hood, half-round window and the circle drawn round it. */
function vault(out, R, c, detail, covered) {
  const { F, G, at, inner, bay } = R,
    n = pick(detail, 3, 4, 10, 22),
    h = bay / 2,
    arc = (w, rise, d, y0 = SPRING) => range(n + 1).map((i) => { const t = Math.PI * (1 - i / n); return [c + w * Math.cos(t), y0 + rise * Math.sin(t), at + d(Math.sin(t))]; });
  const sweep = (a, b, own, color) => range(n).forEach((i) => {
    const pts = [a[i], a[i + 1], b[i + 1], b[i]].filter((p, k, all) => all.findIndex((o) => Math.hypot(o[0] - p[0], o[1] - p[1], o[2] - p[2]) < 1e-4) === k).map((p) => F.P(...p));
    if (pts.length === 4) quad4(out, own, ...pts, color);
    else tri(out, own, ...pts, color);
  });
  const crown = CROWN - SPRING,
    joint = detail > 0 ? -0.7 : 0,
    reach = (d) => (s) => d * s,
    glass = arc(h * 0.94, 1.95, () => (detail > 0 ? -0.25 : 0.02));
  sweep(arc(h, crown, detail > 0 ? () => joint : reach(1.7)), arc(h, crown, () => inner - at), 'roof', VAULT);
  face(out, 'dark', glass.map((p) => F.P(...p)), outOf(F), GLASS);
  if (detail > 0) {
    // The hood: a thin shell that swells a little over the vault and dips forward to its lip, 2.6 m before the wall.
    const rim = arc(h, 1.45, reach(2.6)),
      lip = arc(h * 0.95, 1.37, reach(2.58)),
      back = arc(h, detail > 1 ? 2.55 : crown, () => joint),
      rows = detail > 2 ? [[2.1, 1.88], [1.5, 2.22], [0.8, 2.45], [0.1, 2.54]] : [[1.2, 2.33]],
      shell = [rim, ...rows.map(([p, y]) => arc(h, y, reach(p))), back];
    for (let k = 0; k + 1 < shell.length; k++) sweep(shell[k], shell[k + 1], 'roof', HOOD);
    if (detail > 1) sweep(back, arc(h, crown, () => joint), 'roof', HOOD);
    if (detail > 1) sweep(lip, rim, 'wall', PIER);
    sweep(glass, lip, 'wall', SOFFIT);
    quad4(out, 'wall', F.P(c - h, SPRING, at), F.P(c + h, SPRING, at), F.P(c + h, SPRING, at - 0.25), F.P(c - h, SPRING, at - 0.25), WALL);
    if (detail > 1) {
      // The lower half of the circle, a raised line on the wall.
      const m = pick(detail, 0, 0, 6, 14),
        ring = (r) => range(m + 1).map((i) => { const t = Math.PI * (1 + i / m); return [c + r * Math.cos(t), SPRING + r * Math.sin(t)]; });
      const [a, b] = [ring(h * 0.92), ring(h * 0.92 - 0.1)];
      strip(out, 'trim', F, b, a, at + 0.05, at + 0.05, LINE);
      if (detail > 2) strip(out, 'trim', F, a, a.map(([u, y]) => [u, y]), at + 0.05, at, LINE);
    }
    if (detail > 2) {
      for (const u of [-1.05, -0.35, 0.35, 1.05]) flat(out, 'trim', F, c + u - 0.03, c + u + 0.03, SPRING, SPRING + 1.9 * Math.sqrt(1 - (u / 2.2) * (u / 2.2)), at - 0.22, BAR);
      flat(out, 'trim', F, c - 1.75, c + 1.75, SPRING + 0.95, SPRING + 1.01, at - 0.21, BAR);
    }
  }
  if (covered) return;
  // The court end is closed by a flush half-round wall.
  const end = arc(h, crown, () => 0).map(([u, y]) => G.P(-u, y, -inner));
  face(out, 'wall', end, outOf(G), PINK);
  if (detail > 2) {
    const [a, b] = [arc(h, crown, () => 0), arc(h - 0.16, crown - 0.16, () => 0)];
    for (const i of range(n)) face(out, 'trim', [G.P(-a[i][0], a[i][1], -inner + 0.06), G.P(-a[i + 1][0], a[i + 1][1], -inner + 0.06), G.P(-b[i + 1][0], b[i + 1][1], -inner + 0.06), G.P(-b[i][0], b[i][1], -inner + 0.06)], outOf(G), LINE);
  }
}

/** One range: vaults, blank upper wall, arcade with its back wall, end walls and court face. */
function galleries(out, R, detail) {
  const { F, G, at, inner, bay } = R,
    end = detail > 0 ? R.end : 6.5 * bay,
    centres = range(13).map((i) => (i - 6) * bay),
    lines = range(14).map((i) => (i - 6.5) * bay),
    ceiling = detail > 1 ? 10.2 : BEAM,
    wide = bay / 2;
  const gate = (c) => R.front && Math.abs(c) < bay * 1.4;
  for (const c of centres) vault(out, R, c, detail, Math.abs(c) + wide - 0.3 < R.hidden);
  // Upper storeys, blank but for a slot in each bay.
  const slots = centres.map((c) => hole(c, wide - 0.42, 10.7, 11.16));
  if (detail > 2) wall(out, 'wall', F, -end, end, BEAM, SPRING, slots, WALL, { d: at });
  else flat(out, 'wall', F, -end, end, BEAM, SPRING, at, WALL);
  if (detail > 0) for (const c of centres) slot(out, F, c, wide - 0.42, 10.7, 11.16, at, detail);
  else flat(out, 'dark', F, -end + 0.6, end - 0.6, 10.7, 11.16, at + 0.02, SLOT);
  // Arcade: ceiling, front beam, back wall, piers.
  const d = at - BACK;
  quad4(out, 'wall', F.P(-end, ceiling, d), F.P(end, ceiling, d), F.P(end, ceiling, at - (detail > 1 ? 0.5 : 0)), F.P(-end, ceiling, at - (detail > 1 ? 0.5 : 0)), SOFFIT);
  if (detail > 1) {
    quad4(out, 'wall', F.P(-end, BEAM, at - 0.5), F.P(end, BEAM, at - 0.5), F.P(end, BEAM, at), F.P(-end, BEAM, at), SOFFIT);
    flat(out, 'wall', G, -end, end, BEAM, ceiling, 0.5 - at, SOFFIT);
  }
  const tall = [],
    long = [];
  for (const c of centres) {
    long.push(hole(c, wide - 0.17, 6.2, 6.68), hole(c, wide - 0.17, 9.3, 9.95));
    if (!gate(c)) for (const i of range(4)) tall.push(hole(c + (i - 1.5) * (bay / 4), 0.26, 1.3, 3.7));
  }
  if (detail > 2) {
    wall(out, 'wall', F, -end, end, -0.1, 5.5, [...tall, ...(R.front ? [hole(0, 6.4, -0.1, 3.9)] : [])], WALL, { d });
    wall(out, 'wall', F, -end, end, 5.5, ceiling, long, WALL, { d });
  } else flat(out, 'wall', F, -end, end, -0.1, ceiling, d, WALL);
  if (detail === 0) flat(out, 'dark', F, -end, end, 6.2, 6.68, d + 0.02, SLOT);
  else {
    for (const s of long) if (detail > 1 || s.low < 7) slot(out, F, s.u, s.half, s.low, s.spring, d, detail);
    if (detail > 1) for (const s of tall) light(out, F, s.u, s.half, s.low, s.spring, d, detail);
    else for (const c of centres) if (!gate(c)) flat(out, 'dark', F, c - wide + 0.3, c + wide - 0.3, 1.3, 3.7, d + 0.02, SOFFIT);
  }
  for (const u of lines) {
    if (detail === 0) continue;
    // The four piers under the entrance canopy are faced with orange-brown panels.
    const clad = R.front && Math.abs(u) < 7 ? 4.25 : -0.1;
    stud(out, 'wall', F, u - 0.4, u + 0.4, clad, BEAM, at - 0.8, at + 0.08, PIER, { top: detail > 1 });
    if (clad > 0) block(out, 'gold', u - 0.45, at - 0.85, u + 0.45, at + 0.13, -0.1, clad, RUST, { top: false });
    if (detail > 1) {
      flat(out, 'wall', G, -u - 0.4, -u + 0.4, clad, BEAM, 0.8 - at, PIER);
      stud(out, 'wall', F, u - 0.25, u + 0.25, BEAM, SPRING, at, at + 0.08, PIER, { top: true });
    }
    if (detail > 2) {
      stud(out, 'trim', F, u - 0.06, u + 0.06, clad > 0 ? 5.6 : 0, SPRING - 0.1, at + 0.08, at + 0.18, LINE, { top: true });
      // Cross beam under the ceiling.
      for (const [H, k] of [[1, 1], [-1, -1]]) face(out, 'wall', [F.P(u + 0.2 * k, BEAM + 0.1, d), F.P(u + 0.2 * k, BEAM + 0.1, at - 0.5), F.P(u + 0.2 * k, ceiling, at - 0.5), F.P(u + 0.2 * k, ceiling, d)], [F.along[0] * H, 0, F.along[1] * H], SOFFIT);
      face(out, 'wall', [F.P(u - 0.2, BEAM + 0.1, d), F.P(u + 0.2, BEAM + 0.1, d), F.P(u + 0.2, BEAM + 0.1, at - 0.5), F.P(u - 0.2, BEAM + 0.1, at - 0.5)], [0, -1, 0], SOFFIT);
    }
  }
  // End walls: open under the beam in front of the arcade's back wall, rising a little past the foot of the last vault.
  for (const s of SIDES) {
    const E = s * end,
      side = [F.along[0] * s, 0, F.along[1] * s],
      inside = side.map((v) => -v),
      head = detail > 0 ? 20 : SPRING,
      e = R.at === 48.6 ? 42 : 38.8;
    face(out, 'wall', [F.P(E, BEAM, e), F.P(E, BEAM, at), F.P(E, head, at), F.P(E, head, e)], side, WALL);
    face(out, 'wall', [F.P(E, -0.1, e), F.P(E, -0.1, d), F.P(E, BEAM, d), F.P(E, BEAM, e)], side, WALL);
    if (detail === 0) continue;
    const I = s * 6.5 * bay;
    face(out, 'wall', [F.P(I, SPRING, e), F.P(I, SPRING, at), F.P(I, 20, at), F.P(I, 20, e)], inside, WALL);
    face(out, 'wall', [F.P(E, 20, e), F.P(E, 20, at), F.P(I, 20, at), F.P(I, 20, e)], [0, 1, 0], ROOF);
    flat(out, 'wall', F, ...span(E, I), SPRING, 20, at, WALL);
    if (detail > 1) face(out, 'wall', [F.P(E, BEAM, d), F.P(E, BEAM, at - 0.5), F.P(E, ceiling, at - 0.5), F.P(E, ceiling, d)], inside, SOFFIT);
  }
  // Court face.
  const put = (a, b, holes) => {
    if (detail < 3 || !holes.length) return flat(out, 'wall', G, a, b, -0.1, SPRING, -inner, PINK);
    for (const [y, Y] of [[-0.1, 16.2], [16.2, 18.1], [18.1, SPRING]]) wall(out, 'wall', G, a, b, y, Y, holes.filter((q) => q.low > y && q.low < Y), PINK, { d: -inner });
  };
  const seen = centres.filter((c) => Math.abs(c) + wide - 0.3 >= R.hidden),
    rows = [];
  if (R.windows) for (const c of seen) {
    for (const [y, Y] of [[18.25, 18.6], [15.5, 15.95], [13.95, 14.4]]) rows.push({ ...hole(c, wide - 0.2, y, Y), long: true });
    for (const i of range(4)) rows.push(hole(c + (i - 1.5) * (bay / 4), 0.27, 16.5, 18));
  }
  const w = inner === 30.06 ? 29.65 : 30.06;
  if (R.hidden) for (const s of SIDES) put(...span(s * (R.hidden - 0.4), s * w), rows.filter((r) => r.u * s > 0));
  else put(-w, w, []);
  if (detail > 1) for (const r of rows) r.long ? slot(out, G, r.u, r.half, r.low, r.spring, -inner, detail, PINK) : light(out, G, r.u, r.half, r.low, r.spring, -inner, detail);
  else if (R.windows && detail > 0) for (const s of SIDES) flat(out, 'dark', G, ...span(s * (R.hidden + 0.6), s * (w - 0.5)), 16.5, 18, 0.02 - inner, SOFFIT);
  if (detail > 1 && !R.windows) {
    stud(out, 'trim', G, -w, w, SPRING - 0.3, SPRING - 0.05, -inner, 0.15 - inner, LINE, { bottom: true });
    for (const u of lines.slice(1, -1)) flat(out, 'trim', G, u - 0.07, u + 0.07, 0, SPRING - 0.3, 0.04 - inner, LINE);
  }
}

/** A corner tower: a plain shaft whose two outer walls run up into slabs with hollowed tops, and a strip of windows between them. */
function tower(out, sx, sz, detail) {
  const q = sx * sz,
    [Z, Zi] = sz > 0 ? [looking.front(0), looking.back(0)] : [looking.back(0), looking.front(0)],
    [X, Xi] = sx > 0 ? [looking.right(0), looking.left(0)] : [looking.left(0), looking.right(0)],
    n = pick(detail, 2, 4, 12, 28),
    TOP = 21.7,
    DIP = 20.55,
    FLAT = 20.3;
  const zf = (a, b, y, Y, d, slotName = 'wall', color = WALL) => flat(out, slotName, Z, ...span(q * a, q * b), y, Y, d, color),
    zi = (a, b, y, Y, d) => flat(out, 'wall', Zi, ...span(-q * a, -q * b), y, Y, -d, WALL),
    xf = (a, b, y, Y, d) => flat(out, 'wall', X, ...span(-q * a, -q * b), y, Y, d, WALL),
    xi = (a, b, y, Y, d) => flat(out, 'wall', Xi, ...span(q * a, q * b), y, Y, -d, WALL);
  /** The hollow from a to b as [position, height]. */
  const hollow = (a, b) => {
    const e = 1.25;
    return [[a, TOP], ...range(n + 1).map((i) => { const s = -1 + (2 * i) / n; return [mix(a + e, b - e, i / n), DIP + (TOP - DIP) * s * s]; }), [b, TOP]];
  };
  const at = (a, y, b) => [sx * a, y, sz * b];
  const lights = [[14.4, 18.1], ...[12.95, 10.5, 8.1, 5.75, 3.3].map((t) => [t - 0.92, t])],
    feet = range(6).map((i) => 34.1 + i * 0.88);
  // The hollowed tops of the front and the side wall: thin parapets with returns up close, solid slabs from afar.
  const thin = detail > 1,
    HIGH = thin ? FLAT : TOP;
  for (const [line, deep] of [[hollow(31.9, 40.95), 'z'], [hollow(33.1, 41.9), 'x']]) {
    const P = deep === 'z' ? (a, y, k) => at(a, y, k ? 45.8 : thin ? 45.4 : 42.3) : (b, y, k) => at(k ? 44.4 : thin ? 44 : 42.6, y, b),
      dir = deep === 'z' ? [0, 0, sz] : [sx, 0, 0];
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, y] = line[i],
        [b, Y] = line[i + 1];
      face(out, 'wall', [P(a, FLAT, 1), P(b, FLAT, 1), P(b, Y, 1), P(a, y, 1)], dir, WALL);
      if (detail > 0) face(out, 'wall', [P(a, FLAT, 0), P(b, FLAT, 0), P(b, Y, 0), P(a, y, 0)], dir.map((v) => -v), WALL);
      face(out, 'roof', [P(a, y, 1), P(b, Y, 1), P(b, Y, 0), P(a, y, 0)], [0, 1, 0], ROOF);
    }
    if (thin) for (const [[e], k] of [[line[0], -1], [line.at(-1), 1]]) face(out, 'wall', [P(e, FLAT, 1), P(e, FLAT, 0), P(e, TOP, 0), P(e, TOP, 1)], deep === 'z' ? [sx * k, 0, 0] : [0, 0, sz * k], WALL);
  }
  if (detail > 2) wall(out, 'wall', Z, ...span(q * 31.9, q * 40.95), -0.1, FLAT, feet.map((a) => hole(q * a, 0.24, 1.2, 2.8)), WALL, { d: 45.8 });
  else zf(31.9, 40.95, -0.1, FLAT, 45.8);
  if (detail > 1) for (const a of feet) light(out, Z, q * a, 0.24, 1.2, 2.8, 45.8, detail);
  if (thin) for (const [a, b, c, d] of [[40.55, 41.9, 40.95, 45.4], [31.9, 42.3, 32.3, 45.4], [42.6, 41.5, 44, 41.9], [42.6, 33.1, 44, 33.5]]) {
    const [x0, x1] = span(sx * a, sx * c),
      [z0, z1] = span(sz * b, sz * d);
    block(out, 'wall', x0, z0, x1, z1, FLAT, TOP, WALL, { topSlot: 'roof', topColor: ROOF });
  }
  xf(33.1, 41.9, -0.1, FLAT, 44.4);
  xf(41.9, 45.8, -0.1, HIGH, 40.95);
  xi(42.3, 45.8, -0.1, HIGH, 31.9);
  zf(29.25, 31.9, -0.1, FLAT, 42.3);
  zf(42.6, 44.4, -0.1, HIGH, 41.9);
  zi(42.6, 44.4, -0.1, HIGH, 33.1);
  zi(39.4, 42.6, -0.1, FLAT, 33.1);
  xf(30.4, 33.1, -0.1, FLAT, 39.4);
  if (!thin) xi(41.9, 42.3, FLAT, TOP, 40.95);
  // The two inner walls of the shaft, seen over the feet of the last vaults on both sides.
  face(out, 'wall', [at(29.25, 18.6, 30.06), at(29.25, 18.6, 42.3), at(29.25, FLAT, 42.3), at(29.25, FLAT, 30.06)], [-sx, 0, 0], WALL);
  face(out, 'wall', [at(29.25, 18.6, 30.06), at(39.4, 18.6, 30.06), at(39.4, FLAT, 30.06), at(29.25, FLAT, 30.06)], [0, 0, -sz], WALL);
  // Strip of windows: the panes stand 0.25 m back in one tall recess, crossed by plain bands.
  const b = 41.9 - (detail > 1 ? 0.25 : 0);
  zf(40.95, 42.6, -0.1, FLAT, b);
  if (detail > 1) {
    face(out, 'wall', [at(42.6, -0.1, b), at(42.6, -0.1, 41.9), at(42.6, FLAT, 41.9), at(42.6, FLAT, b)], [-sx, 0, 0], WALL);
    for (const [i, [y, Y]] of lights.entries()) {
      const foot = i + 1 < lights.length ? lights[i + 1][1] : -0.1;
      stud(out, 'wall', Z, ...span(q * 40.95, q * 42.6), foot, y, b, 41.86, WALL, { top: true, bottom: true });
    }
    stud(out, 'wall', Z, ...span(q * 40.95, q * 42.6), 18.1, FLAT, b, 41.86, WALL, { top: true, bottom: true });
    if (detail > 2) for (const [y, Y] of lights) for (const k of [1 / 4, 1 / 2, 3 / 4]) zf(40.95 + 1.65 * k - 0.03, 40.95 + 1.65 * k + 0.03, y, Y, b + 0.05, 'trim', BAR);
  }
  if (detail > 0) for (const [y, Y] of lights) zf(41, 42.55, y, Y, b + 0.03, 'dark', GLASS);
  const plan = thin
    ? [[29.25, 30.06], [29.25, 42.3], [31.9, 42.3], [31.9, 45.8], [40.95, 45.8], [40.95, 41.9], [44.4, 41.9], [44.4, 33.1], [39.4, 33.1], [39.4, 30.06]]
    : [[29.25, 30.06], [29.25, 42.3], [40.95, 42.3], [40.95, 41.9], [42.6, 41.9], [42.6, 33.1], [39.4, 33.1], [39.4, 30.06]];
  const ring = plan.map(([a, c]) => [sx * a, sz * c]);
  lid(out, 'roof', ring, FLAT, DUSTY);
}

/** The core in the court: eight-sided, with a neck to the front and one to the back range, flat roofs with low kerbs. */
const CORE = [[11.34, 21.4], [11.34, 30.3], [-12.16, 30.3], [-12.16, 21.4], [-7.24, 17.47], [-6.97, 15.01], [-10.25, 14.74], [-19.27, 6.81], [-19.54, -0.84], [-9.97, -11.23], [-9.7, -20.8], [-7.24, -22.71], [-7.24, -30.3], [7.25, -30.3], [7.25, -22.71], [9.7, -20.8], [9.7, -11.6], [19.82, -1.66], [19.54, 5.44], [10.25, 14.9], [6.97, 15.1], [6.97, 17.74]];
const SIMPLE = CORE.filter((_, i) => ![0, 3, 4, 5, 10, 11, 14, 15, 20, 21].includes(i)).map(([x, z]) => (z < -30 ? [x * 1.2, z] : [x, z]));
function core(out, detail) {
  const roof = 22.2,
    top = 22.5,
    ring = offset(CORE, 0);
  if (detail < 2) mould(out, 'wall', detail > 0 ? ring : SIMPLE, [[0, -0.1], [0, top]], PINK, { top: true, topSlot: 'roof', topColor: ROOF });
  else {
    mould(out, 'wall', ring, [[0, -0.1], [0, top - 0.25, PINK], [0.06, top - 0.25, LINE], [0.06, top, LINE], [-0.22, top, ROOF], [-0.22, roof - 0.05, ROOF]], PINK);
    lid(out, 'roof', offset(ring, -0.2), roof, ROOF);
    block(out, 'roof', -7, 17.3, 7, 17.6, roof - 0.05, top - 0.05, ROOF);
  }
  // Windows in the two diagonal walls beside the front neck, five to a storey; narrow ones in the two behind.
  for (const F of faces(CORE)) {
    const [x, , z] = F.P(F.length / 2, 0, 0);
    if (F.length < 9 || Math.abs(x) < 12) continue;
    for (const y of detail > 1 ? [18.35, 13.55, 8.75, 3.95] : [18.35, 13.55]) {
      if (z > 8) {
        const s = x < 0 ? 1.76 : F.length - 1.76 - 4 * 2.38; // counted from the outer corner on both sides
        for (const i of range(5)) {
          const u = (x < 0 ? s : s) + i * 2.38;
          if (detail === 0) continue;
          flat(out, 'dark', F, u - 0.95, u + 0.95, y, y + 1.5, 0.02, GLASS);
          if (detail > 2) for (const [a, b, c, e] of [[u - 1.05, u + 1.05, y - 0.12, y], [u - 1.05, u + 1.05, y + 1.5, y + 1.62]]) stud(out, 'trim', F, a, b, c, e, 0, 0.12, PINK, { bottom: true });
        }
      } else if (z < -4 && detail > 1 && y > 13) for (const i of range(3)) flat(out, 'dark', F, 5.2 + i * 1.6, 5.7 + i * 1.6, y, y + 1.5, 0.02, GLASS);
    }
  }
  // Grey weathered wall over the vaults of the front range, with short piers.
  flat(out, 'stone', looking.front(30.3), -12.16, 11.34, 21.2, 22.25, 0.03, GREY);
  if (detail > 1) for (const i of range(6)) stud(out, 'stone', looking.front(30.3), -11.8 + i * 4.5, -11.4 + i * 4.5, 19, 22.25, 0, 0.3, GREY, { top: true });
  // On the roof: stair box, tank, cooling unit, sloped housing and the mast.
  if (detail > 0) {
    block(out, 'gold', -0.6, -26.4, 2.8, -23.2, roof - 0.05, 24.8, YELLOW);
    block(out, 'roof', -0.9, -26.7, 3.1, -22.9, 24.8, 25, ROOF, { bottom: true });
    turn(out, 'gold', [0.2, 4.8], [[roof, 0.5], [23.3, 0.5], [23.3, 1.05], [25.1, 1.05], [25.5, 0.4]], pick(detail, 4, 6, 10, 18), YELLOW, { capTop: true });
    block(out, 'dark', 0.1, 8.4, 5, 12.4, detail > 1 ? 22.9 : roof - 0.05, 24.9, BAR, { bottom: true });
    if (detail > 1) for (const [x, z] of [[0.3, 8.6], [4.8, 8.6], [0.3, 12.2], [4.8, 12.2]]) block(out, 'dark', x - 0.12, z - 0.12, x + 0.12, z + 0.12, roof - 0.05, 22.9, GLASS, { top: false });
    if (detail > 2) {
      turn(out, 'dark', [2.55, 10.4], [[24.9, 1.4], [25.3, 1.3], [25.3, 1.15], [25, 1.1]], 20, BAR, { capTop: true });
      for (const i of range(9)) flat(out, 'stone', looking.front(12.4), 0.3 + i * 0.53, 0.55 + i * 0.53, 23.05, 24.7, 0.03, GREY);
    }
    housing(out);
  }
  mast(out, detail);
}
/** A long box whose roof climbs from the middle of the core to its north corner. */
function housing(out) {
  const [p, q] = [[8.6, 6.4], [16.2, -0.6]],
    l = Math.hypot(q[0] - p[0], q[1] - p[1]),
    n = [(-(q[1] - p[1]) / l) * 1.3, ((q[0] - p[0]) / l) * 1.3];
  const v = (e, s, y) => [e[0] + s * n[0], y, e[1] + s * n[1]];
  for (const s of SIDES) face(out, 'stone', [v(p, s, 22.1), v(q, s, 22.1), v(q, s, 26), v(p, s, 23.2)], [s * n[0], 0, s * n[1]], VAULT);
  face(out, 'stone', [v(p, -1, 22.1), v(p, 1, 22.1), v(p, 1, 23.2), v(p, -1, 23.2)], [p[0] - q[0], 0, p[1] - q[1]], VAULT);
  face(out, 'stone', [v(q, -1, 22.1), v(q, 1, 22.1), v(q, 1, 26), v(q, -1, 26)], [q[0] - p[0], 0, q[1] - p[1]], VAULT);
  face(out, 'stone', [v(p, -1, 23.2), v(p, 1, 23.2), v(q, 1, 26), v(q, -1, 26)], [0, 1, 0], VAULT);
}
const [MX, MZ, MTOP] = [5.4, 29.4, 47.6];
function mast(out, detail) {
  if (detail < 3) return rod(out, 'trim', [MX, 22, MZ], [MX, MTOP, MZ], pick(detail, 0.12, 0.1, 0.08), 0.05, MAST);
  const legs = range(3).map((i) => [MX + 0.16 * Math.cos((i / 3) * TAU), MZ + 0.16 * Math.sin((i / 3) * TAU)]);
  for (const [x, z] of legs) rod(out, 'trim', [x, 22, z], [x, MTOP, z], 0.03, 0.03, MAST);
  const n = 40;
  for (const i of range(n)) {
    const [a, b] = [legs[i % 3], legs[(i + 1) % 3]],
      y = mix(22.4, MTOP, i / n);
    rod(out, 'trim', [a[0], y, a[1]], [b[0], mix(22.4, MTOP, (i + 1) / n), b[1]], 0.018, 0.018, MAST);
  }
}

/** Canopy over the three middle bays, the doors behind and the steps in front. */
function entrance(out, detail) {
  const F = looking.front(0),
    [x0, x1, z0, z1] = [-6.95, 7.4, 43.5, 53.4];
  flat(out, 'dark', F, -6.4, 6.4, -0.1, 3.9, detail > 2 ? 43 : 43.52, SLOT);
  if (detail > 2) {
    flatReveal(out, F, -6.4, 6.4, -0.1, 3.9, 43, 43.5);
    for (const i of range(9)) flat(out, 'trim', F, -6.4 + i * 1.6 - 0.05, -6.4 + i * 1.6 + 0.05, 0, 3.9, 43.04, BAR);
    flat(out, 'trim', F, -6.4, 6.4, 2.5, 2.6, 43.05, BAR);
  }
  for (const [side, x] of [[-1, x0], [1, x1]]) face(out, 'wall', [[x, 4.2, z0], [x, 4.2, z1], [x, 5.6, z1], [x, 5.6, z0]], [side, 0, 0], WALL);
  flat(out, 'trim', F, x0, x1, 4.2, 5.6, z1, SIGN);
  quad4(out, 'wall', [x0, 4.2, z0], [x1, 4.2, z0], [x1, 4.2, z1], [x0, 4.2, z1], SOFFIT);
  if (detail < 2) face(out, 'roof', [[x0, 5.6, z0], [x1, 5.6, z0], [x1, 5.6, z1], [x0, 5.6, z1]], [0, 1, 0], DECK);
  else {
    // The roof lies 0.45 m down behind a parapet 0.25 m thick.
    const t = 0.25;
    face(out, 'roof', [[x0 + t, 5.15, z0], [x1 - t, 5.15, z0], [x1 - t, 5.15, z1 - t], [x0 + t, 5.15, z1 - t]], [0, 1, 0], DECK);
    for (const [a, b, c, e] of [[x0, z0, x0 + t, z1], [x1 - t, z0, x1, z1], [x0 + t, z1 - t, x1 - t, z1]]) face(out, 'trim', [[a, 5.6, b], [c, 5.6, b], [c, 5.6, e], [a, 5.6, e]], [0, 1, 0], PIER);
    face(out, 'wall', [[x0 + t, 5.15, z0], [x0 + t, 5.15, z1 - t], [x0 + t, 5.6, z1 - t], [x0 + t, 5.6, z0]], [1, 0, 0], WALL);
    face(out, 'wall', [[x1 - t, 5.15, z0], [x1 - t, 5.15, z1 - t], [x1 - t, 5.6, z1 - t], [x1 - t, 5.6, z0]], [-1, 0, 0], WALL);
    flat(out, 'wall', looking.back(0), -x1 + t, -x0 - t, 5.15, 5.6, t - z1, WALL);
  }
  if (detail > 1) stairs(out, 'stone', F, x0 - 0.1, x1 + 0.6, LOW, 0, 49.3, 50.6, 5, STEP, -1.8);
  else if (detail > 0) face(out, 'stone', [[x0, LOW, 50.6], [x1, LOW, 50.6], [x1, 0, 49.3], [x0, 0, 49.3]], [0, 1, 0], STEP);
}

function draw(out, detail) {
  for (const R of RANGES) galleries(out, R, detail);
  for (const sx of SIDES) for (const sz of SIDES) tower(out, sx, sz, detail);
  core(out, detail);
  entrance(out, detail);
  // The paved floor of arcades and court, a step above the drive.
  block(out, 'stone', -48.5, -49.3, 48.5, 49.3, -2.2, 0, PAVE);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['roof', 'stone', 'wall', 'gold', 'trim', 'dark'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  gold: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};
