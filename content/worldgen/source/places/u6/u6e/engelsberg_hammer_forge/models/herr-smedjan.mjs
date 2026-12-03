import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ochre: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.96 },
  clay: { slot: 'roof', graph: 'clay_fired', roughness: 0.93 },
  red: { slot: 'wall', graph: 'wood_vertical', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  dark: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.96 },
};
const { along, across } = site.axes;
const { primary: b, wing: w } = site;
const XY = ([u, v]) => [u * along[0] + v * across[0], u * along[1] + v * across[1]];
const P = (x, z, y) => {
  const v = XY([x, z]);
  return [v[0], y, v[1]];
};
const limestone = rgb('d4ccad'),
  plaster = rgb('cbbb8a'),
  rich = rgb('c9b27f');
const moss = rgb('9f9872'),
  white = rgb('d9d4c6'),
  rust = rgb('9c573f'),
  dark = rgb('2e2f2a');
const fadedRed = rgb('884c38'),
  wood = rgb('5b4b3e'),
  granite = rgb('91877a'),
  slate = rgb('53534e');
const roofColors = ['a96d55', 'a1634e', 'a66e55', 'a2715d', 'ad775a', 'a76b53', 'a76851'].map(rgb);
const tiles = (tier) => [3.7, 1.78, 0.93, 0.42][tier];
function panel(out, slot, F, l, r, lo, hi, color, d = 0) {
  if (l >= r || lo >= hi) return;
  quad4(out, slot, F.P(l, lo, d), F.P(r, lo, d), F.P(r, hi, d), F.P(l, hi, d), color);
}
function rectangle(q) {
  return [
    [q.x0, q.z0],
    [q.x0, q.z1],
    [q.x1, q.z1],
    [q.x1, q.z0],
  ].map(XY);
}
function slopeBox(out, slot, x0, x1, z0, z1, y0, y1, color, top = true) {
  const ring = outwardRing(rectangle({ x0, x1, z0, z1 }));
  extrude(out, slot, ring, y0, y1, color, { top: false });
  if (top)
    fan(
      out,
      slot,
      ring.map(([x, z]) => [x, y1, z]),
      color,
    );
}
function faceSet(q) {
  const ring = outwardRing(rectangle(q));
  return ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
}

function archedLight(out, F, dial, tier) {
  const { c, y, w, rise, kind } = dial,
    h = w * 0.5;
  const n = [3, 5, 8, 11][tier];
  const ring =
    kind === 'ellipse'
      ? Array.from({ length: 4 * n }, (_, j) => [
          h * Math.cos((2 * Math.PI * j) / (4 * n)),
          rise * Math.sin((2 * Math.PI * j) / (4 * n)),
        ])
      : roundArch(h, n)
          .map(([x, up]) => [x, (up / h) * rise])
          .slice()
          .reverse();
  const center = F.P(c, y, 0.036);
  for (let i = 0; i < (kind === 'ellipse' ? ring.length : ring.length - 1); i++) {
    const [a, b] = ring[i],
      [x, z] = ring[(i + 1) % ring.length];
    tri(out, 'dark', center, F.P(c + a, y + b, 0.036), F.P(c + x, y + z, 0.036), dark);
    quad4(
      out,
      'trim',
      F.P(c + x, y + z, 0.056),
      F.P(c + a, y + b, 0.056),
      F.P(c + a * 1.16, y + b * 1.16, 0.11),
      F.P(c + x * 1.16, y + z * 1.16, 0.11),
      limestone,
    );
    if (tier === 0) continue;
    quad4(
      out,
      'timber',
      F.P(c + x, y + z, 0.078),
      F.P(c + a, y + b, 0.078),
      F.P(c + a * 1.038, y + b * 1.038, 0.084),
      F.P(c + x * 1.038, y + z * 1.038, 0.084),
      fadedRed,
    );
  }
  if (kind === 'fan') {
    fbox(out, 'trim', F, c - h * 1.23, c + h * 1.23, y - 0.12, y + 0.022, 0, 0.115, limestone);
    if (tier > 0)
      for (const f of [-0.84, -0.53, 0, 0.53, 0.84]) {
        const r = rise * Math.sqrt(1 - f * f) * 0.94;
        beam(
          out,
          'timber',
          F.P(c, y + 0.006, 0.077),
          F.P(c + f * h, y + r, 0.077),
          0.036,
          0.047,
          limestone,
        );
      }
  } else if (tier > 0) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      beam(
        out,
        'timber',
        F.P(c, y, 0.08),
        F.P(c + Math.cos(a) * h * 0.943, y + Math.sin(a) * rise * 0.947, 0.08),
        0.038,
        0.041,
        limestone,
      );
    }
    if (tier > 1) {
      fbox(out, 'trim', F, c - h * 1.38, c - h * 1.02, y - 0.044, y + 0.027, 0.01, 0.12, limestone);
      fbox(out, 'trim', F, c + h * 1.02, c + h * 1.38, y - 0.044, y + 0.027, 0.01, 0.12, limestone);
    }
  }
}
function pane(out, F, c, y, width, height, tier, frame = fadedRed) {
  const h = width * 0.5;
  panel(out, 'dark', F, c - h, c + h, y, y + height, dark, 0.024);
  if (tier === 0) return;
  for (const u of [c - h, c, c + h])
    fbox(
      out,
      'timber',
      F,
      u - 0.034,
      u + 0.034,
      y - 0.044,
      y + height + 0.054,
      0.014,
      0.079,
      frame,
    );
  const rows = tier === 1 ? 3 : 5;
  for (let i = 0; i <= rows; i++) {
    const lo = y + (i / rows) * height;
    panel(out, 'timber', F, c - h, c + h, lo - 0.027, lo + 0.027, frame, 0.084);
  }
  fbox(out, 'trim', F, c - h - 0.105, c + h + 0.105, y - 0.12, y - 0.036, -0.026, 0.106, limestone);
}
function door(out, F, c, bottom, width, height, tier, color) {
  const h = width * 0.5;
  panel(out, 'dark', F, c - h, c + h, bottom, bottom + height, color, 0.023);
  if (tier === 0) return;
  for (const u of [c - h - 0.044, c, c + h + 0.044])
    fbox(out, 'timber', F, u - 0.034, u + 0.034, bottom, bottom + height, 0.013, 0.056, wood);
  if (tier < 2) return;
  const plankCount = 6;
  for (let j = 0; j < plankCount; j++) {
    const u = c - h + 0.09 + (j * (width - 0.16)) / plankCount;
    panel(
      out,
      'timber',
      F,
      u,
      u + 0.021,
      bottom + 0.015,
      bottom + height - 0.023,
      rgb('3f3f34'),
      0.035,
    );
  }
  fbox(out, 'dark', F, c - 0.145, c + 0.145, bottom + 0.96, bottom + 1.02, 0.022, 0.085, slate);
}
function ridgeRoof(out, q, tier, sideways = false) {
  const midX = (q.x0 + q.x1) / 2,
    midZ = (q.z0 + q.z1) / 2;
  const start = sideways ? XY([q.x0, midZ]) : XY([midX, q.z0]);
  const end = sideways ? XY([q.x1, midZ]) : XY([midX, q.z1]);
  const width = sideways ? q.z1 - q.z0 : q.x1 - q.x0;
  const endSlot = sideways ? 'red' : 'ochre',
    endColor = sideways ? fadedRed : plaster;
  gableRoof(out, 'clay', start, end, width, q.eave, q.ridge, roofColors[0], {
    endSlot,
    endColor,
    overhang: 0.21,
  });
  if (tier < 2) return;
  const count = Math.ceil((sideways ? q.x1 - q.x0 : q.z1 - q.z0) / tiles(tier));
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count,
      a = (sideways ? q.x0 : q.z0) + t * (sideways ? q.x1 - q.x0 : q.z1 - q.z0);
    for (const side of [-1, 1]) {
      const half = width * 0.5;
      const p = sideways
        ? P(a, midZ + side * (half + 0.21), q.eave - (0.21 * (q.ridge - q.eave)) / half)
        : P(midX + side * (half + 0.21), a, q.eave - (0.21 * (q.ridge - q.eave)) / half);
      const e = sideways ? P(a, midZ, q.ridge + 0.023) : P(midX, a, q.ridge + 0.023);
      p[1] += 0.026;
      beam(
        out,
        'clay',
        p,
        e,
        tier === 3 ? 0.093 : 0.046,
        tier === 3 ? 0.035 : 0.025,
        roofColors[(i + (side > 0 ? 0 : 2)) % roofColors.length],
      );
    }
  }
}

function forge(out, tier) {
  const fs = faceSet(b);
  slopeBox(out, 'stone', b.x0, b.x1, b.z0, b.z1, b.base, 0.22, granite, false);
  for (const [i, F] of fs.entries()) {
    panel(out, 'ochre', F, 0, F.length, 0.21, b.eave, i === 1 ? rich : plaster);
    fbox(out, 'trim', F, 0, F.length, b.eave - 0.23, b.eave, -0.045, 0.139, limestone);
    if (tier > 1) {
      for (let j = 0; j < 10; j++) {
        const u = (F.length * (j + 0.22)) / 10;
        panel(
          out,
          'ochre',
          F,
          u,
          u + Math.min(0.29 + (j % 3) * 0.29, F.length / 11),
          0.23,
          0.47 + 0.14 * (j % 4),
          moss,
          0.012 + (j % 2) * 0.004,
        );
      }
    }
  }
  ridgeRoof(out, b, tier);
  const front = fs[1],
    mid = front.length / 2;
  for (const offset of [-2.86, 2.86]) {
    door(out, front, mid + offset, 0.1, 1.88, 2.61, tier, dark);
    archedLight(out, front, { c: mid + offset, y: 4.63, w: 2.24, rise: 0.92, kind: 'fan' }, tier);
  }
  archedLight(out, front, { c: mid, y: 6.45, w: 1.65, rise: 1.02, kind: 'ellipse' }, tier);
  for (const near of [b.z0, b.z1]) {
    const x = near === b.z0 ? b.x1 : b.x0,
      d = near === b.z0 ? -0.058 : 0.058;
    const width = b.x1 - b.x0;
    const P1 = P(x, near + d, b.eave - 0.045),
      center = P((b.x0 + b.x1) * 0.5, near + d, b.ridge - 0.073),
      P2 = P(x + (x === b.x1 ? -width : width), near + d, b.eave - 0.045);
    beam(out, 'trim', P1, center, 0.14, 0.13, limestone);
    beam(out, 'trim', center, P2, 0.14, 0.13, limestone);
  }
  const W = fs[0],
    E = fs[2],
    N = fs[3];
  const l = W.length;
  door(out, W, l * 0.18, 0.08, 1.14, 2.82, tier, wood);
  for (const u of [0.36, 0.54, 0.69, 0.86]) pane(out, W, l * u, 0.91, 1.22, 2.12, tier);
  for (const u of [0.5, 0.78]) pane(out, E, l * u, 0.95, 1.14, 2.04, tier);
  door(out, N, N.length * 0.6, 0.13, 1.58, 2.47, tier, dark);
  if (tier > 1) {
    for (const q of [
      [b.x0 - 0.15, b.z1 - 0.25],
      [b.x0 - 0.15, b.z0 + 0.27],
    ])
      beam(out, 'dark', P(...q, b.eave + 0.03), P(...q, 0.14), 0.076, 0.076, slate);
  }
}

function timberWing(out, tier) {
  const fs = faceSet(w);
  slopeBox(out, 'stone', w.x0, w.x1, w.z0, w.z1, w.base, 0.24, granite, false);
  for (const F of fs) {
    panel(out, 'red', F, 0, F.length, 0.21, w.eave, fadedRed);
    if (tier < 2) continue;
    const hatch = tier === 2 ? 0.42 : 0.22;
    for (let i = 0, u = 0.01; u < F.length - 0.007; u += hatch, i++) {
      panel(
        out,
        'red',
        F,
        u,
        Math.min(F.length - 0.005, u + hatch - 0.014),
        0.25,
        w.eave - 0.04,
        i % 3 ? fadedRed : rust,
        0.012,
      );
    }
  }
  for (const c of [fs[1].length * 0.3, fs[1].length * 0.65])
    pane(out, fs[1], c, 0.85, 1.15, 2.17, tier, limestone);
  door(out, fs[2], fs[2].length * 0.45, 0.1, 1.26, 2.41, tier, wood);
  ridgeRoof(out, w, tier, true);
}

function chimneys(out, tier) {
  const u = b.x0 - 0.81,
    v = b.z0 + 3.56;
  slopeBox(out, 'trim', u - 1.11, u + 0.91, v - 1, v + 1.18, -0.35, 3.0, white);
  slopeBox(out, 'ochre', u - 0.97, u + 0.78, v - 0.84, v + 0.99, 2.92, 5.96, white);
  slopeBox(out, 'trim', u - 0.82, u + 0.66, v - 0.7, v + 0.83, 5.9, 9.31, white);
  for (const [y, x0, x1, z0, z1] of [
    [2.93, -1.16, 0.96, -1.05, 1.23],
    [5.91, -1.04, 0.84, -0.92, 1.04],
    [9.17, -0.95, 0.83, -0.83, 0.96],
  ]) {
    slopeBox(out, 'dark', u + x0, u + x1, v + z0, v + z1, y, y + 0.17, slate);
  }
  const f = facade(XY([u - 1.4, v + 1.21]), along);
  fbox(out, 'trim', f, 0, 2.04, -0.35, 1.48, -1.05, 0.06, white);
  door(out, f, 0.75, -0.02, 0.65, 1.38, tier, dark);
  const x = b.x0 + 4.79,
    z = b.z0 + 11.94;
  slopeBox(out, 'brick', x - 0.55, x + 0.42, z - 0.45, z + 0.52, 6.16, 9.21, rust);
  slopeBox(out, 'dark', x - 0.66, x + 0.55, z - 0.58, z + 0.63, 9.1, 9.29, slate);
  if (tier > 1)
    for (const y of [7.2, 7.34, 8.98])
      slopeBox(out, 'brick', x - 0.61, x + 0.48, z - 0.53, z + 0.57, y, y + 0.08, rust);
}

function brace(out, tier) {
  const x = b.x0,
    z = b.z0 + 16.03;
  for (const k of [-0.63, 0.63]) {
    beam(out, 'timber', P(x - 1.42, z + k, 0.09), P(x - 0.08, z, 3.82), 0.19, 0.21, wood);
  }
  beam(out, 'timber', P(x - 1.36, z - 0.58, 0.82), P(x - 1.36, z + 0.58, 0.82), 0.13, 0.11, wood);
  if (tier > 1)
    beam(out, 'dark', P(x - 0.09, z, 3.86), P(x - 0.05, z + 0.82, 3.81), 0.043, 0.047, dark);
}
function build(out, tier) {
  forge(out, tier);
  timberWing(out, tier);
  chimneys(out, tier);
  brace(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
