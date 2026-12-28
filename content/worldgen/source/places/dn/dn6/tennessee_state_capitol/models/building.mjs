/**
 * Tennessee State Capitol, Nashville (William Strickland, 1845-59): a limestone Greek temple on the
 * city's highest hill, with eight Ionic columns across each end, six before each long side, and a square
 * rusticated tower that carries a round lantern after the Choragic Monument of Lysicrates.
 *
 * Frame (footprint.json): the origin is the middle of the building, +Z faces Charlotte Avenue, +X the
 * Motlow Tunnel side. The plan is the mapped one. y = 0 is the drive; the terrace floor is TF above it.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.92 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.7 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const STONE = rgb('dcd5c4'),
  PALE = rgb('e4decf'),
  WARM = rgb('d3cab6'),
  JOINT = rgb('b0a794');
const TOWER = rgb('dfddd3'),
  LANTERN = rgb('dcd6c7');
const COPPER = rgb('a3cbbd'),
  LEDGE = rgb('8fb3a6');
const FRAME = rgb('4c3d36'),
  GLASS = rgb('5b666c'),
  FAR = rgb('565453'),
  DARK = rgb('39393a'),
  IRON = rgb('5f7d72');

const PLUS_Z = [1, 0],
  MINUS_Z = [-1, 0],
  PLUS_X = [0, -1],
  MINUS_X = [0, 1];
const DEEP = -2.6;
const TF = 2.9; // the terrace floor
const PIER = TF + 4.2, // underside of the podium's lintel
  POD = TF + 5.9, // porch floor
  CAP = TF + 17.3, // underside of the entablature
  ARC = TF + 19.5,
  EAVE = TF + 20.4,
  RIDGE = TF + 25.5;
const W = 17.2, // podium half width
  L = 36.5,
  CX = 16.75, // main walls
  CZ = 31.9;
const SX = 20.6, // side porticoes
  SZ = 10.6;
const LIP = 0.85;

/** A flat patch `d` proud of the wall. */
function flat(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}

/** A tall sash window in a brown frame, set straight into the stone. */
function sash(out, F, u, [y, Y], detail, { w = 1.2, panes = 2 } = {}) {
  const h = w / 2;
  if (detail < 2) return flat(out, 'glass', F, u - h, u + h, y, Y, 0.12, FAR);
  flat(out, 'trim', F, u - h, u + h, y, Y, 0.05, FRAME);
  const e = 0.12,
    m = y + (Y - y) * 0.52,
    bar = 0.045;
  if (detail === 2) return flat(out, 'glass', F, u - h + e, u + h - e, y + e, Y - e, 0.1, GLASS);
  for (let i = 0; i < panes; i++) {
    const a = u - h + e + ((w - 2 * e) * i) / panes + (i ? bar / 2 : 0),
      b = u - h + e + ((w - 2 * e) * (i + 1)) / panes - (i < panes - 1 ? bar / 2 : 0);
    for (const [p, q] of [[y + e, m - 0.05], [m + 0.05, Y - e]]) flat(out, 'glass', F, a, b, p, q, 0.09, GLASS);
  }
}

/** A fluted shaft: `n` flutes between narrow arrises. */
function shaft(out, [x, z], y0, y1, r0, r1, n, color) {
  const ring = (y, r) => Array.from({ length: n * 2 }, (_, i) => {
    const a = (i * Math.PI) / n,
      q = i % 2 ? r * 0.9 : r;
    return [x + q * Math.cos(a), y, z + q * Math.sin(a)];
  });
  const a = ring(y0, r0),
    b = ring(y1, r1);
  for (let i = 0; i < n * 2; i++) {
    const j = (i + 1) % (n * 2);
    quad4(out, 'stone', a[j], a[i], b[i], b[j], color);
  }
}

/** An Ionic column from the porch floor to the entablature; its scrolls face along `F.normal`. */
function column(out, F, u, d, detail) {
  const c = F.P(u, 0, d),
    at = [c[0], c[2]],
    y0 = POD - 0.02,
    y1 = CAP + 0.03;
  const box = (r, q, a, b, bottom) => fbox(out, 'stone', F, u - r, u + r, a, b, d - q, d + q, PALE, { bottom });
  if (detail === 0) return lathe(out, 'stone', at, [[y0, 0.68, 0.68], [y1, 0.66, 0.66]], 3, PALE, { capTop: false, rotation: Math.atan2(F.normal[1], F.normal[0]) + Math.PI / 3 });
  if (detail === 1) {
    lathe(out, 'stone', at, [[y0, 0.6, 0.6], [y1 - 0.6, 0.48, 0.48]], 6, PALE);
    return box(0.82, 0.5, y1 - 0.62, y1, true);
  }
  if (detail === 2) lathe(out, 'stone', at, [[y0 + 0.3, 0.55, 0.55], [y1 - 0.62, 0.47, 0.47]], 10, PALE);
  else {
    shaft(out, at, y0 + 0.42, y1 - 0.62, 0.55, 0.47, 14, PALE);
    lathe(out, 'stone', at, [[y0 + 0.1, 0.72, 0.72], [y0 + 0.24, 0.72, 0.72], [y0 + 0.3, 0.6, 0.6], [y0 + 0.36, 0.66, 0.66], [y0 + 0.44, 0.56, 0.56]], 14, PALE);
  }
  box(0.72, 0.72, y0, y0 + (detail === 3 ? 0.12 : 0.32), false);
  box(0.62, 0.52, y1 - 0.2, y1, true);
  box(0.56, 0.5, y1 - 0.64, y1 - 0.18, true);
  const m = detail === 3 ? 10 : 6,
    r = 0.33,
    y = y1 - 0.58;
  for (const s of [-1, 1]) {
    const cu = u + s * 0.56;
    const ring = Array.from({ length: m }, (_, i) => [cu + r * Math.cos((i * 2 * Math.PI) / m), y + r * Math.sin((i * 2 * Math.PI) / m)]);
    const f = d + 0.56,
      b = d - 0.56;
    for (let i = 0; i < m; i++) {
      const p = ring[i],
        q = ring[(i + 1) % m];
      quad4(out, 'stone', F.P(p[0], p[1], f), F.P(p[0], p[1], b), F.P(q[0], q[1], b), F.P(q[0], q[1], f), PALE);
      tri(out, 'stone', F.P(cu, y, f + 0.05), F.P(p[0], p[1], f), F.P(q[0], q[1], f), WARM);
      tri(out, 'stone', F.P(cu, y, b - 0.05), F.P(q[0], q[1], b), F.P(p[0], p[1], b), WARM);
    }
  }
}

/** A rusticated pier: deep courses with a sunk joint between each. */
function rustic(out, F, u0, u1, d0, d1, y0, y1, detail) {
  if (detail < 2) return fbox(out, 'stone', F, u0, u1, y0, y1, d0, d1, STONE);
  const n = 6,
    h = (y1 - y0) / n;
  fbox(out, 'stone', F, u0 + 0.07, u1 - 0.07, y0, y1, d0 + 0.02, d1 - 0.07, JOINT);
  for (let i = 0; i < n; i++) fbox(out, 'stone', F, u0, u1, y0 + i * h + (i ? 0.05 : 0), y0 + (i + 1) * h - 0.05, d0, d1, STONE, { bottom: i > 0 });
}

/** Courses of rusticated stone on a wall between openings. */
function courses(out, F, spans, detail) {
  if (detail < 2) return;
  const n = 6,
    h = 4.2 / n,
    p = 0.09;
  for (const [a, b] of spans) for (let i = 0; i < n; i++) fbox(out, 'stone', F, a, b, TF + i * h + (i ? 0.05 : -0.1), TF + (i + 1) * h - 0.05, 0, p, STONE, { bottom: i > 0 });
}

/** The podium's lintel band and cornice along F. */
function podiumBand(out, F, a, b, detail, [l, r] = [1, 1]) {
  if (detail === 0) return;
  const p = detail === 1 ? 0.3 : 0.22;
  if (detail > 1) fbox(out, 'stone', F, a - l * 0.12, b + r * 0.12, PIER, PIER + 0.5, 0, 0.12, WARM, { bottom: true });
  fbox(out, 'stone', F, a - l * p, b + r * p, POD - 0.62, POD - 0.3, 0, p, PALE, { bottom: true });
  if (detail > 1) fbox(out, 'stone', F, a - l * 0.42, b + r * 0.42, POD - 0.32, POD, 0, 0.42, PALE, { bottom: true });
}

/** The entablature's projecting parts along F: architrave fillet, dentils, cornice. */
function entablature(out, F, a, b, detail, [l, r] = [1, 1]) {
  if (detail === 0) return;
  if (detail === 1) {
    fbox(out, 'stone', F, a - l * LIP, b + r * LIP, ARC + 0.1, EAVE, 0, LIP, PALE, { bottom: true });
    return;
  }
  fbox(out, 'stone', F, a - l * 0.1, b + r * 0.1, CAP + 0.95, CAP + 1.12, 0, 0.1, PALE, { bottom: true });
  fbox(out, 'stone', F, a - l * 0.14, b + r * 0.14, ARC - 0.12, ARC + 0.12, 0, 0.14, PALE, { bottom: true });
  fbox(out, 'stone', F, a - l * 0.36, b + r * 0.36, ARC + 0.1, ARC + 0.42, 0, detail === 3 ? 0.22 : 0.36, WARM, { bottom: true });
  if (detail === 3) {
    const n = Math.round((b - a) / 0.62);
    for (let i = 0; i <= n; i++) {
      const u = a + ((b - a) * i) / n;
      fbox(out, 'stone', F, u - 0.17, u + 0.17, ARC + 0.13, ARC + 0.41, 0.2, 0.42, PALE, { bottom: true });
    }
  }
  fbox(out, 'stone', F, a - l * LIP, b + r * LIP, ARC + 0.4, EAVE, 0, LIP, PALE, { bottom: true });
}

/** The low copper roof with a pediment on each end. */
function roof(out, detail) {
  const H = W - 0.2 + LIP,
    Z = 36.1 + LIP,
    rise = RIDGE - EAVE,
    band = 0.85,
    k = rise / H;
  for (const s of [-1, 1]) {
    const p = [[s * H, EAVE, Z], [s * H, EAVE, -Z], [0, RIDGE, -Z], [0, RIDGE, Z]];
    quad4(out, 'copper', ...(s > 0 ? p : p.reverse()), COPPER);
  }
  for (const F of [facade([0, 36.1], PLUS_Z), facade([0, -36.1], MINUS_Z)]) {
    const y = (u, drop) => EAVE + (H - u) * k - drop;
    tri(out, 'stone', F.P(-H, EAVE - 0.05, -0.1), F.P(H, EAVE - 0.05, -0.1), F.P(0, RIDGE - 0.05, -0.1), STONE);
    for (const s of [-1, 1]) {
      const put = (slot, color, ...p) => quad4(out, slot, ...(s > 0 ? p : p.reverse()), color);
      const at = (u, drop, d) => F.P(s * u, y(u, drop), d);
      const m = band * 0.55,
        q = LIP * 0.5,
        U = H - 0.3;
      if (detail === 0) {
        put('stone', PALE, at(H, m, LIP), at(H, 0, LIP), at(0, 0, LIP), at(0, m, LIP));
        continue;
      }
      put('stone', PALE, at(H, m, LIP), at(H, 0, LIP), at(0, 0, LIP), at(0, m, LIP));
      put('stone', WARM, at(H, m, LIP), at(0, m, LIP), at(0, m, q), at(H, m, q));
      put('stone', PALE, at(U, band, q), at(U, m, q), at(0, m, q), at(0, band, q));
      put('stone', WARM, at(U, band, q), at(0, band, q), at(0, band, -0.1), at(U, band, -0.1));
    }
  }
  // The roof hatch and the platform the tower rises through.
  if (detail > 0) abox(out, 'copper', [-1.6, RIDGE - 1.2, 9], [1.6, RIDGE + 0.7, 12.5], LEDGE, { bottom: false });
}

function body(out, detail) {
  // Terrace.
  const S = detail === 0 ? 'stone' : 'ashlar';
  abox(out, S, [-21, DEEP, -41.3], [21, TF, 41.2], STONE, { bottom: false });
  abox(out, S, [-24.7, DEEP, -18.1], [24.7, TF + 0.01, 17.9], STONE, { bottom: false });
  if (detail > 1) {
    abox(out, S, [-21.5, DEEP, -41.8], [21.5, 0.75, 41.7], WARM, { bottom: false });
    abox(out, S, [-25.2, DEEP, -18.6], [25.2, 0.76, 18.4], WARM, { bottom: false });
  }
  // Podium: its wall stands back behind the piers of the four porches.
  abox(out, 'stone', [-W, TF - 0.1, -CZ], [W, PIER + 0.1, CZ], STONE, { bottom: false });
  abox(out, 'stone', [-W, PIER, -L], [W, POD, L], STONE, { bottom: true });
  abox(out, 'stone', [-SX, PIER, -SZ], [SX, POD, SZ], STONE, { bottom: true });
  // Main walls, entablature.
  abox(out, 'stone', [-CX, POD - 0.1, -CZ], [CX, CAP + 0.1, CZ], STONE, { bottom: false });
  abox(out, 'stone', [-W + 0.2, CAP, -36.1], [W - 0.2, EAVE - 0.03, 36.1], STONE, { bottom: true });
  abox(out, 'stone', [-SX + 0.4, CAP, -SZ + 0.3], [SX - 0.4, EAVE - 0.03, SZ - 0.3], STONE, { bottom: true });
  if (detail === 0) {
    abox(out, 'stone', [-W - 0.65, ARC, -36.95], [W + 0.65, EAVE - 0.01, 36.95], PALE, { bottom: true });
    for (const s of [-1, 1]) abox(out, 'stone', [Math.min(s * W, s * (SX + 0.45)), ARC, -SZ - 0.55], [Math.max(s * W, s * (SX + 0.45)), EAVE - 0.01, SZ + 0.55], PALE, { bottom: true });
  }
  roof(out, detail);

  for (const [dir, z] of [[PLUS_Z, 1], [MINUS_Z, -1]]) {
    const F = facade([0, z * L], dir),
      G = facade([0, z * CZ], dir),
      E = facade([0, z * 36.1], dir);
    for (let i = 0; i < 8; i++) {
      const u = (i - 3.5) * 4.7;
      column(out, F, u, -1.05, detail);
      const edge = i === 0 || i === 7;
      const h = 0.98,
        a = i === 0 ? -W : u - h,
        b = i === 7 ? W : u + h;
      if (detail > 0 || edge || i % 2) rustic(out, F, a, b, detail === 0 && edge ? CZ - L - 0.1 : -1.9, 0, TF - 0.1, PIER + 0.02, detail);
    }
    // The porch's ends are closed by solid wall.
    for (const s of [-1, 1]) {
      const lo = s > 0 ? W - 1.2 : -W,
        hi = s > 0 ? W : -W + 1.2;
      if (detail > 0) fbox(out, 'stone', F, lo, hi, TF - 0.1, PIER + 0.02, -(L - CZ) - 0.1, -1.8, STONE);
      // Antae at the corners of the main walls.
      if (detail > 0) {
        fbox(out, 'stone', G, s * (CX - 0.65) - 0.72, s * (CX - 0.65) + 0.72, POD - 0.05, CAP + 0.02, -1.3, 0.18, PALE);
        if (detail > 1) fbox(out, 'stone', G, s * (CX - 0.65) - 0.8, s * (CX - 0.65) + 0.8, CAP - 0.75, CAP + 0.02, -1.4, 0.28, PALE, { bottom: true });
      }
    }
    podiumBand(out, F, -W, W, detail);
    entablature(out, E, -W + 0.2, W - 0.2, detail);
    // Windows behind the columns, and the openings between the piers.
    if (detail === 0) flat(out, 'glass', G, -W + 2, W - 2, TF + 0.1, PIER - 0.1, 0.12, DARK);
    for (const i of [-3, -2, -1, 0, 1, 2, 3]) {
      const u = i * 4.7,
        w = i ? 1.35 : 2.5;
      if (Math.abs(i) < 3 || detail > 0) {
        sash(out, G, u, [TF + 13, TF + 15.9], detail, { w, panes: i ? 2 : 4 });
        if (Math.abs(i) < 3) sash(out, G, u, [TF + 7, TF + 11.1], detail, { w, panes: i ? 2 : 4 });
        else if (detail > 1) flat(out, 'stone', G, u - 0.68, u + 0.68, TF + 7, TF + 11.1, 0.06, WARM);
      }
      if (detail > 0) sash(out, G, u, [TF + 0.05, TF + 3.5], detail, { w: i ? 1.5 : 2.2, panes: 2 });
    }
    if (detail > 1) for (let i = 0; i < 7; i++) rail(out, F, (i - 3.5) * 4.7 + 0.62, (i - 2.5) * 4.7 - 0.62, POD, -0.85, detail);
  }

  for (const [dir, s] of [[PLUS_X, 1], [MINUS_X, -1]]) {
    const F = facade([s * SX, 0], dir),
      G = facade([s * CX, 0], dir),
      P = facade([s * W, 0], dir),
      E = facade([s * (SX - 0.4), 0], dir),
      M = facade([s * (W - 0.2), 0], dir);
    for (let i = 0; i < 6; i++) {
      const u = (i - 2.5) * 4;
      column(out, F, u * 0.985, -1.05, detail);
      const a = i === 0 ? -SZ : u - 0.95,
        b = i === 5 ? SZ : u + 0.95;
      if (detail > 0 || i === 0 || i === 5) rustic(out, F, a, b, detail ? -1.7 : -3.5, 0, TF - 0.1, PIER + 0.02, detail);
    }
    for (const e of [-1, 1]) {
      const lo = e > 0 ? SZ - 1.1 : -SZ,
        hi = e > 0 ? SZ : -SZ + 1.1;
      if (detail > 0) fbox(out, 'stone', F, lo, hi, TF - 0.1, PIER + 0.02, -3.5, -1.6, STONE);
      // Responds where the porch meets the wall.
      if (detail > 1) fbox(out, 'stone', G, e * 9.85 - 0.6, e * 9.85 + 0.6, POD - 0.05, CAP + 0.02, 0, 0.35, PALE);
      const near = e * SZ,
        far = e * L;
      podiumBand(out, P, Math.min(near, far), Math.max(near, far), detail, [0, 0]);
      entablature(out, M, Math.min(near, e * 36.1), Math.max(near, e * 36.1), detail, [0, 0]);
      // The porch's own short returns.
      const R = facade([0, e * SZ], e > 0 ? PLUS_Z : MINUS_Z),
        q = e * s;
      podiumBand(out, R, Math.min(q * W, q * SX), Math.max(q * W, q * SX), detail, [0, 0]);
      const Q = facade([0, e * (SZ - 0.3)], e > 0 ? PLUS_Z : MINUS_Z);
      entablature(out, Q, Math.min(q * (W - 0.2), q * (SX - 0.4)), Math.max(q * (W - 0.2), q * (SX - 0.4)), detail, [0, 0]);
      // Four pairs of windows in each storey.
      const zs = [12.75, 18.2, 23.7, 29.1];
      const cuts = [SZ + 0.02];
      for (const z of zs) {
        for (const [row, w] of [[[TF + 0.7, TF + 3.6], 1.2], [[TF + 6.75, TF + 11.1], 1.2], [[TF + 13.1, TF + 16], 1.2]]) {
          const wall = row[0] < POD ? P : G;
          if (detail === 0 && row[0] < POD) continue;
          if (detail === 0) flat(out, 'glass', wall, e * z - 1.4, e * z + 1.4, row[0], row[1], 0.14, FAR);
          else for (const o of [-0.93, 0.93]) sash(out, wall, e * z + o, row, detail, { w });
        }
        cuts.push(z - 1.62, z + 1.62);
      }
      cuts.push(L - 0.02);
      if (detail > 1) {
        const spans = [];
        for (let i = 0; i < cuts.length; i += 2) spans.push(e > 0 ? [cuts[i], cuts[i + 1]] : [-cuts[i + 1], -cuts[i]]);
        courses(out, P, spans, detail);
      }
    }
    podiumBand(out, F, -SZ, SZ, detail);
    entablature(out, E, -SZ + 0.3, SZ - 0.3, detail);
    // Porch roof and attic block.
    abox(out, 'copper', [Math.min(s * 15, s * (SX + 0.35)), EAVE - 0.06, -SZ - 0.45], [Math.max(s * 15, s * (SX + 0.35)), EAVE + 0.12, SZ + 0.45], LEDGE, { bottom: false });
    abox(out, 'stone', [Math.min(s * 12.8, s * (SX - 1.1)), EAVE, -6], [Math.max(s * 12.8, s * (SX - 1.1)), EAVE + 1.35, 6], STONE, { bottom: false });
    if (detail > 1) abox(out, 'stone', [Math.min(s * 12.8, s * (SX - 0.98)), EAVE + 1.33, -6.12], [Math.max(s * 12.8, s * (SX - 0.98)), EAVE + 1.5, 6.12], PALE, { bottom: true });
    for (const [u, w] of [[-7.8, 1.3], [-4, 1.5], [0, 2.4], [4, 1.5], [7.8, 1.3]]) {
      if (detail === 0 && Math.abs(u) > 7) continue;
      const o = { w, panes: w > 2 ? 4 : 2 };
      sash(out, G, u, [TF + 13, TF + 15.9], detail, o);
      sash(out, G, u, [TF + 6.6, TF + 11.1], detail, o);
      if (detail > 0) sash(out, P, u * 1.02, [TF + 0.05, TF + 3.5], detail, { w: 1.5 });
    }
    if (detail === 0) flat(out, 'glass', F, -8.6, 8.6, TF + 0.1, PIER - 0.1, -1.9, DARK);
    if (detail > 1) for (let i = 0; i < 5; i++) rail(out, F, ((i - 2.5) * 4) * 0.985 + 0.62, ((i - 1.5) * 4) * 0.985 - 0.62, POD, -0.85, detail);
  }
}

/** An iron rail with posts. */
function rail(out, F, a, b, y, d, detail) {
  fbox(out, 'trim', F, a, b, y + 0.92, y + 1.02, d - 0.05, d + 0.05, IRON, { bottom: true });
  if (detail < 3) return;
  fbox(out, 'trim', F, a, b, y + 0.45, y + 0.52, d - 0.04, d + 0.04, IRON, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / 2.2));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.05 + ((b - a - 0.1) * i) / n;
    fbox(out, 'trim', F, u - 0.05, u + 0.05, y - 0.02, y + 0.94, d - 0.045, d + 0.045, IRON);
  }
}

/** Stairs from the terrace down to the drive, between stone cheeks. */
function stairs(out, F, half, d0, d1, cheek, detail) {
  const n = detail === 3 ? 17 : detail === 2 ? 8 : 1;
  if (n === 1) {
    quad4(out, 'stone', F.P(-half, 0, d1), F.P(half, 0, d1), F.P(half, TF, d0), F.P(-half, TF, d0), PALE);
    quad4(out, 'stone', F.P(-half, DEEP, d1), F.P(half, DEEP, d1), F.P(half, 0, d1), F.P(-half, 0, d1), PALE);
  } else
    for (let i = 0; i < n; i++) {
      const a = d0 + ((d1 - d0) * i) / n,
        b = d0 + ((d1 - d0) * (i + 1)) / n;
      fbox(out, 'stone', F, -half, half, DEEP, TF * (1 - (i + 1) / (n + 1)), a - 0.05, b, PALE);
    }
  for (const s of [-1, 1]) {
    const a = s > 0 ? half - 0.01 : -half - cheek,
      b = s > 0 ? half + cheek : -half + 0.01;
    fbox(out, detail ? 'ashlar' : 'stone', F, a, b, DEEP, detail ? TF - 0.18 : TF + 0.1, d0 - 0.2, d0 + (d1 - d0) * 0.78, STONE);
    if (detail === 0) continue;
    fbox(out, 'stone', F, a - 0.12, b + 0.12, TF - 0.2, TF + 0.12, d0 - 0.2, d0 + (d1 - d0) * 0.78 + 0.12, PALE, { bottom: true });
  }
  if (detail === 3)
    for (const u of half > 5 ? [-half / 2.4, half / 2.4] : [-half / 3, half / 3]) {
      const g = (d) => TF * (1 - (d - d0) / (d1 - d0));
      const a = d0 + 0.2,
        b = d1 - 0.2;
      for (const [q, w] of [[-0.05, -1], [0.05, 1]]) {
        const p = [F.P(u + q, g(b) + 0.85, b), F.P(u + q, g(a) + 0.85, a), F.P(u + q, g(a) + 0.95, a), F.P(u + q, g(b) + 0.95, b)];
        quad4(out, 'trim', ...(w > 0 ? p : p.reverse()), IRON);
      }
      quad4(out, 'trim', F.P(u - 0.05, g(b) + 0.95, b), F.P(u + 0.05, g(b) + 0.95, b), F.P(u + 0.05, g(a) + 0.95, a), F.P(u - 0.05, g(a) + 0.95, a), IRON);
      for (const t of [0.02, 0.5, 0.98]) {
        const d = a + (b - a) * t;
        fbox(out, 'trim', F, u - 0.05, u + 0.05, g(d) - 0.3, g(d) + 0.88, d - 0.05, d + 0.05, IRON);
      }
    }
}

function terrace(out, detail) {
  stairs(out, facade([0, 41.2], PLUS_Z), 3.6, -0.1, 4.6, 1.5, detail);
  stairs(out, facade([0, -41.3], MINUS_Z), 3.6, -0.1, 4.6, 1.5, detail);
  for (const [dir, s] of [[PLUS_X, 1], [MINUS_X, -1]]) stairs(out, facade([s * 24.7, 0], dir), 7.4, -0.1, 4.6, 2.2, detail);
  if (detail < 2) return;
  const S = facade([0, 41.2], PLUS_Z),
    N = facade([0, -41.3], MINUS_Z);
  for (const e of [-1, 1]) rail(out, S, e > 0 ? 5.4 : -20.8, e > 0 ? 20.8 : -5.4, TF, -0.25, detail);
  for (const e of [-1, 1]) rail(out, N, e > 0 ? 5.4 : -20.8, e > 0 ? 20.8 : -5.4, TF, -0.25, detail);
  for (const [dir, s] of [[PLUS_X, 1], [MINUS_X, -1]]) {
    const A = facade([s * 21, 0], dir),
      B = facade([s * 24.7, 0], dir);
    for (const e of [-1, 1]) {
      rail(out, A, e > 0 ? 18.1 : -41, e > 0 ? 41 : -18.3, TF, -0.25, detail);
      rail(out, B, e > 0 ? 9.8 : -17.9, e > 0 ? 17.7 : -9.8, TF, -0.25, detail);
      const R = facade([0, e > 0 ? 17.9 : -18.1], e > 0 ? PLUS_Z : MINUS_Z),
        q = e * s;
      rail(out, R, Math.min(q * 21, q * 24.5), Math.max(q * 21, q * 24.5), TF, -0.25, detail);
    }
  }
}

/** Rough blocks in courses over the tower's face, leaving the window clear. */
function blocks(out, F, half, y0, y1, detail) {
  const n = 14,
    h = (y1 - y0) / n,
    g = 0.045;
  for (let i = 0; i < n; i++) {
    const a = y0 + i * h + g,
      b = y0 + (i + 1) * h - g,
      open = b > TF + 30.6 && a < TF + 35.7 ? 1.9 : 0;
    const put = (u0, u1, k) => {
      const w = (u1 - u0) / k;
      for (let j = 0; j < k; j++) fbox(out, 'ashlar', F, u0 + j * w + (j ? g : 0), u0 + (j + 1) * w - (j < k - 1 ? g : 0), a, b, 0, 0.12, (i * 3 + j) % 4 ? TOWER : PALE, { bottom: true });
    };
    if (open) for (const s of [-1, 1]) put(s > 0 ? open : -half, s > 0 ? half : -open, detail === 3 ? 2 + (i % 2) : 1);
    else put(-half, half, detail === 3 ? 6 + (i % 2) : 1);
  }
}

function tower(out, detail) {
  const B = 5.5,
    base = TF + 26.6,
    top = TF + 38,
    y0 = TF + 39.3;
  abox(out, 'ashlar', [-B - 0.35, EAVE + 1, -B - 0.35], [B + 0.35, base, B + 0.35], TOWER, { bottom: false });
  abox(out, 'ashlar', [-B, base - 0.1, -B], [B, top + 0.05, B], TOWER, { bottom: false });
  if (detail > 1) {
    abox(out, 'stone', [-B - 0.18, top - 0.45, -B - 0.18], [B + 0.18, top + 0.05, B + 0.18], PALE, { bottom: true });
    abox(out, 'stone', [-B - 0.6, top, -B - 0.6], [B + 0.6, top + 0.65, B + 0.6], PALE, { bottom: true });
    abox(out, 'stone', [-B - 0.25, top + 0.6, -B - 0.25], [B + 0.25, y0, B + 0.25], STONE, { bottom: false });
  } else abox(out, 'stone', [-B - 0.55, top, -B - 0.55], [B + 0.55, y0, B + 0.55], PALE, { bottom: true });
  for (const dir of [PLUS_Z, MINUS_Z, PLUS_X, MINUS_X]) {
    const n = [-dir[1], dir[0]];
    const F = facade([n[0] * B, n[1] * B], dir);
    if (detail === 0) flat(out, 'glass', F, -1.25, 1.25, TF + 31, TF + 35.2, 0.14, FAR);
    else for (const o of [-0.82, 0.82]) sash(out, F, o, [TF + 31, TF + 35.2], detail, { w: 1.1 });
    if (detail > 1) blocks(out, F, B, base, top - 0.45, detail);
    if (detail > 1) {
      flat(out, 'stone', F, -0.25, 0.25, TF + 31, TF + 35.2, 0.09, PALE);
      fbox(out, 'stone', F, -1.8, 1.8, TF + 35.22, TF + 35.62, 0, 0.12, PALE, { bottom: true });
      fbox(out, 'stone', F, -1.8, 1.8, TF + 30.68, TF + 30.98, 0, 0.14, PALE, { bottom: true });
    }
  }
  // The lantern: a drum with eight Corinthian columns, tall windows on the four sides.
  const n = detail === 3 ? 32 : detail === 2 ? 20 : detail === 1 ? 12 : 8,
    R = 3.95,
    y1 = TF + 48.4;
  const ring = (slot, prof, color, k = n) => lathe(out, slot, [0, 0], prof.map(([y, r]) => [y, r, r]), k, color, { rotation: Math.PI / k });
  if (detail > 1) ring('stone', [[y0 - 0.05, 5.1], [y0 + 0.4, 5.1], [y0 + 0.4, 4.85], [y0 + 0.8, 4.85], [y0 + 0.8, R]], PALE);
  else ring('stone', [[y0 - 0.05, 4.9], [y0 + 0.8, 4.85]], PALE);
  ring('stone', [[y0 + 0.7, R], [y1 + 0.05, R]], LANTERN);
  ring(
    'stone',
    detail > 1
      ? [[y1, 3.7], [y1, 4.72], [y1 + 0.8, 4.72], [y1 + 0.8, 4.86], [y1 + 1.55, 4.86], [y1 + 1.6, 5.1], [y1 + 1.85, 5.15], [y1 + 1.9, 5.5], [y1 + 2.4, 5.55], [y1 + 2.45, 5.2]]
      : [[y1, 3.7], [y1, 4.75], [y1 + 1.7, 4.8], [y1 + 1.7, 5.5], [y1 + 2.4, 5.5]],
    PALE,
  );
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4,
      dir = [Math.cos(a), Math.sin(a)],
      c = [dir[0] * 4.15, dir[1] * 4.15];
    const F = facade([dir[0] * R, dir[1] * R], [dir[1], -dir[0]]);
    if (detail === 0) lathe(out, 'stone', c, [[y0 + 0.7, 0.62, 0.62], [y1, 0.62, 0.62]], 3, PALE, { capTop: false, rotation: a });
    else if (detail === 1) lathe(out, 'stone', c, [[y0 + 0.7, 0.52, 0.52], [y1 - 0.9, 0.44, 0.44], [y1, 0.68, 0.68]], 6, PALE);
    else {
      if (detail === 3) shaft(out, c, y0 + 1.1, y1 - 1, 0.5, 0.43, 12, PALE);
      else lathe(out, 'stone', c, [[y0 + 1.1, 0.5, 0.5], [y1 - 1, 0.43, 0.43]], 8, PALE);
      const m = detail === 3 ? 12 : 6;
      lathe(out, 'stone', c, [[y0 + 0.75, 0.64, 0.64], [y0 + 0.98, 0.64, 0.64], [y0 + 1.12, 0.5, 0.5]], m, PALE);
      lathe(out, 'stone', c, [[y1 - 1.02, 0.5, 0.5], [y1 - 0.95, 0.46, 0.46], [y1 - 0.6, 0.62, 0.62], [y1 - 0.55, 0.52, 0.52], [y1 - 0.2, 0.74, 0.74]], m, WARM);
      fbox(out, 'stone', F, -0.66, 0.66, y1 - 0.22, y1 + 0.02, -0.4, 0.86, PALE, { bottom: true });
    }
    // Bays: windows on the four sides, plain panels between.
    const b = (i * Math.PI) / 4,
      e = [Math.cos(b), Math.sin(b)];
    const chord = detail > 1 ? 3.95 : R * Math.cos(Math.PI / n);
    const Bay = facade([e[0] * chord, e[1] * chord], [e[1], -e[0]]);
    if (i % 2 === 0) {
      if (detail < 2) flat(out, 'glass', Bay, -0.7, 0.7, TF + 41, TF + 46, 0.15, FAR);
      else {
        fbox(out, 'stone', Bay, -1.02, 1.02, TF + 40.75, TF + 46.35, -0.4, 0.08, PALE);
        sash(out, facade([e[0] * (chord + 0.08), e[1] * (chord + 0.08)], [e[1], -e[0]]), 0, [TF + 41, TF + 46], detail, { w: 1.45 });
        fbox(out, 'stone', Bay, -0.8, 0.8, TF + 46.65, TF + 47.85, -0.4, 0.08, PALE);
        flat(out, 'glass', Bay, -0.55, 0.55, TF + 46.85, TF + 47.65, 0.14, GLASS);
      }
    } else if (detail > 1) {
      fbox(out, 'stone', Bay, -0.85, 0.85, TF + 41, TF + 46.1, -0.4, 0.09, WARM);
      fbox(out, 'stone', Bay, -0.85, 0.85, TF + 46.6, TF + 47.8, -0.4, 0.09, WARM);
    }
  }
  // Scaled stone roof and its crest.
  const y2 = y1 + 2.4;
  if (detail > 1) {
    const m = detail === 3 ? 32 : 16;
    for (let i = 0; i < m; i++) {
      const a = (i * 2 * Math.PI) / m,
        d = [Math.cos(a), Math.sin(a)],
        F = facade([d[0] * 5.3, d[1] * 5.3], [d[1], -d[0]]),
        h = detail === 3 ? 0.36 : 0.7;
      for (const w of [1, -1]) {
        const p = [F.P(-h, y2, w * 0.05), F.P(h, y2, w * 0.05), F.P(h * 0.75, y2 + 0.5, w * 0.05), F.P(-h * 0.75, y2 + 0.5, w * 0.05)];
        const q = [F.P(-h * 0.75, y2 + 0.5, w * 0.05), F.P(h * 0.75, y2 + 0.5, w * 0.05), F.P(0, y2 + 0.85, w * 0.05)];
        quad4(out, 'stone', ...(w > 0 ? p : p.reverse()), PALE);
        tri(out, 'stone', ...(w > 0 ? q : q.reverse()), PALE);
      }
    }
  }
  ring('stone', detail ? [[y2 - 0.1, 5.3], [y2 + 0.05, 5], [y2 + 0.9, 3.7], [y2 + 1.8, 2.3], [y2 + 2.6, 1.3], [y2 + 3.3, 0.8]] : [[y2 - 0.1, 5.2], [y2 + 1.6, 2.4], [y2 + 3.3, 0.8]], TOWER, detail === 3 ? 24 : n);
  const y3 = y2 + 3.2;
  if (detail > 1) {
    const k = detail === 3 ? 12 : 8;
    ring('stone', [[y3, 0.8], [y3 + 0.5, 0.55], [y3 + 1.5, 0.7], [y3 + 1.9, 1.5], [y3 + 2.05, 1.45], [y3 + 2.1, 0.6], [y3 + 2.7, 0.5], [y3 + 3.1, 0.95], [y3 + 3.25, 0.9], [y3 + 3.3, 0.35], [y3 + 4.1, 0.3], [y3 + 4.3, 0.12]], PALE, k);
  } else ring('stone', [[y3, 0.8], [y3 + 1.9, 1], [y3 + 4.3, 0.15]], PALE, detail ? 6 : 4);
  if (detail > 0) lathe(out, 'trim', [0, 0], [[y3 + 4, 0.1, 0.1], [TF + 66.8, 0.06, 0.06]], detail > 1 ? 6 : 4, rgb('e8e6df'));
  if (detail === 3) lathe(out, 'trim', [0, 0], [[TF + 66.7, 0.02, 0.02], [TF + 66.85, 0.17, 0.17], [TF + 67, 0.02, 0.02]], 6, rgb('c9a94f'));
}

function build(out, detail) {
  body(out, detail);
  terrace(out, detail);
  tower(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'ashlar', 'copper', 'trim', 'glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
