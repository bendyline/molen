import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  courtyardWalls,
  openArcade,
} from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  sandstone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.93 },
  floor: { slot: 'foundation', graph: 'gravel', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.91 },
  wood: { slot: 'trim', graph: 'wood_weatherboard', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.97 },
};

const C = {
  wall: rgb('aaa192'),
  light: rgb('bcb098'),
  cap: rgb('a09987'),
  floor: rgb('928b70'),
  sandstone: rgb('af9a80'),
  roof: rgb('686760'),
  wood: rgb('777563'),
  glass: rgb('4f504c'),
};
const p = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a + (b - a) * t;
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const along = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const spanKey = (a, b) => [a.join(','), b.join(',')].sort().join('|');

const roomEdges = new Map();
for (const part of site.buildings) {
  const { ring } = part;
  for (let i = 0; i < ring.length; i++) {
    const key = spanKey(ring[i], ring[(i + 1) % ring.length]);
    const other = roomEdges.get(key);
    if (!other || other.grade + other.height < part.grade + part.height) roomEdges.set(key, part);
  }
}

function solidWall(out, W, base, top, depth, inside = true) {
  const L = W.length;
  const P = W.P;
  quad4(out, 'rubble', P(0, base), P(L, base), P(L, top), P(0, top), C.wall);
  if (inside)
    quad4(
      out,
      'rubble',
      P(L, base, -depth),
      P(0, base, -depth),
      P(0, top, -depth),
      P(L, top, -depth),
      C.wall,
    );
  quad4(out, 'rubble', P(0, top), P(L, top), P(L, top, -depth), P(0, top, -depth), C.cap);
}

function crenels(out, W, part, top, detail, index) {
  const width = part.kind === 'chapel' ? 0.71 : 1.1;
  if (part.kind === 'chapel' && index % 3 === 2) return;
  const count = Math.max(1, Math.round(W.length / (part.kind === 'chapel' ? 1.85 : 2.72)));
  for (let i = 0; i < count; i++) {
    if ((i + 2 * index) % 7 === 5) continue;
    const u = (W.length * (i + 0.5)) / count;
    const a = Math.max(0.03, u - width * 0.5),
      b = Math.min(W.length - 0.03, u + width * 0.5);
    const height = part.kind === 'keep' ? 0.97 : part.kind === 'chapel' ? 0.72 : 0.62;
    if (b - a < 0.06) continue;
    if (detail > 1)
      fbox(
        out,
        'rubble',
        W,
        a,
        b,
        top - 0.013,
        top + height,
        -part.thickness + 0.047,
        0.021,
        C.wall,
      );
    else {
      quad4(
        out,
        'rubble',
        W.P(a, top),
        W.P(b, top),
        W.P(b, top + height),
        W.P(a, top + height),
        C.wall,
      );
      quad4(
        out,
        'rubble',
        W.P(b, top, -part.thickness),
        W.P(a, top, -part.thickness),
        W.P(a, top + height, -part.thickness),
        W.P(b, top + height, -part.thickness),
        C.wall,
      );
    }
  }
}

function archBand(out, W, part, { lo, hi, spring, count, ratio, slot = 'rubble' }, detail) {
  openArcade(out, W, {
    count,
    bottom: lo,
    top: hi,
    spring,
    depth: part.thickness,
    openRatio: ratio,
    slot,
    color: slot === 'sandstone' ? C.sandstone : C.wall,
    steps: [2, 3, 7, 9][detail],
    shallow: detail === 0,
  });
}

function chapelFace(out, W, part, h, detail, i) {
  const g = part.grade;
  const westDoor = W.normal[0] < -0.91 && W.normal[1] > 0.1 && W.normal[1] < 0.3;
  if (!detail && !westDoor) {
    solidWall(out, W, part.foundation, h, part.thickness, i % 4 === 0);
    if (i % 3 === 0) crenels(out, W, part, h, detail, i);
    return;
  }
  const lower = g + 3.69;
  if (westDoor) {
    archBand(
      out,
      W,
      part,
      {
        lo: part.foundation,
        hi: lower,
        spring: g + 1.88,
        count: 1,
        ratio: 0.416,
        slot: 'sandstone',
      },
      detail,
    );
  } else if (detail && i % 5 === 1) {
    solidWall(out, W, part.foundation, g + 0.84, part.thickness);
    archBand(
      out,
      W,
      part,
      { lo: g + 0.84, hi: lower, spring: g + 2.06, count: 1, ratio: 0.266 },
      detail,
    );
  } else solidWall(out, W, part.foundation, lower, part.thickness);
  if (i % 5 === 0) {
    solidWall(out, W, lower, g + 4.15, part.thickness);
    archBand(
      out,
      W,
      part,
      { lo: g + 4.15, hi: h, spring: g + 6.36, count: 1, ratio: 0.32 },
      detail,
    );
  } else solidWall(out, W, lower, h, part.thickness);
  crenels(out, W, part, h, detail, i);
}

function keepFace(out, W, part, h) {
  const g = part.grade;
  let bottom = part.foundation;
  for (const { low, high, openings } of [
    { low: 3.1, high: 4.39, openings: [[0.47, 0.55]] },
    {
      low: 8.6,
      high: 11.05,
      openings: [
        [0.245, 0.289],
        [0.465, 0.554],
        [0.764, 0.805],
      ],
    },
    { low: 12.7, high: 14.34, openings: [[0.46, 0.551]] },
    { low: 16.26, high: 18.34, openings: [[0.455, 0.552]] },
  ]) {
    solidWall(out, W, bottom, g + low, part.thickness);
    let u = 0;
    for (const [a, b] of openings) {
      fbox(out, 'rubble', W, u, W.length * a, g + low, g + high, -part.thickness, 0, C.wall);
      u = W.length * b;
    }
    fbox(out, 'rubble', W, u, W.length, g + low, g + high, -part.thickness, 0, C.wall);
    bottom = g + high;
  }
  solidWall(out, W, bottom, h, part.thickness);
}

function bridgeEntry(W) {
  const bridge = site.bridges.find((b) => b.material === 'wood');
  const [x, z] = bridge.line[0].map((v, i) => v - W.origin[i]);
  const u = x * W.along[0] + z * W.along[1];
  const d = x * W.normal[0] + z * W.normal[1];
  if (Math.abs(d) < 0.16 && u > 1.01 && u < W.length - 1.01)
    return { u, deck: bridge.deck[0], width: bridge.width };
  return null;
}

function roomBridgeGate(out, W, part, gate, h, detail) {
  const radius = Math.min(gate.width * 0.73, gate.u, W.length - gate.u) - 0.024;
  const lo = gate.u - radius,
    hi = gate.u + radius;
  const [a, , b] = W.P(lo, 0),
    [c, , d] = W.P(hi, 0);
  const arch = wallFace([a, b], [c, d]);
  const walls = [
    wallFace(W.origin, [a, b]),
    wallFace([c, d], [...W.P(W.length, 0).filter((_, i) => i !== 1)]),
  ];
  for (const side of walls) solidWall(out, side, part.foundation, h, part.thickness, true);
  archBand(
    out,
    arch,
    part,
    {
      lo: part.foundation,
      hi: h,
      spring: gate.deck + 1.82,
      count: 1,
      ratio: 0.458,
      slot: 'sandstone',
    },
    detail,
  );
}

function room(out, mesh, part, detail) {
  const { ring, grade: g, foundation, kind, thickness } = part;
  const height = g + part.height;
  if (kind === 'house') {
    extrude(mesh, 'rubble', ring, foundation, height, C.wall);
    const W = courtyardWalls(ring).sort((a, b) => b.length - a.length)[0];
    const depth = Math.max(
      ...ring.map((p) => -(p[0] - W.origin[0]) * W.normal[0] - (p[1] - W.origin[1]) * W.normal[1]),
    );
    const [a, , b] = W.P(0, 0, -depth * 0.5),
      [c, , d] = W.P(W.length, 0, -depth * 0.5);
    gableRoof(out, 'roof', [a, b], [c, d], depth, height, height + 2.64, C.roof, {
      overhang: 0.13,
      endSlot: 'rubble',
      endColor: C.wall,
    });
    if (detail)
      for (const V of courtyardWalls(ring)) {
        const n = Math.max(1, Math.round(V.length / 3.8));
        for (let j = 0; j < n; j++) {
          const u = (V.length * (j + 0.5)) / n;
          fbox(out, 'glass', V, u - 0.51, u + 0.51, g + 3.05, g + 4.74, 0.013, 0.02, C.glass);
        }
      }
    return;
  }
  mesh.addCap(
    'floor',
    'palette:#ffffff',
    ring,
    [],
    () => g + 0.055,
    [0, 1, 0],
    (p) => p,
    C.floor,
  );
  for (const [i, W] of courtyardWalls(ring).entries()) {
    const [x, , z] = W.P(W.length, 0);
    const end = ring.find((p) => distance(p, [x, z]) < 0.002);
    if (end && roomEdges.get(spanKey(W.origin, end)) !== part) continue;
    const h =
      height -
      (kind === 'hall' ? (i % 3) * 0.59 : kind === 'ruin' ? (i % 3) * part.height * 0.093 : 0);
    if (kind === 'chapel') {
      chapelFace(out, W, part, h, detail, i);
      continue;
    }
    const gate = part.way === 230510731 ? bridgeEntry(W) : null;
    if (gate) {
      roomBridgeGate(out, W, part, gate, h, detail);
    } else if (!detail || W.length < 3.45 || part.height < 4.1) {
      solidWall(out, W, foundation, h, thickness, detail > 0 || kind === 'keep');
    } else if (detail === 1) {
      if ((kind === 'keep' || kind === 'hall' || kind === 'lodgings') && W.length > 5.28) {
        const lo = g + part.height * 0.43;
        solidWall(out, W, foundation, lo, thickness);
        archBand(
          out,
          W,
          part,
          { lo, hi: h, spring: lo + 1.74, count: W.length > 12 ? 2 : 1, ratio: 0.096 },
          detail,
        );
      } else solidWall(out, W, foundation, h, thickness);
    } else if (kind === 'keep' && W.normal[1] > 0.67 && W.length > 9) {
      keepFace(out, W, part, h);
    } else {
      const count = Math.max(1, Math.round(W.length / (kind === 'keep' ? 5.1 : 4.12)));
      const base = g + Math.min(1.87, part.height * 0.18);
      const split = g + part.height * 0.57;
      const lo = kind === 'keep' && W.normal[1] > 0.69 ? g + 0.06 : base;
      solidWall(out, W, foundation, lo, thickness);
      archBand(
        out,
        W,
        part,
        {
          lo,
          hi: split,
          spring: lo + Math.min(part.height * 0.15, 2.61),
          count,
          ratio: kind === 'keep' ? 0.18 : kind === 'lodgings' ? 0.23 : 0.168,
        },
        detail,
      );
      if (h - split > 2.9) {
        const start = split + Math.min(1.16, (h - split) * 0.24);
        solidWall(out, W, split, start, thickness);
        archBand(
          out,
          W,
          part,
          {
            lo: start,
            hi: h,
            spring: start + Math.min((h - start) * 0.36, 2.24),
            count,
            ratio: kind === 'keep' ? 0.14 : kind === 'hall' ? 0.187 : 0.135,
          },
          detail,
        );
      } else solidWall(out, W, split, h, thickness);
      if (detail > 1 && kind !== 'ruin')
        fbox(
          out,
          'sandstone',
          W,
          0.08,
          W.length - 0.08,
          h - 0.23,
          h - 0.071,
          -0.022,
          0.1,
          C.sandstone,
        );
    }
    if (
      (kind === 'keep' ||
        (detail > 0 && kind === 'battlement') ||
        (detail > 1 && kind === 'hall')) &&
      part.height > 8.5
    )
      crenels(out, W, part, h, detail, i);
  }
}

function wallOffsets(path, width) {
  const normal = (a, b) => {
    const length = distance(a, b);
    return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  };
  return path.map((a, i) => {
    const after = i + 1 < path.length ? normal(a, path[i + 1]) : normal(path[i - 1], a);
    const before = i > 0 ? normal(path[i - 1], a) : after;
    const scale = (width * 0.5) / Math.max(1.03, 1 + after[0] * before[0] + after[1] * before[1]);
    const offset = after.map((v, j) => (v + before[j]) * scale);
    return [a.map((x, j) => x + offset[j]), a.map((x, j) => x - offset[j])];
  });
}

function curtain(out, wall, detail) {
  const { path, grades, width, height } = wall;
  if (!detail && height < 2) return;
  const offsets = wallOffsets(path, width);
  const gates = path.map((p, i) => {
    if (!wall.inner || i === 0 || i === path.length - 1) return null;
    return site.bridges.find((b) => b.line.some((q) => distance(p, q) < 0.02)) ?? null;
  });
  const gap = (gate, a, b) =>
    gate ? Math.min(0.81, (gate.width * 0.51 + 0.6) / distance(a, b)) : 0;
  for (let i = 1; i < path.length; i++) {
    if (roomEdges.has(spanKey(path[i - 1], path[i]))) continue;
    const aCut = gap(gates[i - 1], path[i - 1], path[i]),
      bCut = gap(gates[i], path[i - 1], path[i]);
    const [a, d] = offsets[i - 1].map((p, j) => along(p, offsets[i][j], aCut));
    const [b, c] = offsets[i].map((p, j) => along(p, offsets[i - 1][j], bCut));
    const g0 = mix(grades[i - 1], grades[i], aCut),
      g1 = mix(grades[i], grades[i - 1], bCut);
    const base0 = g0 - 0.48,
      base1 = g1 - 0.48;
    const top0 = g0 + height + (i % 3) * 0.091,
      top1 = g1 + height + ((i + 1) % 3) * 0.091;
    quad4(out, 'rubble', p(a, base0), p(b, base1), p(b, top1), p(a, top0), C.wall);
    quad4(out, 'rubble', p(c, base1), p(d, base0), p(d, top0), p(c, top1), C.wall);
    quad4(out, 'rubble', p(a, top0), p(b, top1), p(c, top1), p(d, top0), C.cap);
    if (detail) {
      if (i === 1) quad4(out, 'rubble', p(d, base0), p(a, base0), p(a, top0), p(d, top0), C.wall);
      if (i === path.length - 1)
        quad4(out, 'rubble', p(b, base1), p(c, base1), p(c, top1), p(b, top1), C.wall);
    }
    if (detail > 1 && wall.inner && distance(a, b) > 3.2) {
      const W = wallFace(a, b);
      const count = Math.max(1, Math.round(W.length / 2.98));
      for (let j = 0; j < count; j++) {
        const t = (j + 0.58) / count;
        const u = W.length * t;
        const y = mix(top0, top1, t);
        fbox(out, 'rubble', W, u - 0.44, u + 0.44, y - 0.074, y + 0.54, -0.51, 0.009, C.wall);
      }
    }
  }
  for (let i = 1; i < path.length - 1; i++) {
    const gate = gates[i];
    if (!gate) continue;
    const first = along(offsets[i][0], offsets[i - 1][0], gap(gate, path[i - 1], path[i]));
    const last = along(offsets[i][0], offsets[i + 1][0], gap(gate, path[i], path[i + 1]));
    const W = wallFace(first, last);
    const end = gate.line.findIndex((p) => distance(p, path[i]) < 0.02);
    archBand(
      out,
      W,
      { thickness: width },
      {
        lo: grades[i] - 0.61,
        hi: grades[i] + height + 0.1,
        spring: gate.deck[end] + 1.83,
        count: 1,
        ratio: Math.min(0.457, (gate.width * 0.61) / W.length),
        slot: 'sandstone',
      },
      detail,
    );
  }
}

function bridge(out, pad, detail) {
  const W = wallFace(...pad.line);
  const [lo, hi] = pad.deck;
  const P = (t, d, h = 0) => W.P(t * W.length, mix(lo, hi, t) + h, d);
  const r = pad.width * 0.5;
  const slot = pad.material === 'wood' ? 'wood' : 'sandstone';
  const color = pad.material === 'wood' ? C.wood : C.sandstone;
  quad4(out, slot, P(0, r), P(1, r), P(1, -r), P(0, -r), color);
  for (const side of [-1, 1]) {
    const d = side * r;
    const a = P(0, d, -0.31),
      b = P(1, d, -0.31),
      c = P(1, d),
      e = P(0, d);
    if (side > 0) quad4(out, slot, a, b, c, e, color);
    else quad4(out, slot, b, a, e, c, color);
    if (detail) {
      beam(out, slot, P(0, d * 0.95, 0.81), P(1, d * 0.95, 0.81), 0.11, 0.13, color);
      const n = detail > 1 ? Math.ceil(W.length / 1.66) : 3;
      for (let i = 0; i <= n; i++)
        beam(out, slot, P(i / n, d * 0.95, -0.05), P(i / n, d * 0.95, 0.82), 0.088, 0.088, color);
    }
  }
  if (detail)
    for (const t of [0, 0.91]) {
      fbox(
        out,
        'rubble',
        W,
        t * W.length,
        Math.min(W.length, (t + 0.082) * W.length),
        pad.foundation,
        mix(lo, hi, t) - 0.023,
        -r + 0.035,
        r - 0.035,
        C.wall,
      );
    }
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  for (const p of site.buildings) room(out, mesh, p, detail);
  for (const p of site.curtain) curtain(out, p, detail);
  for (const p of site.bridges) bridge(out, p, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
