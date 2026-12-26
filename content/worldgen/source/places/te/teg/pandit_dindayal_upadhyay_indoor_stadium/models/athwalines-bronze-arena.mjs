/**
 * Pandit Dindayal Upadhyay Indoor Stadium, Surat: a round arena. Its cream wall is folded into
 * thirty-two bays that catch the light on alternate faces and stands above a shaded ground
 * floor. A shallow ribbed roof rises inside the zigzag parapet.
 *
 * +X is east and +Z south. The mapped ring, OpenStreetMap way 35377030, gives the radius; the
 * published roof height and one open aerial photograph give the levels. See
 * reference-rights/open-review.md.
 */
import {
  abox,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { graph: 'metal_painted', slot: 'wall', roughness: 0.6, metallic: 0.08 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.62, metallic: 0.1 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.25, metallic: 0.1 },
};

const CREAM = rgb('ddd0b0');
const SEAM = rgb('b9ac8d');
const COPING = rgb('ebe2cb');
const ROOF = rgb('a39781');
const RIB = rgb('cabfa6');
const CONCRETE = rgb('c0b8a8');
const PAVING = rgb('aea698');
const SHADE = rgb('3a3733');
const DOOR = rgb('55504a');
const PINK = rgb('b98f78');

const BAYS = 32;
const FOOT = -1.2;
const WALL_FOOT = 4.2;
const RIM = 16.3;
// Radius of the outward ridges and inward valleys, at the foot and at the rim of the wall.
const RIDGE = [49, 47.8];
const VALLEY = [47.3, 46.1];
const CORE = 42.5;
const ROOF_EDGE = [45.2, 15.4];
const ROOF_LINE = [ROOF_EDGE, [30, 19.7], [15, 23], [2.4, 25]];
const TOP = 25.3;

const TAU = Math.PI * 2;
const at = (a, r, y) => [Math.cos(a) * r, y, -Math.sin(a) * r];

function folded(out, tier) {
  const bays = tier > 0 ? BAYS : BAYS / 2;
  const step = TAU / bays;
  // The coping covers the raised band below it.
  const lip = tier > 1 ? 0.1 : 0;
  for (let i = 0; i < bays; i++) {
    const a = i * step;
    for (const [p, q, rp, rq] of [
      [a, a + step / 2, RIDGE, VALLEY],
      [a + step / 2, a + step, VALLEY, RIDGE],
    ]) {
      quad4(
        out,
        'wall',
        at(p, rp[0], WALL_FOOT),
        at(q, rq[0], WALL_FOOT),
        at(q, rq[1], RIM),
        at(p, rp[1], RIM),
        CREAM,
      );
      // Soffit, coping and the inner side of the parapet.
      quad4(
        out,
        'wall',
        at(q, rq[0], WALL_FOOT),
        at(p, rp[0], WALL_FOOT),
        at(p, CORE, WALL_FOOT),
        at(q, CORE, WALL_FOOT),
        SEAM,
      );
      quad4(
        out,
        'wall',
        at(p, rp[1] + lip, RIM),
        at(q, rq[1] + lip, RIM),
        at(q, ROOF_EDGE[0], RIM),
        at(p, ROOF_EDGE[0], RIM),
        COPING,
      );
      quad4(
        out,
        'wall',
        at(q, ROOF_EDGE[0], ROOF_EDGE[1]),
        at(p, ROOF_EDGE[0], ROOF_EDGE[1]),
        at(p, ROOF_EDGE[0], RIM),
        at(q, ROOF_EDGE[0], RIM),
        COPING,
      );
      if (tier < 2) continue;
      // Joints of the wall panels.
      const on = (u, v, d) => {
        const y = WALL_FOOT + (RIM - WALL_FOOT) * v;
        const r0 = rp[0] + (rp[1] - rp[0]) * v + d;
        const r1 = rq[0] + (rq[1] - rq[0]) * v + d;
        const s = at(p, r0, y);
        const e = at(q, r1, y);
        return s.map((c, k) => c + (e[k] - c) * u);
      };
      for (const v of [0.2, 0.4, 0.6, 0.8])
        quad4(
          out,
          'wall',
          on(0, v - 0.004, 0.06),
          on(1, v - 0.004, 0.06),
          on(1, v + 0.004, 0.06),
          on(0, v + 0.004, 0.06),
          SEAM,
        );
      for (const u of [1 / 3, 2 / 3])
        quad4(
          out,
          'wall',
          on(u - 0.01, 0, 0.06),
          on(u + 0.01, 0, 0.06),
          on(u + 0.01, 1, 0.06),
          on(u - 0.01, 1, 0.06),
          SEAM,
        );
      quad4(
        out,
        'wall',
        on(0, 0, 0.1),
        on(1, 0, 0.1),
        on(1, 0.035, 0.1),
        on(0, 0.035, 0.1),
        COPING,
      );
      quad4(
        out,
        'wall',
        on(0, 0.965, 0.1),
        on(1, 0.965, 0.1),
        on(1, 1, 0.1),
        on(0, 1, 0.1),
        COPING,
      );
    }
  }
}

function roof(out, tier) {
  const bays = BAYS;
  const step = TAU / bays;
  // The straight edge of each bay runs on into the wall, so that no slit opens along the parapet.
  const [EDGE, SECOND] = ROOF_LINE;
  const reach = EDGE[0] / Math.cos(step / 2) + 0.03;
  const fall = ((SECOND[1] - EDGE[1]) / (EDGE[0] - SECOND[0])) * (reach - EDGE[0]);
  const line = tier > 0 ? ROOF_LINE : [ROOF_LINE[0], ROOF_LINE[2], ROOF_LINE[3]];
  for (let i = 0; i < bays; i++) {
    const a = i * step;
    const b = a + step;
    for (let j = 0; j + 1 < line.length; j++) {
      const [r0, y0] = line[j];
      const [r1, y1] = line[j + 1];
      const [r, y] = j ? [r0, y0] : [reach, y0 - fall];
      quad4(out, 'roof', at(a, r, y), at(b, r, y), at(b, r1, y1), at(a, r1, y1), ROOF);
      if (tier < 1) continue;
      // A raised rib on every joint.
      const w0 = 0.34 / r0;
      const w1 = 0.3 / Math.max(r1, 3);
      const lift = 0.42;
      if (tier > 1) {
        quad4(
          out,
          'roof',
          at(a - w0, r0, y0),
          at(a, r0, y0 + lift),
          at(a, r1, y1 + lift),
          at(a - w1, r1, y1),
          RIB,
        );
        quad4(
          out,
          'roof',
          at(a, r0, y0 + lift),
          at(a + w0, r0, y0),
          at(a + w1, r1, y1),
          at(a, r1, y1 + lift),
          RIB,
        );
      } else {
        quad4(
          out,
          'roof',
          at(a - w0, r0, y0 + 0.2),
          at(a + w0, r0, y0 + 0.2),
          at(a + w1, r1, y1 + 0.2),
          at(a - w1, r1, y1 + 0.2),
          RIB,
        );
      }
    }
  }
  const n = tier > 0 ? 16 : 8;
  const [r, y] = ROOF_LINE[3];
  const ring = Array.from({ length: n }, (_, i) => (i / n) * TAU);
  ring.forEach((a, i) => {
    const b = i + 1 < n ? ring[i + 1] : TAU;
    quad4(
      out,
      'roof',
      at(a, r + 0.3, y - 0.1),
      at(b, r + 0.3, y - 0.1),
      at(b, r + 0.3, TOP),
      at(a, r + 0.3, TOP),
      RIB,
    );
  });
  fan(
    out,
    'roof',
    ring.map((a) => at(a, r + 0.3, TOP)),
    RIB,
  );
}

function groundFloor(out, tier) {
  const n = tier > 0 ? BAYS : BAYS / 2;
  const step = TAU / n;
  for (let i = 0; i < n; i++) {
    const a = i * step;
    const b = a + step;
    quad4(
      out,
      'glass',
      at(a, CORE, FOOT),
      at(b, CORE, FOOT),
      at(b, CORE, WALL_FOOT),
      at(a, CORE, WALL_FOOT),
      SHADE,
    );
    if (tier < 1) continue;
    const p = at(a, CORE, 0);
    const q = at(b, CORE, 0);
    const F = wallFace([p[0], p[2]], [q[0], q[2]]);
    if (tier > 1) {
      fbox(out, 'concrete', F, 0, 1.6, FOOT, WALL_FOOT, -0.2, 0.25, CONCRETE);
      fbox(out, 'concrete', F, F.length - 1.6, F.length, FOOT, WALL_FOOT, -0.2, 0.25, CONCRETE);
      fbox(out, 'concrete', F, 1.6, F.length - 1.6, 3.1, WALL_FOOT, -0.2, 0.25, CONCRETE);
      for (const u of [0.42, 0.62])
        quad4(
          out,
          'glass',
          F.P(F.length * u - 0.06, FOOT, 0.06),
          F.P(F.length * u + 0.06, FOOT, 0.06),
          F.P(F.length * u + 0.06, 3.1, 0.06),
          F.P(F.length * u - 0.06, 3.1, 0.06),
          DOOR,
        );
    }
    // A pillar under every outward ridge of the wall.
    const c = at(a, 47.6, 0);
    const ray = [Math.cos(a), -Math.sin(a)];
    const s = 0.42;
    const corner = (u, v, y) => [c[0] + ray[0] * u - ray[1] * v, y, c[2] + ray[1] * u + ray[0] * v];
    const box = [
      [s, -s],
      [-s, -s],
      [-s, s],
      [s, s],
    ];
    for (let j = 0; j < 4; j++) {
      const [u0, v0] = box[(j + 1) % 4];
      const [u1, v1] = box[j];
      quad4(
        out,
        'concrete',
        corner(u1, v1, FOOT),
        corner(u0, v0, FOOT),
        corner(u0, v0, WALL_FOOT),
        corner(u1, v1, WALL_FOOT),
        CONCRETE,
      );
    }
  }
}

/** A straight ramp or stair falling outward along the direction of `angle`. */
function approach(out, angle, width, r0, r1, y0, steps) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const P = (r, w, y) => [c * r - s * w, y, -(s * r + c * w)];
  const h = width / 2;
  const n = steps || 1;
  for (let i = 0; i < n; i++) {
    const a = r0 + ((r1 - r0) * i) / n;
    const b = r0 + ((r1 - r0) * (i + 1)) / n;
    const ya = steps ? y0 * (1 - i / n) : y0;
    const yb = steps ? ya : 0.04;
    quad4(out, 'concrete', P(a, -h, ya), P(b, -h, yb), P(b, h, yb), P(a, h, ya), PAVING);
    if (steps)
      quad4(
        out,
        'concrete',
        P(b, -h, i + 1 < n ? y0 * (1 - (i + 1) / n) : FOOT),
        P(b, h, i + 1 < n ? y0 * (1 - (i + 1) / n) : FOOT),
        P(b, h, ya),
        P(b, -h, ya),
        CONCRETE,
      );
    else quad4(out, 'concrete', P(b, -h, FOOT), P(b, h, FOOT), P(b, h, yb), P(b, -h, yb), CONCRETE);
  }
  // Low walls on both sides, a solid prism each.
  for (const e of [-1, 1]) {
    const [w0, w1] = e < 0 ? [-h - 0.4, -h] : [h, h + 0.4];
    const up = (r) => y0 * (1 - (r - r0) / (r1 - r0)) + 0.95;
    quad4(
      out,
      'concrete',
      P(r0, w0, FOOT),
      P(r1, w0, FOOT),
      P(r1, w0, up(r1)),
      P(r0, w0, up(r0)),
      CONCRETE,
    );
    quad4(
      out,
      'concrete',
      P(r1, w1, FOOT),
      P(r0, w1, FOOT),
      P(r0, w1, up(r0)),
      P(r1, w1, up(r1)),
      CONCRETE,
    );
    quad4(
      out,
      'concrete',
      P(r1, w0, FOOT),
      P(r1, w1, FOOT),
      P(r1, w1, up(r1)),
      P(r1, w0, up(r1)),
      CONCRETE,
    );
    quad4(
      out,
      'concrete',
      P(r0, w1, FOOT),
      P(r0, w0, FOOT),
      P(r0, w0, up(r0)),
      P(r0, w1, up(r0)),
      CONCRETE,
    );
    quad4(
      out,
      'concrete',
      P(r0, w0, up(r0)),
      P(r1, w0, up(r1)),
      P(r1, w1, up(r1)),
      P(r0, w1, up(r0)),
      COPING,
    );
  }
}

/** The round gate pavilion in the southeast with its low cone. */
function pavilion(out, x, z, r, tier) {
  const n = tier > 1 ? 16 : 8;
  const p = (i, k, y) => [x + Math.cos((i / n) * TAU) * k, y, z - Math.sin((i / n) * TAU) * k];
  for (let i = 0; i < n; i++) {
    quad4(
      out,
      'concrete',
      p(i, r, FOOT),
      p(i + 1, r, FOOT),
      p(i + 1, r, 4.6),
      p(i, r, 4.6),
      COPING,
    );
    quad4(
      out,
      'concrete',
      p(i + 1, r + 0.5, 4.6),
      p(i, r + 0.5, 4.6),
      p(i, r, 4.6),
      p(i + 1, r, 4.6),
      CONCRETE,
    );
    quad4(
      out,
      'concrete',
      p(i, r + 0.5, 4.6),
      p(i + 1, r + 0.5, 4.6),
      p(i + 1, r + 0.5, 5.2),
      p(i, r + 0.5, 5.2),
      PINK,
    );
    tri(out, 'concrete', p(i, r + 0.5, 5.2), p(i + 1, r + 0.5, 5.2), [x, 6.9, z], PINK);
  }
}

function build(out, tier) {
  folded(out, tier);
  roof(out, tier);
  groundFloor(out, tier);
  if (tier < 1) return;
  // The broad southwestern approach, the stair in the northeast and the small northern porch.
  approach(out, Math.atan2(-54, -37), 15, 42.7, 65.5, 1.6, 0);
  approach(out, Math.atan2(54.4, 30.8), 9, 42.7, 62.5, 1.6, tier > 1 ? 9 : 3);
  abox(out, 'concrete', [2.6, FOOT, -53.4], [8.7, 3.6, -44.4], CONCRETE, { bottom: false });
  abox(out, 'concrete', [-8.4, FOOT, 48.4], [-1.4, 3.9, 53.6], COPING, { bottom: false });
  pavilion(out, 47.5, 27.8, 4.9, tier);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
// The far level has no textures, joints or small windows. These factors, measured on rendered
// views of both levels, keep it as dark as the near ones.
const FAR = {
  wall: [0.88, 0.88, 0.86],
  roof: [0.6, 0.59, 0.56],
  concrete: [0.71, 0.71, 0.68],
};
function farColors(out) {
  const tinted = (add) => (slot, ref, points, normal, uv, color) =>
    add.call(
      out,
      slot,
      ref,
      points,
      normal,
      uv,
      FAR[slot] ? color.map((v, i) => v * FAR[slot][i]) : color,
    );
  return {
    addQuad: tinted(out.addQuad),
    addTriangle: tinted(out.addTriangle),
    addConvexPolygon: tinted(out.addConvexPolygon),
  };
}
export const buildSkyline = (out) => build(farColors(out), 0);
