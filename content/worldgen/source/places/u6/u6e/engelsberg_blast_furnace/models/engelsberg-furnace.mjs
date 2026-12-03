import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  siding: { slot: 'wall', graph: 'wood_vertical', roughness: 0.98 },
  logs: { slot: 'wall', graph: 'wood_log', roughness: 0.98 },
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.94, metallic: 0.04 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
  chimney: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
};
const { along, across } = site.axes;
const { outer, ramp } = site;
const local = ([u, v]) => [u * along[0] + v * across[0], u * along[1] + v * across[1]];
const P = (x, z, y) => {
  const p = local([x, z]);
  return [p[0], y, p[1]];
};
const red = rgb('99523d'),
  redDark = rgb('7c4331'),
  pale = rgb('d5cdb6'),
  beamRed = rgb('814432');
const soot = rgb('363b38'),
  rock = rgb('888277'),
  plank = rgb('856b52'),
  rail = rgb('9e8870');
const tin = rgb('b5b7ad'),
  dark = rgb('34383a');
const roofTints = ['505052', '555658', '4d4f52', '545354', '595858', '4e5053'].map(rgb);
const redTints = ['94523e', '9a573f', '9d573f', '9d543a', '995139', '9b583e'].map(rgb);
const terrace = {
  x0: outer.x0,
  x1: outer.x1,
  z0: -2.89,
  z1: outer.south,
  base: -0.72,
  sock: 0.64,
  eave: 4.04,
  ridge: 7.22,
};
const annex = {
  x0: outer.x0,
  x1: -0.95,
  z0: outer.north,
  z1: -10.0,
  base: -0.72,
  sock: 0.55,
  eave: 4.08,
  ridge: 6.85,
};
const junction = {
  x0: outer.x0,
  x1: 1.93,
  z0: -10.06,
  z1: -2.84,
  base: -0.66,
  sock: 0.74,
  eave: 4.83,
  ridge: 6.93,
};
const furnace = {
  x0: -10.2,
  x1: 0.2,
  z0: -6.92,
  z1: 4.99,
  base: 3.7,
  sock: 6.48,
  eave: 14.1,
  ridge: 17.47,
};
const roaster = {
  x0: -10.23,
  x1: -1.08,
  z0: -17.72,
  z1: -7.23,
  base: 3.64,
  sock: 5.5,
  eave: 10.5,
  ridge: 12.3,
};
const rectangle = ({ x0, x1, z0, z1 }) =>
  [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ].map(local);
const ringFaces = (b) => {
  const r = outwardRing(rectangle(b));
  return r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
};
function panel(out, slot, F, l, r, y0, y1, c, d = 0) {
  if (l >= r || y0 >= y1) return;
  quad4(out, slot, F.P(l, y0, d), F.P(r, y0, d), F.P(r, y1, d), F.P(l, y1, d), c);
}
function boards(out, F, l, r, a, b, tier, seed) {
  if (tier < 2) return;
  const size = tier === 2 ? 0.41 : 0.22,
    count = Math.ceil((r - l) / size);
  for (let k = 0; k < count; k++) {
    const left = l + ((r - l) * k) / count + 0.008,
      right = l + ((r - l) * (k + 1)) / count - 0.009;
    panel(
      out,
      'siding',
      F,
      left,
      right,
      a + 0.02,
      b - 0.015,
      redTints[(k * 5 + seed) % redTints.length],
      0.012,
    );
  }
}
function portal(out, F, tier, mid, width, bottom, top, archHeight) {
  const r = width / 2,
    lo = mid - r,
    hi = mid + r,
    arch = roundArch(r, tier === 3 ? 8 : 4);
  if (tier < 2) {
    panel(out, 'iron', F, lo, hi, bottom, top + archHeight * 0.36, dark, 0.026);
    return;
  }
  const low = top - 0.17;
  panel(out, 'wood', F, lo, hi, bottom, low, rgb('554e40'), 0.029);
  for (let j = 0; j < arch.length - 1; j++) {
    const [x, y] = arch[j],
      [u, v] = arch[j + 1];
    tri(
      out,
      'iron',
      F.P(mid, top, 0.033),
      F.P(mid + u, top + (v * archHeight) / r, 0.033),
      F.P(mid + x, top + (y * archHeight) / r, 0.033),
      dark,
    );
    quad4(
      out,
      'stucco',
      F.P(mid + x, top + (y * archHeight) / r, 0.049),
      F.P(mid + u, top + (v * archHeight) / r, 0.049),
      F.P(mid + u * 1.12, top + ((v * archHeight) / r) * 1.12, 0.052),
      F.P(mid + x * 1.12, top + ((y * archHeight) / r) * 1.12, 0.052),
      pale,
    );
  }
  fbox(out, 'wood', F, lo, hi, low, top, -0.008, 0.077, plank);
  if (tier === 3) {
    for (const [dx, h] of [
      [-0.54, 0.57],
      [-0.27, 0.79],
      [0, 0.96],
      [0.27, 0.79],
      [0.54, 0.57],
    ]) {
      beam(
        out,
        'stucco',
        F.P(mid, top, 0.073),
        F.P(mid + dx * r, top + h * archHeight, 0.073),
        0.045,
        0.025,
        pale,
      );
    }
    fbox(out, 'wood', F, mid - 0.018, mid + 0.018, bottom, low, -0.006, 0.052, soot);
  }
}
function roof(out, b, tier, shade, overhang = 0.23) {
  const c = (b.x0 + b.x1) / 2;
  const a = local([c, b.z1]),
    end = local([c, b.z0]);
  gableRoof(out, 'roof', a, end, b.x1 - b.x0, b.eave, b.ridge, roofTints[shade], {
    overhang,
    endSlot: 'siding',
    endColor: red,
  });
  if (tier < 2) return;
  for (const edge of [b.x0 - overhang, b.x1 + overhang]) {
    const yf = b.eave - (overhang * (b.ridge - b.eave)) / ((b.x1 - b.x0) / 2);
    beam(
      out,
      'wood',
      P(edge, b.z0 - overhang, yf - 0.065),
      P(edge, b.z1 + overhang, yf - 0.065),
      0.095,
      0.12,
      redDark,
    );
  }
  if (tier !== 3) return;
  const count = Math.round((b.z1 - b.z0) / 0.65);
  for (let i = 0; i < count; i++) {
    const z = b.z0 + ((i + 0.5) * (b.z1 - b.z0)) / count;
    for (const x of [b.x0 - 0.2, b.x1 + 0.2]) {
      const yf = b.eave - (0.2 * (b.ridge - b.eave)) / ((b.x1 - b.x0) / 2);
      beam(
        out,
        'roof',
        P(x, z, yf + 0.025),
        P(c, z, b.ridge + 0.025),
        0.028,
        0.017,
        roofTints[(shade + i) % roofTints.length],
      );
    }
  }
}
function range(out, b, tier, idx) {
  const r = rectangle(b);
  extrude(out, 'stone', r, b.base, b.sock, rock, { top: false });
  const fs = ringFaces(b);
  for (let i = 0; i < fs.length; i++) {
    const F = fs[i];
    panel(out, 'siding', F, 0, F.length, b.sock, b.eave, redTints[(idx + i) % redTints.length]);
    boards(out, F, 0, F.length, b.sock, b.eave, tier, idx + i);
  }
  if (idx === 0) portal(out, fs[1], tier, fs[1].length * 0.43, 3.22, b.sock, 2.24, 1.21);
  if (idx === 1) portal(out, fs[0], tier, fs[0].length * 0.62, 1.46, b.sock, 2.5, 0.46);
  roof(out, b, tier, idx);
}

function upperShaft(out, tier) {
  const r = rectangle(furnace),
    fs = ringFaces(furnace);
  extrude(out, 'logs', r, furnace.base, 6.51, redDark, { top: false });
  for (let i = 0; i < fs.length; i++) {
    const F = fs[i],
      l = F.length;
    panel(out, 'stucco', F, 0, l, 6.46, 10.77, pale);
    panel(out, 'siding', F, 0, l, 10.71, furnace.eave, red);
    boards(out, F, 0, l, 10.73, furnace.eave, tier, i);
    if (i === 0) {
      const u = (ramp.north + ramp.south) * 0.5 - furnace.z0;
      panel(out, 'iron', F, u - 1.1, u + 1.1, ramp.high, 12.62, dark, 0.028);
      if (tier > 0) {
        fbox(out, 'wood', F, u - 1.23, u - 1.06, ramp.high, 12.74, 0.021, 0.104, redDark);
        fbox(out, 'wood', F, u + 1.06, u + 1.23, ramp.high, 12.74, 0.021, 0.104, redDark);
        fbox(out, 'wood', F, u - 1.22, u + 1.22, 12.6, 12.77, 0.019, 0.125, redDark);
      }
    }
    fbox(out, 'wood', F, 0, l, 6.39, 6.67, -0.03, 0.14, beamRed);
    fbox(out, 'wood', F, 0, l, 10.53, 10.84, -0.03, 0.18, beamRed);
    if (tier === 0) continue;
    for (const x of [0.19, l * 0.5, l - 0.19])
      fbox(out, 'wood', F, x - 0.125, x + 0.125, 6.62, 10.63, -0.03, 0.055, beamRed);
    for (const [a, b] of [
      [0.24, l * 0.5 - 0.14],
      [l - 0.25, l * 0.5 + 0.14],
    ])
      beam(out, 'wood', F.P(a, 6.6, 0.036), F.P(b, 10.58, 0.036), 0.19, 0.13, beamRed);
    if (i === 0 || i === 1) portal(out, F, tier, l * 0.69, 1.0, 8.2, 9.16, 0.46);
  }
  roof(out, furnace, tier, 3, 0.25);
  const duct = facade(local([1.43, 5.2]), along);
  fbox(out, 'chimney', duct, 0, 1.32, 4.31, 8.12, -0.98, 0.12, pale);
  if (tier > 0) {
    fbox(out, 'chimney', duct, -0.07, 1.39, 8.03, 8.19, -1.02, 0.18, tin);
    beam(out, 'chimney', P(2.09, 4.67, 7.2), P(0.08, 4.66, 8.69), 0.69, 0.61, tin);
  }
  if (tier > 1) {
    for (let h = 3.95; h < 6.45; h += 0.24) {
      const F = fs[0];
      fbox(out, 'logs', F, -0.07, F.length + 0.085, h, h + 0.17, -0.04, 0.075, redDark);
    }
    const F = fs[1],
      x = F.length * 0.79;
    beam(out, 'iron', F.P(x, 6.65, 0.4), F.P(x, 9.45, 0.08), 0.36, 0.24, soot);
    if (tier === 3)
      beam(out, 'chimney', F.P(x - 0.31, 6.7, 0.65), F.P(x + 0.05, 6.74, 0.45), 0.52, 0.29, tin);
  }
}

function roastingTower(out, tier) {
  range(out, roaster, tier, 2);
  const c = local([-5.71, -12.59]);
  const n = [6, 10, 14, 22][tier];
  lathe(
    out,
    'chimney',
    c,
    [
      [10.93, 1.19, 1.19],
      [11.52, 1.03, 1.03],
      [13.75, 0.86, 0.86],
      [15.69, 0.69, 0.69],
    ],
    n,
    tin,
  );
  lathe(
    out,
    'iron',
    c,
    [
      [15.67, 0.8, 0.8],
      [15.84, 0.78, 0.78],
    ],
    n,
    soot,
  );
  if (tier > 0) {
    for (const [y, r] of [
      [12.0, 1.03],
      [12.83, 0.96],
      [13.67, 0.91],
      [14.6, 0.83],
    ])
      lathe(
        out,
        'chimney',
        c,
        [
          [y, r, r],
          [y + 0.053, r, r],
        ],
        n,
        pale,
        { capTop: false },
      );
    beam(out, 'iron', P(-5.71, -12.59, 15.81), P(-5.42, -12.69, 16.53), 0.065, 0.065, soot);
  }
}

const deckHeight = (x) =>
  ramp.low + ((ramp.high - ramp.low) * (x - ramp.west)) / (ramp.east - ramp.west);
function raisedRun(out, tier) {
  const { west, east, north, south, supports } = ramp;
  const low = deckHeight(west),
    high = deckHeight(east),
    middle = (north + south) * 0.5;
  quad4(
    out,
    'wood',
    P(west, south, low),
    P(east, south, high),
    P(east, north, high),
    P(west, north, low),
    plank,
  );
  quad4(
    out,
    'wood',
    P(west, north, low - 0.23),
    P(east, north, high - 0.23),
    P(east, south, high - 0.23),
    P(west, south, low - 0.23),
    soot,
  );
  for (const z of [north, south]) {
    beam(out, 'wood', P(west, z, low - 0.15), P(east, z, high - 0.15), 0.19, 0.29, plank);
    beam(out, 'wood', P(west, z, low + 1.02), P(east, z, high + 1.02), 0.115, 0.14, rail);
    if (tier > 0)
      beam(out, 'wood', P(west, z, low + 0.55), P(east, z, high + 0.55), 0.074, 0.091, rail);
    const posts = tier === 0 ? 5 : tier === 1 ? 9 : 14;
    for (let j = 0; j <= posts; j++) {
      const x = west + ((east - west) * j) / posts,
        y = deckHeight(x);
      beam(out, 'wood', P(x, z, y - 0.18), P(x, z, y + 1.05), 0.105, 0.115, rail);
    }
  }
  for (const { u, grade, span } of supports) {
    const y = deckHeight(u),
      sides = [middle - span * 0.5, middle + span * 0.5];
    const s = { x0: u - 0.6, x1: u + 0.61, z0: sides[0] - 0.59, z1: sides[1] + 0.56 };
    const footprint = rectangle(s),
      ring = outwardRing(footprint);
    extrude(out, 'stone', ring, grade - 0.37, grade + 0.39, rock, { top: false });
    quad4(out, 'stone', ...[...ring].map(([x, z]) => [x, grade + 0.39, z]), rock);
    for (const [j, z] of sides.entries()) {
      const tip = j === 0 ? north : south;
      beam(out, 'wood', P(u, z, grade + 0.36), P(u, tip, y - 0.19), 0.24, 0.29, plank);
      beam(
        out,
        'wood',
        P(u, z, grade + 0.43),
        P(u, j === 0 ? south : north, y - 0.28),
        0.155,
        0.16,
        rail,
      );
      if (tier > 0)
        beam(
          out,
          'wood',
          P(u, z, grade + 0.47),
          P(u + 2.37, tip, deckHeight(u + 2.37) - 0.21),
          0.17,
          0.19,
          plank,
        );
    }
    if (tier > 1)
      beam(
        out,
        'wood',
        P(u, north - 0.28, y - 0.18),
        P(u, south + 0.28, y - 0.18),
        0.26,
        0.28,
        redDark,
      );
  }
  if (tier < 2) return;
  for (const dz of [-0.43, 0.43])
    beam(
      out,
      'iron',
      P(west, middle + dz, low + 0.057),
      P(east, middle + dz, high + 0.057),
      0.061,
      0.052,
      soot,
    );
  for (let u = west + 0.4; u < east - 0.18; u += tier === 3 ? 0.5 : 0.93) {
    const y = deckHeight(u);
    beam(
      out,
      'wood',
      P(u, middle - 0.65, y + 0.023),
      P(u, middle + 0.65, y + 0.023),
      0.114,
      0.047,
      rail,
    );
  }
}
function build(out, tier) {
  for (const [i, b] of [terrace, annex, junction].entries()) range(out, b, tier, i);
  roastingTower(out, tier);
  upperShaft(out, tier);
  raisedRun(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
