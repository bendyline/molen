import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  buildCitadelHipRoof,
  citadelSurfaces,
} from '../../../../../structure-catalog/vietnamese-citadel-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = citadelSurfaces;
const C = {
  wall: rgb('998b78'),
  trim: rgb('b7a790'),
  stone: rgb('a7a39b'),
  ochre: rgb('ba9b6b'),
  roof: rgb('575053'),
  dark: rgb('544d44'),
};
const F = facade(site.origin, site.axis);
const ground = site.grade;
const y = (height) => ground + height;
const point = (u, v) => {
  const [x, , z] = F.P(u, 0, v);
  return [x, z];
};
const rect = (u0, v0, u1, v1) => [point(u0, v0), point(u1, v0), point(u1, v1), point(u0, v1)];
const rampartTop = y(6);

function arch(out, gate, detail) {
  const { u, width, front, back, spring } = gate;
  const r = width * 0.5;
  const n = detail === 0 ? 8 : detail === 1 ? 12 : 18;
  const profile = (angle, radius, v) =>
    F.P(u + radius * Math.cos(angle), y(spring + radius * Math.sin(angle)), v);
  const panel = (slot, a, b, c, d, color) => {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  };
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    const [p, q] = [profile(a, r, front), profile(b, r, front)];
    const [s, t] = [profile(a, r, back), profile(b, r, back)];
    const top = ([x, , z]) => [x, rampartTop, z];
    panel('brick', p, q, top(q), top(p), C.wall);
    panel('brick', t, s, top(s), top(t), C.wall);
    panel('stone', s, t, q, p, C.stone);
    if (detail) {
      panel(
        'stone',
        profile(a, r, front - 0.033),
        profile(b, r, front - 0.033),
        profile(b, r + 0.32, front - 0.033),
        profile(a, r + 0.32, front - 0.033),
        C.trim,
      );
    }
  }
  extrude(out, 'brick', rect(u - r, front, u + r, back), rampartTop - 0.17, rampartTop, C.wall);
}

function stairs(out, detail) {
  const count = detail > 1 ? 22 : detail === 1 ? 16 : 9;
  for (const s of site.stairs) {
    const [l, h] = s.u;
    const [a, b] = s.d;
    const step = (h - l) / count;
    for (let i = 0; i < count; i++) {
      const u = l + i * step;
      const grade = ((h > 0 ? count - i : i + 1) * 6) / count;
      extrude(out, 'stone', rect(u, a, u + step, b), site.foundation, y(grade), C.stone);
    }
  }
}

function pavilion(out, detail) {
  const [lower, upper] = site.upper;
  const end = (level, lo, hi) => {
    extrude(out, 'wall', level.ring, y(lo), y(hi), C.ochre);
    if (!detail) return;
    const ring = outwardRing(level.ring);
    for (const [i, p] of ring.entries()) {
      const W = wallFace(p, ring[(i + 1) % ring.length]);
      const bays = W.length > 12 ? 3 : W.length > 7 ? 2 : 1;
      for (let j = 0; j < bays; j++) {
        const gain = ((j + 0.5) * W.length) / bays;
        opening(
          out,
          W,
          gain,
          y(lo + 0.72),
          Math.min(1.65, (W.length / bays) * 0.43),
          Math.min(1.63, hi - lo - 1),
          {
            d: 0.035,
            glassSlot: 'dark',
            glass: C.dark,
            frameSlot: 'wall',
            frame: C.trim,
            frameWidth: 0.15,
            frameDepth: 0.075,
          },
        );
      }
      fbox(out, 'stone', W, 0, W.length, y(hi - 0.19), y(hi + 0.16), -0.01, 0.14, C.trim);
    }
  };
  end(lower, 6, lower.height);
  const hip = (part, base, rise, scale = 1) => {
    const frame = { p: () => part.center, angle: Math.atan2(site.axis[1], site.axis[0]) };
    buildCitadelHipRoof(out, frame, part.W * scale, part.D * scale, y(base), rise, detail, C.roof);
  };
  hip(lower, lower.height - 0.09, 1.51, 0.63);
  end(upper, 10.52, upper.height - 1);
  hip(upper, upper.height - 1.12, 1.12);
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  for (const [ring, ...holes] of site.walls)
    extrude(out, 'brick', ring, site.foundation, rampartTop, C.wall, { holes });
  for (const opening of site.portals) arch(out, opening, detail);
  stairs(out, detail);
  pavilion(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
