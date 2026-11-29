import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  cityWallBuilders,
  surfaces as wallSurfaces,
} from '../../../../../structure-catalog/derbent-city-wall-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ...wallSurfaces,
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97 },
  shadow: { slot: 'door', localRef: 'masonry-void', roughness: 0.96 },
};
const C = { stone: rgb('aca397'), light: rgb('bdb2a3'), clay: rgb('a37661'), dark: rgb('494237') };
const walls = cityWallBuilders(site);

function vault(out, detail) {
  const { width, top, depth } = site.vault;
  const Y = site.grade,
    F = facade(site.origin, site.axis);
  const [x, , z] = F.P(0, 0, depth / 2),
    W = facade([x, z], site.axis);
  const span = 3.34,
    rise = width / 2,
    y = Y + 2.16;
  openArcade(
    out,
    { ...W, length: span * 2 },
    {
      count: 1,
      start: -span,
      end: span,
      top: Y + top,
      spring: y,
      bottom: Y - 1.49,
      depth,
      openRatio: rise / (span * 2),
      steps: [5, 9, 13, 18][detail],
      slot: 'rubble',
      color: C.stone,
    },
  );
  const inner = roundArch(rise, [6, 9, 16, 24][detail]);
  const outer = roundArch(rise + 0.48, [6, 9, 16, 24][detail]);
  for (let i = 1; i < inner.length; i++) {
    const [a, h] = inner[i - 1],
      [b, k] = inner[i],
      [u, p] = outer[i - 1],
      [v, q] = outer[i];
    quad4(
      out,
      'brick',
      W.P(a, y + h, 0.107),
      W.P(b, y + k, 0.118),
      W.P(v, y + q, 0.098),
      W.P(u, y + p, 0.095),
      C.clay,
    );
  }
  for (const s of [-1, 1]) {
    const X = s * (rise + 0.231);
    fbox(out, 'brick', W, X - 0.224, X + 0.224, Y + 0.32, y, -0.12, 0.109, C.clay);
  }
  const merlons = detail ? 5 : 3;
  for (let i = 0; i < merlons; i++) {
    if (i === 2 && detail) continue;
    const u = -span + ((i + 0.5) * span * 2) / merlons;
    fbox(
      out,
      'rubble',
      W,
      u - 0.44,
      u + 0.43,
      Y + top - 0.16,
      Y + top + [0.71, 0.32, 0.5, 0.48, 0.8][i],
      -depth * 0.62,
      -0.055,
      C.light,
    );
  }
}

function ashlarDetails(out, detail) {
  if (detail < 2) return;
  for (const run of site.runs) {
    const data = run.samples[2];
    for (let i = 1; i < data.length; i++) {
      const a = data[i - 1],
        b = data[i],
        A = wallFace(a.p, b.p);
      if (A.length < 0.33) continue;
      const face = ([x, z]) => [x + 1.255 * A.normal[0], z + 1.255 * A.normal[1]];
      const W = wallFace(face(a.p), face(b.p));
      const low = Math.max(a.base, b.base),
        high = Math.min(a.top, b.top);
      for (const fract of [0.39, 0.56, 0.77]) {
        const y = low + fract * (high - low);
        fbox(
          out,
          'brick',
          W,
          0.021,
          W.length - 0.02,
          y,
          y + 0.081 + (i % 2) * 0.057,
          -0.12,
          0.038 + (i % 3) * 0.041,
          C.clay,
        );
      }
      if (i % 3 === 0) {
        const u = W.length * 0.69,
          y = high - 0.26;
        fbox(out, 'ashlar', W, u - 0.2, u + 0.14, y - 0.44, y, -0.072, 0.132, C.light);
      }
    }
  }
}

function tower(out, detail) {
  const { ring, grade, roof, base, center } = site.tower;
  const outer = outwardRing(ring),
    peak = grade + roof;
  const inner = outer.map((a) => a.map((x, i) => center[i] + (x - center[i]) * 0.65));
  extrude(out, 'rubble', outer, base, peak - 1.34, C.stone, { holes: [inner] });
  const caps = [0.62, 1.14, 0.81, 1.34];
  for (const [i, a] of outer.entries()) {
    const W = wallFace(a, outer[(i + 1) % outer.length]);
    fbox(out, 'rubble', W, 0, W.length, peak - 1.49, peak - 1.34 + caps[i], -1.06, 0, C.stone);
    if (!detail) continue;
    opening(out, W, W.length * 0.58, grade + 2.85, 0.58, 1.74, {
      head: 'round',
      d: 0.025,
      glass: C.dark,
      glassSlot: 'shadow',
      frameSlot: 'brick',
      frameWidth: 0.075,
      frame: C.clay,
      sill: false,
    });
    for (let j = 0; j < (detail > 1 ? 6 : 3); j++) {
      const y = grade + 0.92 + j * (detail > 1 ? 0.77 : 1.34);
      const u = W.length * ((j + i) % 3) * 0.23;
      fbox(
        out,
        'brick',
        W,
        u,
        Math.min(W.length, u + W.length * 0.49),
        y - 0.03,
        y + 0.12,
        -0.09,
        0.06,
        C.clay,
      );
    }
  }
}

function build(output, level, detail) {
  walls[level](output);
  const out = withFootprintCaps(output);
  vault(out, detail);
  ashlarDetails(out, detail);
  tower(out, detail);
}
export const buildSkyline = (out) => build(out, 'buildSkyline', 0);
export const buildDistrict = (out) => build(out, 'buildDistrict', 1);
export const buildStreet = (out) => build(out, 'buildStreet', 2);
export const buildCloseup = (out) => build(out, 'buildCloseup', 3);
export const buildMaster = buildCloseup;
