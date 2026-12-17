import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import terrain from '../grade.json' with { type: 'json' };
import plan from '../roof-controls.json' with { type: 'json' };

export const surfaces = {
  adobe: { slot: 'wall', graph: 'earth_adobe', roughness: 0.99 },
  plinth: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  roof: { slot: 'roof', graph: 'earth_rammed', roughness: 0.96 },
  joinery: { slot: 'door', graph: 'wood_weatherboard', roughness: 0.92 },
  bedrock: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.99 },
};

const [clay, sun, stone, shadow, roof] = ['bcaa8a', 'c3b394', '776e5d', '53493b', 'baaa8b'].map(
  (hex) => rgb(hex),
);
const outer = plan.outline.slice(0, -1);
const perimeter = outwardRing(outer);
const order = new Map(outer.map((point, i) => [point, i]));
const p3 = ([x, z], y) => [x, y, z];
const average = (points) =>
  points.reduce(([x, z], [a, b]) => [x + a / points.length, z + b / points.length], [0, 0]);
const marker = new Map(
  plan.wallTowerGroups.flatMap((row) => row.indices.map((i) => [i, row.estimatedHeightM])),
);
const entrances = new Map(plan.entrances.map((gate) => [gate.index, gate]));

function height(point) {
  const [c, r] = point.map((v, i) => (v - terrain.origin[i]) / terrain.spacing);
  const x = Math.floor(c),
    z = Math.floor(r),
    u = c - x,
    v = r - z;
  const a = terrain.samples[z][x] * (1 - u) + terrain.samples[z][x + 1] * u;
  const b = terrain.samples[z + 1][x] * (1 - u) + terrain.samples[z + 1][x + 1] * u;
  return a * (1 - v) + b * v;
}

function wallRim(index, offset) {
  const a = perimeter[(index + perimeter.length - 1) % perimeter.length];
  const b = perimeter[index],
    c = perimeter[(index + 1) % perimeter.length];
  const n = wallFace(a, b).normal,
    m = wallFace(b, c).normal;
  const scale = offset / Math.max(0.52, 1 + n[0] * m[0] + n[1] * m[1]);
  return b.map((v, i) => v - (n[i] + m[i]) * scale);
}

function curtain(out, lod) {
  const stations = perimeter.map((p, i) => {
    const index = order.get(p),
      grade = terrain.perimeter[index];
    return {
      p,
      inside: wallRim(i, 2.28),
      wallTop: grade + 6.55,
      base: grade - 2.28,
      gradeStone: grade + 1.18,
    };
  });
  for (let i = 0; i < stations.length; i++) {
    const a = stations[i],
      b = stations[(i + 1) % stations.length];
    const f = wallFace(a.p, b.p);
    const atA = entrances.get(order.get(a.p)),
      atB = entrances.get(order.get(b.p));
    const lerp = (u, v, t) => u + (v - u) * t;
    const station = (t) => ({
      p: a.p.map((u, j) => lerp(u, b.p[j], t)),
      inside: a.inside.map((u, j) => lerp(u, b.inside[j], t)),
      base: lerp(a.base, b.base, t),
      gradeStone: lerp(a.gradeStone, b.gradeStone, t),
      wallTop: lerp(a.wallTop, b.wallTop, t),
    });
    const start = atA ? atA.clearWidthM / (2 * f.length) : 0;
    const end = atB ? 1 - atB.clearWidthM / (2 * f.length) : 1;
    const left = station(start),
      right = station(end);
    quad4(
      out,
      'plinth',
      p3(left.p, left.base),
      p3(right.p, right.base),
      p3(right.p, right.gradeStone),
      p3(left.p, left.gradeStone),
      stone,
    );
    quad4(
      out,
      'adobe',
      p3(left.p, left.gradeStone),
      p3(right.p, right.gradeStone),
      p3(right.p, right.wallTop),
      p3(left.p, left.wallTop),
      clay,
    );
    quad4(
      out,
      'adobe',
      p3(right.inside, right.base),
      p3(left.inside, left.base),
      p3(left.inside, left.wallTop),
      p3(right.inside, right.wallTop),
      sun,
    );
    const gate = atA ?? atB;
    if (gate) {
      const jamb = atA ? left : right;
      const grade = terrain.perimeter[gate.index];
      const spring = grade + gate.springM;
      const segments = [3, 5, 8, 12][lod];
      const boundary = (j) => {
        const u = j / segments;
        const s = station(atA ? start * u : 1 - (1 - end) * (1 - u));
        const t = atA ? u : 1 - u;
        const y = spring + gate.clearWidthM * 0.39 * Math.sqrt(Math.max(0, 1 - t * t));
        return { s, y };
      };
      for (let j = 0; j < segments; j++) {
        const { s: p, y: y0 } = boundary(j),
          { s: q, y: y1 } = boundary(j + 1);
        quad4(out, 'adobe', p3(p.p, y0), p3(q.p, y1), p3(q.p, q.wallTop), p3(p.p, p.wallTop), clay);
        quad4(
          out,
          'adobe',
          p3(q.inside, y1),
          p3(p.inside, y0),
          p3(p.inside, p.wallTop),
          p3(q.inside, q.wallTop),
          sun,
        );
        quad4(out, 'adobe', p3(q.p, y1), p3(p.p, y0), p3(p.inside, y0), p3(q.inside, y1), shadow);
      }
      const p = p3(jamb.p, jamb.base),
        q = p3(jamb.inside, jamb.base),
        r = p3(jamb.inside, spring),
        s = p3(jamb.p, spring);
      if (atA) quad4(out, 'plinth', q, p, s, r, stone);
      else quad4(out, 'plinth', p, q, r, s, stone);
    }
    const top = [
      p3(a.p, a.wallTop),
      p3(b.p, b.wallTop),
      p3(b.inside, b.wallTop),
      p3(a.inside, a.wallTop),
    ];
    for (const [i, j, k] of [
      [0, 1, 2],
      [0, 2, 3],
    ]) {
      const A = top[i],
        B = top[j],
        C = top[k];
      const rise = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]);
      if (Math.abs(rise) > 0.0001) tri(out, 'roof', A, rise > 0 ? B : C, rise > 0 ? C : B, roof);
    }
    if (lod < 1 || f.length < 6 || (marker.has(order.get(a.p)) && marker.has(order.get(b.p))))
      continue;
    const merlons = Math.floor(f.length / (lod === 1 ? 4.25 : 2.2));
    for (let j = 0; j < merlons; j++) {
      const pitch = f.length / merlons,
        at = (j + 0.5) * pitch;
      const y = a.wallTop + ((b.wallTop - a.wallTop) * at) / f.length;
      fbox(
        out,
        'adobe',
        f,
        at - pitch * 0.26,
        at + pitch * 0.26,
        y - 0.3,
        y + 0.62,
        -1.0,
        -0.22,
        sun,
      );
      if (lod > 1)
        fbox(out, 'joinery', f, at - 0.115, at + 0.115, y - 2.28, y - 1.96, -0.013, 0.014, shadow);
    }
  }
}

function tower(out, group, lod) {
  const ring = group.indices.map((i) => outer[i]);
  const center = average(ring),
    ground = height(center);
  const top = ground + group.estimatedHeightM;
  if (lod === 0) {
    extrude(withFootprintCaps(out), 'adobe', ring, ground - 2.19, top, clay, {
      topSlot: 'roof',
      topColor: roof,
    });
    return;
  }
  extrude(withFootprintCaps(out), 'plinth', ring, ground - 2.19, ground + 1.83, stone);
  extrude(withFootprintCaps(out), 'adobe', ring, ground + 1.82, top - 0.39, clay, {
    topSlot: 'roof',
    topColor: roof,
  });
  const boundary = outwardRing(ring);
  for (let i = 0; i < boundary.length; i++) {
    const a = boundary[i],
      b = boundary[(i + 1) % boundary.length];
    const face = wallFace(a, b);
    fbox(out, 'adobe', face, 0, face.length, top - 0.55, top, -0.43, -0.035, sun);
    if (lod < 1 || face.length < 1) continue;
    for (const at of [top - 2.02, top - 5.31])
      fbox(
        out,
        'joinery',
        face,
        face.length * 0.45,
        face.length * 0.6,
        at,
        at + 0.31,
        -0.011,
        0.013,
        shadow,
      );
  }
}

function range(out, body, lod) {
  const ring = outwardRing(body.ring),
    ground = height(average(ring));
  const under = Math.min(...ring.map(height)) - 1.62,
    top = ground + body.estimatedHeightM;
  const lower = body.elevated ? top - 7.9 : under;
  const base = body.elevated || lod === 0 ? lower : ground + 1.16;
  if (!body.elevated && lod > 0)
    extrude(withFootprintCaps(out), 'plinth', ring, lower, base, stone, {
      holes: body.courtyard ? [body.courtyard] : [],
    });
  extrude(withFootprintCaps(out), 'adobe', ring, base, top, clay, {
    topSlot: 'roof',
    topColor: roof,
    holes: body.courtyard ? [body.courtyard] : [],
  });
  if (lod < 1) return;
  const courts = plan.courtyard.ring;
  const [cx, cz] = average(courts);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      face = wallFace(a, b);
    if (face.length < 3.0) continue;
    fbox(out, 'adobe', face, 0, face.length, top - 0.51, top + 0.45, -0.32, -0.04, sun);
    const facingCourt = (cx - a[0]) * face.normal[0] + (cz - a[1]) * face.normal[1] > 0;
    if (lod < 2 || !facingCourt) continue;
    const count = Math.max(1, Math.floor(face.length / 4.8));
    for (let j = 0; j < count; j++) {
      const u = (face.length * (j + 0.5)) / count;
      fbox(
        out,
        'joinery',
        face,
        u - 0.29,
        u + 0.29,
        ground + 2.0,
        ground + 3.1,
        -0.03,
        0.029,
        shadow,
      );
      if (lod === 3) {
        fbox(
          out,
          'adobe',
          face,
          u - 0.37,
          u + 0.37,
          ground + 3.1,
          ground + 3.24,
          -0.018,
          0.119,
          sun,
        );
        fbox(
          out,
          'plinth',
          face,
          u - 0.34,
          u + 0.34,
          ground + 1.88,
          ground + 2.0,
          -0.02,
          0.079,
          stone,
        );
      }
      if (body.estimatedHeightM > 10)
        fbox(
          out,
          'joinery',
          face,
          u - 0.23,
          u + 0.23,
          top - 3.25,
          top - 2.57,
          -0.035,
          0.028,
          shadow,
        );
    }
  }
}

function interiorBastion(out, lod) {
  const { center, radiusM, heightM } = plan.interiorBastion;
  const sides = [9, 16, 24, 32][lod],
    ground = height(center),
    top = ground + heightM;
  const ring = (factor) =>
    Array.from({ length: sides }, (_, i) => {
      const az = (-2 * Math.PI * i) / sides,
        r = radiusM * factor;
      return [center[0] + Math.cos(az) * r, center[1] + Math.sin(az) * r];
    });
  if (lod === 0) {
    extrude(withFootprintCaps(out), 'adobe', ring(1), ground - 2, top, clay, {
      topSlot: 'roof',
      topColor: roof,
    });
    return;
  }
  extrude(withFootprintCaps(out), 'plinth', ring(1.05), ground - 2, ground + 1.25, stone);
  extrude(withFootprintCaps(out), 'adobe', ring(1), ground + 1.23, top - 2.55, clay);
  extrude(withFootprintCaps(out), 'adobe', ring(0.95), top - 2.56, top - 0.55, clay, {
    topSlot: 'roof',
    topColor: roof,
  });
  const edge = ring(0.96);
  extrude(withFootprintCaps(out), 'adobe', edge, top - 1.23, top, clay, {
    holes: [ring(0.8)],
    topSlot: 'roof',
    topColor: roof,
  });
  if (lod < 2) return;
  for (let i = 0; i < edge.length; i += 4) {
    const face = wallFace(edge[i], edge[(i + 1) % edge.length]);
    const center = face.length / 2;
    fbox(
      out,
      'joinery',
      face,
      center - 0.1,
      center + 0.1,
      top - 0.86,
      top - 0.43,
      -0.022,
      0.013,
      shadow,
    );
  }
}

function outcrop(out, body, lod) {
  const ring = outwardRing(body.ring),
    center = average(ring);
  const summit = p3(center, height(center) + body.riseM);
  const ledge = ring.map((p, i) => {
    const q = p.map((u, j) => u + (center[j] - u) * 0.31);
    return p3(q, height(q) + body.riseM * (0.44 + 0.13 * (i % 4)));
  });
  const colors = ['706857', '7b7160', '655e50', '817767'].map(rgb);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length,
      a = p3(ring[i], height(ring[i]) - 0.18),
      b = p3(ring[j], height(ring[j]) - 0.18);
    const color = colors[i % colors.length];
    if (lod > 1) {
      quad4(out, 'bedrock', a, b, ledge[j], ledge[i], color);
      tri(out, 'bedrock', ledge[i], ledge[j], summit, colors[j % colors.length]);
    } else tri(out, 'bedrock', a, b, summit, color);
  }
}

function build(out, lod) {
  curtain(out, lod);
  for (const group of plan.wallTowerGroups) tower(out, group, lod);
  for (const body of plan.masses) range(out, body, lod);
  for (const keep of plan.upperKeeps) range(out, { ...keep, elevated: true }, lod);
  if (plan.interiorBastion) interiorBastion(out, lod);
  for (const rocks of plan.rockOutcrops) outcrop(out, rocks, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
