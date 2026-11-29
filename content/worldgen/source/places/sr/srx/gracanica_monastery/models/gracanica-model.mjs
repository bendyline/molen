import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  roundArch,
  tower,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.72 },
};

const stone = rgb('ad967c');
const warm = rgb('ac7f67');
const band = rgb('a57863');
const brick = rgb('b1856e');
const pale = rgb('c0a28b');
const roof = rgb('76726c');
const iron = rgb('6a6459');
const sash = rgb('866550');
const glass = rgb('617078');
const front = wallFace(...site.front);
const mid = front.length / 2;
const H = (height) => site.grade + height;
const p = (x, y, z) => front.P(z + mid, H(y), -x);
const xz = ([x, , z]) => [x, z];
const rectangle = (a, b, c, d) =>
  [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ].map(([x, z]) => xz(p(x, 0, z)));
const face = (x, a, b) => wallFace(xz(p(x, 0, a)), xz(p(x, 0, b)));
const axisFace = (a, b, z) => wallFace(xz(p(a, 0, z)), xz(p(b, 0, z)));

function barrel(out, F, center, width, depth, base, rise, level, wall = brick) {
  const count = [4, 6, 10, 16][level];
  const curve = Array.from({ length: count + 1 }, (_, i) => {
    const angle = (i / count) * Math.PI;
    return [center - (Math.cos(angle) * width) / 2, base + Math.sin(angle) * rise];
  });
  const P = (u, y, d) => F.P(u, H(y), d);
  for (let i = 0; i < count; i++) {
    const [u, y] = curve[i];
    const [v, h] = curve[i + 1];
    quad4(
      out,
      'roof',
      P(u, y + 0.055, 0.12),
      P(v, h + 0.055, 0.12),
      P(v, h + 0.055, -depth),
      P(u, y + 0.055, -depth),
      roof,
    );
    if (i === 0)
      out.addTriangle(
        'brick',
        'palette:#ffffff',
        [P(u, base, 0), P(v, base, 0), P(v, h + 0.055, 0)],
        [F.normal[0], 0, F.normal[1]],
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        wall,
      );
    else
      quad4(
        out,
        'brick',
        P(u, base - 0.015, 0),
        P(v, base - 0.015, 0),
        P(v, h + 0.055, 0),
        P(u, y + 0.055, 0),
        wall,
      );
    if (level >= 1)
      for (const [offset, color] of [
        [0.18, band],
        [0.37, pale],
      ]) {
        const A = u + (center - u) * (offset / width);
        const B = v + (center - v) * (offset / width);
        quad4(
          out,
          'brick',
          P(A, y - offset, 0.052),
          P(B, h - offset, 0.052),
          P(B, h - offset + 0.11, 0.052),
          P(A, y - offset + 0.11, 0.052),
          color,
        );
      }
  }
}

function pane(out, F, center, base, width, height, level, glazing = false) {
  if (level === 1) {
    const half = width / 2;
    const top = roundArch(half, 5)
      .reverse()
      .map(([u, y]) => F.P(center + u, H(base + height - half + y), 0.04));
    fan(
      out,
      'shade',
      [F.P(center - half, H(base), 0.04), F.P(center + half, H(base), 0.04), ...top],
      glazing ? glass : iron,
    );
    return;
  }
  opening(out, F, center, H(base), width, height, {
    width,
    head: 'round',
    glassSlot: 'shade',
    frameSlot: glazing ? 'trim' : 'brick',
    frameWidth: glazing ? 0.095 : 0.14,
    frameDepth: 0.11,
    glass: glazing ? glass : iron,
    frame: glazing ? sash : band,
    mullions: glazing && level >= 2 ? 1 : 0,
    transoms: glazing && level >= 2 ? 4 : 0,
    sill: true,
  });
}

function westNarthex(out, level) {
  for (const [u, width, rise] of [
    [2.42, 4.55, 1.37],
    [mid, 4.62, 2.27],
    [front.length - 2.42, 4.55, 1.37],
  ])
    barrel(out, front, u, width, 6.68, 5.9, rise, level, warm);
  if (level < 1) return;
  for (const [u, width, top] of [
    [1.75, 0.85, 4.36],
    [3.35, 0.94, 4.36],
    [5.37, 0.48, 4.4],
    [mid, 1.33, 4.82],
    [front.length - 5.37, 0.48, 4.4],
    [front.length - 3.35, 0.94, 4.36],
    [front.length - 1.75, 0.85, 4.36],
  ])
    pane(out, front, u, 0.42, width, top, level, true);
  for (const u of [0.43, 4.68, front.length - 4.68, front.length - 0.43])
    fbox(out, 'stone', front, u - 0.19, u + 0.19, H(0.22), H(5.89), 0.01, 0.17, stone);
}

function drums(out, mesh, level) {
  const rotation = Math.atan2(site.east[1], site.east[0]) + Math.PI / 8;
  for (const { x, z, base, radius, shaft, cap } of site.domes) {
    const center = xz(p(x, 0, z));
    const eave = base + shaft;
    const top = eave + cap;
    const ring = tower(mesh, 'brick', center, radius, 8, H(base), H(eave), brick, {
      rotation,
      top: false,
    });
    const profile =
      level === 0
        ? [
            [eave, 1.065],
            [eave + cap * 0.73, 0.63],
            [top, 0],
          ]
        : [
            [eave, 1.065],
            [eave + cap * 0.32, 0.86],
            [eave + cap * 0.68, 0.64],
            [eave + cap * 0.9, 0.36],
            [top, 0],
          ];
    lathe(
      out,
      'roof',
      center,
      profile.map(([y, r]) => [H(y), r * radius, r * radius]),
      level < 2 ? 8 : 16,
      roof,
      { rotation },
    );
    const pole = wallFace(xz(p(x, 0, z - 0.6)), xz(p(x, 0, z + 0.6)));
    fbox(out, 'trim', pole, 0.55, 0.65, H(top - 0.06), H(top + 0.88), -0.045, 0.045, iron);
    fbox(out, 'trim', pole, 0.29, 0.91, H(top + 0.48), H(top + 0.57), -0.042, 0.042, iron);
    if (level < 1) continue;
    for (let i = 0; i < ring.length; i++) {
      const F = wallFace(ring[(i + 1) % ring.length], ring[i]);
      const h = shaft * 0.74;
      pane(out, F, F.length / 2, base + shaft * 0.12, F.length * (i % 2 ? 0.27 : 0.41), h, level);
      if (level >= 2)
        for (const u of [0.13, F.length - 0.13])
          fbox(
            out,
            'brick',
            F,
            u - 0.065,
            u + 0.065,
            H(base + 0.18),
            H(base + h),
            0.02,
            0.112,
            pale,
          );
    }
  }
}

function church(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'stone', site.outline, H(-0.56), H(0.21), pale);
  extrude(mesh, 'stone', site.outline, H(0.21), H(5.9), stone);
  westNarthex(out, level);
  const body = rectangle(6.65, 23.74, -6.78, 6.78);
  extrude(mesh, 'brick', body, H(5.875), H(8.52), warm, { topSlot: 'roof', topColor: roof });
  for (const x of [11.05, 20])
    for (const z of [-4.34, 4.34]) {
      const base = rectangle(x - 1.89, x + 1.89, z - 1.92, z + 1.92);
      extrude(mesh, 'brick', base, H(8.39), H(9.79), brick, { topSlot: 'roof', topColor: roof });
    }
  const cross = rectangle(7.52, 22.78, -3.16, 3.16);
  extrude(mesh, 'brick', cross, H(8.5), H(10.95), brick);
  const east = face(22.78, 3.12, -3.12),
    west = face(7.52, -3.12, 3.12);
  barrel(out, east, east.length / 2, east.length, 7.05, 10.95, 2.47, level);
  barrel(out, west, west.length / 2, west.length, 8.25, 10.95, 2.47, level);
  if (level >= 1) {
    for (const F of [east, west])
      for (const [offset, height] of [
        [-0.75, 1.35],
        [0, 1.88],
        [0.75, 1.35],
      ])
        pane(out, F, F.length / 2 + offset, 9.09, 0.39, height, level);
  }
  const south = axisFace(14.0, 17.4, 6.76),
    north = axisFace(17.4, 14.0, -6.76);
  for (const F of [south, north]) {
    fbox(out, 'brick', F, 0, F.length, H(8.45), H(10.94), -4.1, 0.012, brick);
    barrel(out, F, F.length / 2, F.length, 4.25, 10.94, 1.47, level);
    if (level >= 1) pane(out, F, F.length / 2, 8.85, 0.77, 2.53, level);
  }
  const apse = face(26.54, 2.86, -2.86);
  barrel(out, apse, apse.length / 2, apse.length, 4.1, 5.9, 1.64, level, warm);
  if (level >= 1) {
    pane(out, apse, apse.length / 2, 2.8, 0.69, 2.54, level);
    for (const F of [axisFace(0, 26.55, 7.02), axisFace(26.55, 0, -7.02)]) {
      for (const u of [2.55, 8.4, 13.25, 18.7, 23.45])
        pane(out, F, u, 2.29 + 0.12 * (u > 5), 0.79, u < 5 ? 3.09 : 2.4, level, u < 5);
      for (const y of [1.91, 5.81])
        fbox(out, 'brick', F, 0.04, F.length - 0.04, H(y), H(y + 0.085), -0.034, 0.087, band);
    }
  }
  drums(out, mesh, level);
}

export const buildSkyline = (out) => church(out, 0);
export const buildDistrict = (out) => church(out, 1);
export const buildStreet = (out) => church(out, 2);
export const buildCloseup = (out) => church(out, 3);
export const buildMaster = buildCloseup;
