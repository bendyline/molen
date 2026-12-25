/**
 * Putra Mosque: component-aware podium,hall,pink dome group,arcades and separate tiered minaret, with
 * its court: open halls of flaring granite columns round it, the gate pavilion and the lake terrace.
 */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import earcut from 'earcut';
import { cross, normalFor } from './authored-structure-mesh.mjs';
import {
  openingShape as baseOpeningShape,
  prepareOpening as basePrepareOpening,
  openingBuilder,
  openingReveals,
} from './authored-wall-openings.mjs';
import { outward } from './outward-faces.mjs';

const openingShape = (h, d) => {
  if (h.shape === 'pointed') {
    const w = h.width / 2,
      n = d <= 0 ? 1 : d === 1 ? 2 : d === 2 ? 3 : d === 3 ? 5 : 6,
      points = [
        [-w, h.bottom],
        [w, h.bottom],
        [w, h.bottom + h.spring],
      ];
    for (let i = 1; i <= n; i++) {
      const a = ((i / n) * Math.PI) / 3;
      points.push([
        -w + 2 * w * Math.cos(a),
        h.bottom + h.spring + ((h.height - h.spring) * Math.sin(a)) / Math.sin(Math.PI / 3),
      ]);
    }
    for (let i = 1; i <= n; i++) {
      const a = (Math.PI * 2) / 3 + ((i / n) * Math.PI) / 3;
      points.push([
        w + 2 * w * Math.cos(a),
        h.bottom + h.spring + ((h.height - h.spring) * Math.sin(a)) / Math.sin(Math.PI / 3),
      ]);
    }
    return points;
  }
  if (h.shape === 'circle')
    return Array.from({ length: d <= 1 ? 8 : 16 }, (_, i) => {
      const a = (i * Math.PI * 2) / (d <= 1 ? 8 : 16);
      return [(Math.cos(a) * h.width) / 2, h.bottom + h.height / 2 + (Math.sin(a) * h.height) / 2];
    });
  return baseOpeningShape(h, d);
};
function prepareOpening(h, b, d) {
  const v = basePrepareOpening(h, b, d);
  if (!['circle', 'pointed'].includes(h.shape)) return v;
  const ring = openingShape(h, d),
    axis = v.axis,
    normal = v.normal,
    centerN = h.center[0] * normal[0] + h.center[1] * normal[1],
    planes = [
      [normal[0], 0, normal[1], h.depth / 2 - centerN],
      [-normal[0], 0, -normal[1], h.depth / 2 + centerN],
    ];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      q = ring[(i + 1) % ring.length],
      du = q[0] - a[0],
      dv = q[1] - a[1];
    planes.push([
      -dv * axis[0],
      du,
      -dv * axis[1],
      dv * (h.center[0] * axis[0] + h.center[1] * axis[1] + a[0]) - du * (b + a[1]),
    ]);
  }
  return { ...v, ring, planes };
}
const source = new URL(
  '../../../content/worldgen/source/places/w2/w28/putra_mosque/',
  import.meta.url,
);
const read = (name) => JSON.parse(readFileSync(new URL(name, source)));
const frame = read('map-frame.json'),
  scope = read('review-scope.json'),
  means = read('surface-means.json');
const rec = frame.reconstruction,
  floor = rec.floorY;
const palette = {
  wall: '#dfc7bf',
  trim: '#e4d7c5',
  roof: '#e5a9bf',
  paving: '#d3c9bc',
  screen: '#dfd3bf',
  gold: '#c9ac6b',
  glass: '#71817d',
  metalRoof: '#7c90a3',
  rib: '#d5d9da',
  granite: '#dcae9f',
  moulding: '#cdb0a4',
  inscription: '#756a68',
  gateRoof: '#5d5f61',
  courtStripe: '#b98f84',
  carving: '#b5a89b',
  drive: '#4a4644',
};
const colors = Object.fromEntries(
  Object.entries(palette).map(([k, h]) => [
    k,
    h
      .slice(1)
      .match(/../g)
      .map((n) => {
        const v = parseInt(n, 16) / 255;
        return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      }),
  ]),
);
const unit = (v) => {
  const n = Math.hypot(...v) || 1;
  return v.map((x) => x / n);
};
const at = (p, y) => [p[0], typeof y === 'function' ? y(p) : floor + y, p[1]];
const center = (r) => [0, 1].map((k) => r.reduce((n, p) => n + p[k], 0) / r.length);
const sign = (r) =>
  Math.sign(
    r.reduce((s, p, i) => {
      const q = r[(i + 1) % r.length];
      return s + p[0] * q[1] - q[0] * p[1];
    }, 0),
  );
const scaled = (r, f) => {
  const p = center(r);
  return r.map((q) => q.map((v, k) => p[k] + (v - p[k]) * f));
};
function writer(out, d) {
  return (slot, p, direction, colorOverride) => {
    p = p.map((v) => v.map(Math.fround));
    if (direction) {
      for (let i = 1; i < p.length - 1; i++) {
        const n = normalFor(p[0], p[i], p[i + 1]);
        if (Math.hypot(...n) < 0.5) continue;
        if (n.reduce((sum, v, k) => sum + v * direction[k], 0) < 0) p = p.toReversed();
        break;
      }
    }
    const tint = colorOverride ?? colors[slot];
    const color = d === 0 ? tint.map((v, k) => v * means[slot][k]) : tint;
    for (let i = 1; i < p.length - 1; i++) {
      const t = [p[0], p[i], p[i + 1]];
      if (
        Math.hypot(
          ...cross(
            t[1].map((v, k) => v - t[0][k]),
            t[2].map((v, k) => v - t[0][k]),
          ),
        ) < 1e-7
      )
        continue;
      out.addTriangle(
        slot,
        'palette:#ffffff',
        t,
        normalFor(...t),
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        color,
      );
    }
  };
}
function cap(face, r, y, slot, holes = []) {
  const points = [...r, ...holes.flat()],
    starts = [];
  let offset = r.length;
  for (const h of holes) {
    starts.push(offset);
    offset += h.length;
  }
  const ids = earcut(points.flat(), starts, 2);
  for (let i = 0; i < ids.length; i += 3)
    face(
      slot,
      ids.slice(i, i + 3).map((k) => at(points[k], y)),
      [0, 1, 0],
    );
}
function sides(face, r, b, t, slot, inward = false) {
  const s = sign(r) * (inward ? -1 : 1);
  for (let i = 0; i < r.length; i++) {
    const p = r[i],
      q = r[(i + 1) % r.length];
    face(slot, [at(p, b), at(q, b), at(q, t), at(p, t)], [(q[1] - p[1]) * s, 0, (p[0] - q[0]) * s]);
  }
}
function pane(face, h, d, offset = -0.18, slot = 'glass') {
  const p = prepareOpening(h, 0, d),
    normal = [-p.axis[1], p.axis[0]];
  offset *= Math.sign(normal[0] * h.normal[0] + normal[1] * h.normal[1]);
  face(
    slot,
    openingShape(h, d).map((q) => p.point(...q, offset)),
    [h.normal[0], 0, h.normal[1]],
  );
}
function archBand(face, h, d, w = 0.45, slot = 'trim', offset = 0.08) {
  const outer = openingShape(
      {
        ...h,
        width: h.width + w * 2,
        height: h.height + w * 2,
        bottom: h.bottom - w,
        spring: h.spring + w,
      },
      d,
    ),
    inner = openingShape(h, d),
    p = prepareOpening(h, 0, d);
  offset *= Math.sign(-p.axis[1] * h.normal[0] + p.axis[0] * h.normal[1]);
  if (outer.length !== inner.length) return;
  for (let i = 0; i < inner.length; i++) {
    if (h.name.startsWith('court-') && (i === 0 || i === 1 || i === inner.length - 1)) continue;
    const j = (i + 1) % inner.length;
    face(
      slot,
      [
        p.point(...outer[i], offset),
        p.point(...outer[j], offset),
        p.point(...inner[j], offset),
        p.point(...inner[i], offset),
      ],
      [h.normal[0], 0, h.normal[1]],
    );
  }
}
function masked(out, holes) {
  const boxes = holes.map((h) => {
    if (h.bounds) return h.bounds;
    const p = h.ring.flatMap((q) => [h.point(...q, -h.depth / 2), h.point(...q, h.depth / 2)]);
    return [0, 1, 2].map((k) => [Math.min(...p.map((p) => p[k])), Math.max(...p.map((p) => p[k]))]);
  });
  return {
    addTriangle(...args) {
      const p = args[2],
        box = [0, 1, 2].map((k) => [
          Math.min(...p.map((p) => p[k])),
          Math.max(...p.map((p) => p[k])),
        ]);
      const near = holes.filter((_, i) =>
        boxes[i].every((b, k) => b[0] <= box[k][1] + 1e-6 && b[1] >= box[k][0] - 1e-6),
      );
      if (near.length) openingBuilder(out, near).addTriangle(...args);
      else out.addTriangle(...args);
    },
  };
}
function shell(out, d, r, b, t, holes = [], slot = 'wall', inner = null) {
  const hs = holes.map((h) => prepareOpening(h, 0, d)),
    face = writer(masked(out, hs), d);
  const apertureBounds = (h) => {
    const p = h.ring.flatMap((q) => [h.point(...q, -h.depth / 2), h.point(...q, h.depth / 2)]);
    return [0, 1, 2].map((k) => [Math.min(...p.map((q) => q[k])), Math.max(...p.map((q) => q[k]))]);
  };
  const overlaps = (a, b) => a.every((r, k) => r[0] <= b[k][1] + 1e-6 && r[1] >= b[k][0] - 1e-6);
  const apertureBoxes = hs.map(apertureBounds);
  sides(face, r, b, t, slot);
  if (inner) sides(face, inner, b, t, slot, true);
  if (inner) cap(face, r, t, slot, [inner]);
  const cavity = inner
    ? {
        planes: inner.map((a, i) => {
          const q = inner[(i + 1) % inner.length],
            dx = q[0] - a[0],
            dz = q[1] - a[1],
            s = sign(inner);
          return [-dz * s, 0, dx * s, (dz * a[0] - dx * a[1]) * s];
        }),
      }
    : undefined;
  for (const h of hs) {
    const reveals = openingBuilder(out, [
      ...hs.filter((q, i) => q !== h && overlaps(apertureBoxes[hs.indexOf(h)], apertureBoxes[i])),
      ...(cavity ? [cavity] : []),
    ]);
    openingReveals(
      {
        addTriangle(_s, ref, p, n, uv, col) {
          reveals.addTriangle(slot, ref, p, n, uv, col);
        },
      },
      r,
      (p) => (typeof b === 'function' ? b(p) : floor + b),
      () => floor + t,
      [h],
      d === 0 ? colors[slot].map((v, k) => v * means[slot][k]) : colors[slot],
    );
  }
}
function profile(face, ring, levels, slot) {
  const origin = center(ring);
  let prev = scaled(ring, levels[0][1]);
  for (let i = 1; i < levels.length; i++) {
    const r = scaled(ring, levels[i][1]);
    for (let k = 0; k < r.length; k++) {
      const j = (k + 1) % r.length;
      face(
        slot,
        [
          at(prev[k], levels[i - 1][0]),
          at(prev[j], levels[i - 1][0]),
          at(r[j], levels[i][0]),
          at(r[k], levels[i][0]),
        ],
        [(prev[k][0] + prev[j][0]) / 2 - origin[0], 0, (prev[k][1] + prev[j][1]) / 2 - origin[1]],
      );
    }
    prev = r;
  }
  cap(face, prev, levels.at(-1)[0], slot);
}
const plans = rec.plans;
const rect = (x0, z0, x1, z1) => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ],
  circle = (p, r, n) =>
    Array.from({ length: n }, (_, i) => {
      const a = (-i * Math.PI * 2) / n;
      return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r];
    });
const hole = (
  name,
  center,
  axis,
  normal,
  width,
  bottom,
  height,
  spring,
  shape = 'pointed',
  depth = 2,
) => ({ name, center, axis, normal, width, bottom: floor + bottom, height, spring, shape, depth });
function _underside(face, r, y, slot, holes = []) {
  cap((s, p) => face(s, p, [0, -1, 0]), r, y, slot, holes);
}
function band(face, r, y, h, slot = 'trim', f = 1.015) {
  const outer = scaled(r, f);
  sides(face, outer, y, y + h, slot);
  cap(face, outer, y + h, slot, [r]);
  _underside(face, outer, y, slot, [r]);
}
function _column(face, p, b, t, r, d, slot = 'trim') {
  const ring = circle(p, r, d <= 1 ? 4 : d === 2 ? 8 : 12);
  sides(face, ring, b, t, slot);
  cap(face, ring, t, slot);
  if (d >= 3 && t - b > 2) {
    profile(
      face,
      ring,
      [
        [b, 1.5],
        [b + 0.25, 1.5],
        [b + 0.45, 1],
      ],
      slot,
    );
    profile(
      face,
      ring,
      [
        [t - 0.5, 1],
        [t - 0.25, 1.65],
        [t, 1.65],
      ],
      slot,
    );
  }
}

const edges = (r) =>
  r.map((a, i) => {
    const b = r[(i + 1) % r.length],
      axis = unit(b.map((v, k) => v - a[k]));
    return {
      a,
      b,
      axis,
      normal: [axis[1] * sign(r), -axis[0] * sign(r)],
      length: Math.hypot(b[0] - a[0], b[1] - a[1]),
    };
  });
/** The ring moved inward by `by` metres, corners mitred. */
const inset = (r, by) => {
  const e = edges(r);
  return r.map((p, i) => {
    const u = e[(i + r.length - 1) % r.length].normal,
      v = e[i].normal,
      k = 1 + u[0] * v[0] + u[1] * v[1];
    return [p[0] - ((u[0] + v[0]) / k) * by, p[1] - ((u[1] + v[1]) / k) * by];
  });
};
const paved = 0.35,
  court = plans.court;
/** Court,terrace and mosque stand on one paved platform;its walls go down into the lake bank. */
function platform(face, d) {
  const r = court.platform,
    foot = court.footY - floor;
  sides(face, r, foot, paved, 'wall');
  cap(face, r, paved, 'paving');
  if (d === 0) return;
  // The low parapet along the lake side, over the wall below.
  const inner = inset(r, 0.45),
    { from, count } = court.parapet,
    k = (i) => (from + i) % r.length,
    top = paved + 0.95;
  for (let i = 0; i < count; i++) {
    const a = r[k(i)],
      b = r[k(i + 1)],
      p = inner[k(i)],
      q = inner[k(i + 1)],
      { axis, normal, length } = edges(r)[k(i)];
    face('wall', [at(a, paved), at(b, paved), at(b, top), at(a, top)], [normal[0], 0, normal[1]]);
    face('wall', [at(p, paved), at(q, paved), at(q, top), at(p, top)], [-normal[0], 0, -normal[1]]);
    face('trim', [at(a, top), at(b, top), at(q, top), at(p, top)], [0, 1, 0]);
    if (i === 0 || i === count - 1) {
      const [s, t, way] = i === 0 ? [a, p, -1] : [b, q, 1];
      face(
        'wall',
        [at(s, paved), at(t, paved), at(t, top), at(s, top)],
        [axis[0] * way, 0, axis[1] * way],
      );
    }
    if (d >= 2) terraceWall(face, d, i, r[k(i)], { axis, normal, length }, foot);
  }
}
/**
 * One side of the terrace wall: small pointed windows between thin buttresses with sloped heads.
 * Long sides have a broad pier every twelve metres,with three windows in each bay between.
 */
function terraceWall(face, d, side, a, { axis, normal, length }, foot) {
  if (length < 4.5) return;
  const P = (u, out, y) =>
    at(
      [0, 1].map((c) => a[c] + axis[c] * u + normal[c] * out),
      y,
    );
  const buttress = (u, w, deep, head, slope) => {
    const n = [normal[0], 0, normal[1]];
    face(
      'wall',
      [
        P(u - w, deep, foot),
        P(u + w, deep, foot),
        P(u + w, deep, head - slope),
        P(u - w, deep, head - slope),
      ],
      n,
    );
    for (const s of [-1, 1])
      face(
        'wall',
        [
          P(u + s * w, 0, foot),
          P(u + s * w, deep, foot),
          P(u + s * w, deep, head - slope),
          P(u + s * w, 0, head),
        ],
        [axis[0] * s, 0, axis[1] * s],
      );
    face(
      'wall',
      [
        P(u - w, deep, head - slope),
        P(u + w, deep, head - slope),
        P(u + w, 0, head),
        P(u - w, 0, head),
      ],
      [normal[0], 1, normal[1]],
    );
  };
  const windows = [],
    thin = [];
  if (length > 20) {
    const bays = Math.round(length / 12.2),
      pitch = length / bays;
    for (let j = 0; j < bays; j++) {
      buttress((j + 0.5) * pitch, 1, 0.85, paved + 0.9, 0.25);
      for (const s of [-1, 1]) {
        thin.push((j + 0.5 + s * 0.34) * pitch);
        windows.push((j + 0.5 + s * 0.2) * pitch);
      }
      windows.push(j * pitch);
    }
    windows.push(length);
    thin.push(0, length);
  } else {
    const n = Math.max(1, Math.floor((length - 1) / 3.6));
    for (let j = 0; j < n; j++) {
      windows.push(((j + 0.5) / n) * length);
      if (j) thin.push((j / n) * length);
    }
  }
  for (const u of thin) if (u > 1.5 && u < length - 1.5) buttress(u, 0.6, 0.6, paved - 0.05, 1.1);
  for (const [j, u] of windows.entries())
    if (u > 1 && u < length - 1)
      pane(
        face,
        {
          name: `terrace-${side}-${j}`,
          shape: 'pointed',
          width: 1.2,
          bottom: floor + paved - 5,
          height: 2.9,
          spring: 2.1,
          depth: 1,
          center: a.map((v, c) => v + axis[c] * u),
          axis,
          normal,
        },
        d - 1,
        0.05,
      );
}
/** Flat metal roofs on granite columns that flare like mushrooms,so neighbours meet in arches. */
function courtHalls(face, d) {
  const { x, z, inner, gate } = court.bays,
    top = paved + court.roofHeight,
    edge = top - 0.7,
    X = (i) => x[i],
    Z = (i) => z[i],
    [xi, xg, xn] = [inner[0], gate[0], x.length - 1],
    [zi0, zi1, zg0, zg1, zn] = [inner[1], inner[2], gate[1], gate[2], z.length - 1],
    west = court.bays.besideMosque;
  const ring = [
    [X(0), Z(0)],
    [X(xn), Z(0)],
    [X(xn), Z(zg0)],
    [X(xg), Z(zg0)],
    [X(xg), Z(zg1)],
    [X(xn), Z(zg1)],
    [X(xn), Z(zn)],
    [X(0), Z(zn)],
    [X(0), Z(zn - 1)],
    [X(west), Z(zn - 1)],
    [X(west), Z(zi1)],
    [X(xi), Z(zi1)],
    [X(xi), Z(zi0)],
    [X(west), Z(zi0)],
    [X(west), Z(1)],
    [X(0), Z(1)],
  ];
  const metal = (slot, p, dir) => face(slot, p, dir, colors.metalRoof);
  cap(metal, ring, top, 'screen');
  sides(face, ring, edge, top, 'trim');
  if (d === 0) return;
  const stages =
    d === 1
      ? [
          [0, 0],
          [0.62, 0.3],
          [1, 1],
        ]
      : d === 2
        ? [
            [0, 0],
            [0.38, 0.09],
            [0.76, 0.42],
            [1, 1],
          ]
        : [
            [0, 0],
            [0.24, 0.035],
            [0.47, 0.13],
            [0.68, 0.3],
            [0.85, 0.56],
            [1, 1],
          ];
  const spring = paved + 5.4,
    half = 0.62;
  for (let i = 0; i < xn; i++)
    for (let j = 0; j < zn; j++) {
      const besideHall = i < west && j > 0 && j < zn - 1,
        overSahn = i >= west && i < xi && j >= zi0 && j < zi1,
        atGate = i >= xg && j >= zg0 && j < zg1;
      if (besideHall || overSahn || atGate) continue;
      const c = [(X(i) + X(i + 1)) / 2, (Z(j) + Z(j + 1)) / 2],
        size = [(X(i + 1) - X(i)) / 2, (Z(j + 1) - Z(j)) / 2],
        corner = ([rise, open], k) => {
          const h = size.map((v) => half + (v - half) * open);
          return at(
            [c[0] + [-1, 1, 1, -1][k] * h[0], c[1] + [-1, -1, 1, 1][k] * h[1]],
            spring + (edge - spring) * rise,
          );
        };
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4,
          out = [
            [0, -1],
            [1, 0],
            [0, 1],
            [-1, 0],
          ][k];
        for (let s = 1; s < stages.length; s++)
          face(
            'trim',
            [
              corner(stages[s - 1], k),
              corner(stages[s - 1], n),
              corner(stages[s], n),
              corner(stages[s], k),
            ],
            [out[0], -1, out[1]],
          );
      }
      const shaft = rect(c[0] - half, c[1] - half, c[0] + half, c[1] + half);
      sides(
        (slot, p, dir) => face(slot, p, dir, colors.granite),
        shaft,
        paved - 0.05,
        spring,
        'wall',
      );
      if (d >= 3) {
        const plinth = rect(c[0] - 0.8, c[1] - 0.8, c[0] + 0.8, c[1] + 0.8);
        sides(face, plinth, paved - 0.05, paved + 0.45, 'wall');
        cap(face, plinth, paved + 0.45, 'wall', [shaft]);
      }
    }
  if (d < 2) return;
  // Light seams between the roof panels,and granite strips in the paving of the open court.
  const strip = (x0, z0, x1, z1, y, slot, color) =>
    face(
      slot,
      rect(x0, z0, x1, z1).map((p) => at(p, y)),
      [0, 1, 0],
      color,
    );
  const seam = (x0, z0, x1, z1) => strip(x0, z0, x1, z1, top + 0.05, 'screen', colors.rib);
  const w = 0.16;
  for (const [a, b] of [
    [0, zi0],
    [zi1, zn],
  ]) {
    const mid = a === 0 ? Z(1) : Z(zn - 1);
    seam(X(west), mid - w, X(xn) - 0.3, mid + w);
    for (let i = 1; i < xn; i++) {
      if (i < west)
        seam(X(i) - w, a === 0 ? Z(0) + 0.3 : mid, X(i) + w, a === 0 ? mid : Z(zn) - 0.3);
      else if (i !== west)
        for (const [p, q] of [
          [Z(a) + (a === 0 ? 0.3 : 0), mid - w],
          [mid + w, Z(b) - (a === 0 ? 0 : 0.3)],
        ])
          seam(X(i) - w, p, X(i) + w, q);
    }
  }
  for (let j = zi0; j <= zi1; j++) {
    if (j > zg0 && j < zg1) seam(X(xi) + 0.3, Z(j) - w, X(xg) - 0.3, Z(j) + w);
    else {
      seam(X(xi) + 0.3, Z(j) - w, X(xg) - w, Z(j) + w);
      if (j < zg0 || j > zg1) seam(X(xg) + w, Z(j) - w, X(xn) - 0.3, Z(j) + w);
    }
  }
  for (const [a, b] of [
    [zi0, zg0],
    [zg1, zi1],
  ])
    for (let j = a; j < b; j++) seam(X(xg) - w, Z(j) + w, X(xg) + w, Z(j + 1) - w);
  for (let i = west; i < xi; i++) {
    const m = (X(i) + X(i + 1)) / 2;
    for (const u of [-1.5, 1.5])
      strip(m + u - 0.35, Z(zi0), m + u + 0.35, Z(zi1), paved + 0.04, 'paving', colors.courtStripe);
  }
}
/** An upright wall across X with a pointed doorway standing on its foot. */
function doorWall(face, x, z0, z1, b, t, ring, middle, dir) {
  const outline = [
    [z0, b],
    [middle + ring[0][0], b],
    ...ring
      .slice(2)
      .toReversed()
      .map(([u, y]) => [middle + u, y - floor]),
    [middle + ring[1][0], b],
    [z1, b],
    [z1, t],
    [z0, t],
  ];
  const ids = earcut(outline.flat());
  for (let i = 0; i < ids.length; i += 3)
    face(
      'wall',
      ids.slice(i, i + 3).map((k) => at([x, outline[k][0]], outline[k][1])),
      [dir, 0, 0],
    );
}
/** The gate: two piers and an inscription frieze round a deep recess with a pointed doorway. */
function gatePavilion(face, d) {
  const g = court.gate,
    [x0, x1] = g.x,
    [z0, z1] = g.z,
    middle = (z0 + z1) / 2,
    b = paved - 0.05,
    t = paved + g.height,
    lintel = t - g.friezeHeight,
    back = x1 - g.recessDepth,
    [r0, r1] = [z0 + g.pier, z1 - g.pier],
    wall = (p, q, low, high, dir, slot = 'wall', color) =>
      face(slot, [at(p, low), at(q, low), at(q, high), at(p, high)], dir, color);
  wall([x0, z0], [x1, z0], b, t, [0, 0, -1]);
  wall([x0, z1], [x1, z1], b, t, [0, 0, 1]);
  wall([x1, z0], [x1, r0], b, t, [1, 0, 0]);
  wall([x1, r1], [x1, z1], b, t, [1, 0, 0]);
  wall([x1, r0], [x1, r1], lintel, t, [1, 0, 0]);
  wall([back, r0], [x1, r0], b, lintel, [0, 0, 1]);
  wall([back, r1], [x1, r1], b, lintel, [0, 0, -1]);
  _underside(face, rect(back, r0, x1, r1), lintel, 'wall');
  const door = {
      name: 'gate',
      shape: 'pointed',
      width: g.door.width,
      bottom: floor + b,
      height: g.door.height + paved - b,
      spring: g.door.spring + paved - b,
      depth: 1,
      center: [back, middle],
      axis: [0, 1],
      normal: [1, 0],
    },
    ring = openingShape(door, d);
  doorWall(face, back, r0, r1, b, lintel, ring, middle, 1);
  doorWall(face, x0, z0, z1, b, t, ring, middle, -1);
  for (let i = 1; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    face(
      'wall',
      [p, q].flatMap((v, k) => {
        const s = [
          [back, v[1], middle + v[0]],
          [x0, v[1], middle + v[0]],
        ];
        return k ? s.toReversed() : s;
      }),
      [0, i === 1 || i === ring.length - 1 ? 0 : -1, -(p[0] + q[0])],
    );
  }
  const outer = rect(x0, z0, x1, z1),
    dark = (slot, p, dir) => face(slot, p, dir, colors.gateRoof);
  if (d === 0) {
    cap(dark, outer, t, 'screen');
    return;
  }
  const inner = inset(outer, 0.6);
  cap(face, outer, t, 'wall', [inner]);
  sides(face, inner, t - 0.8, t, 'wall', true);
  cap(dark, inner, t - 0.8, 'screen');
  // Plain dark panels where the building carries its inscription and its pierced screens.
  const panel = (p, q, low, high, dir) =>
    wall(
      [p[0] + dir[0] * 0.06, p[1] + dir[2] * 0.06],
      [q[0] + dir[0] * 0.06, q[1] + dir[2] * 0.06],
      low,
      high,
      dir,
      'trim',
      colors.inscription,
    );
  panel([x1, z0 + 1.9], [x1, z1 - 1.9], lintel + 1.1, t - 1.1, [1, 0, 0]);
  panel([x0 + 1, z0], [x1 - 1, z0], t - 3.1, t - 0.9, [0, 0, -1]);
  panel([x0 + 1, z1], [x1 - 1, z1], t - 3.1, t - 0.9, [0, 0, 1]);
  panel([x0, z0 + 1], [x0, z1 - 1], t - 3.1, t - 0.9, [-1, 0, 0]);
  // The broad moulding round the doorway.
  const w = g.door.band,
    frame = openingShape({ ...door, width: door.width + 2 * w, height: door.height + w }, d);
  for (let i = 1; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    face(
      'trim',
      [frame[i], frame[j], ring[j], ring[i]].map(([u, y]) => [back + 0.12, y, middle + u]),
      [1, 0, 0],
      colors.moulding,
    );
  }
  if (d < 2) return;
  // The pierced screen in the head of the doorway,its lower edge in steps.
  const pitch = d === 2 ? 1.2 : 0.8,
    step = (u) =>
      floor +
      paved +
      g.door.screenLow +
      0.9 * (4 - Math.min(4, Math.floor(Math.max(0, Math.abs(u) - 0.8) / 1.1))),
    crossings = (v, k) =>
      ring.flatMap((p, i) => {
        const q = ring[(i + 1) % ring.length],
          j = 1 - k;
        if (Math.abs(q[k] - p[k]) < 1e-8) return [];
        const s = (v - p[k]) / (q[k] - p[k]);
        return s >= 0 && s <= 1 ? [p[j] + s * (q[j] - p[j])] : [];
      }),
    bar = (u0, u1, y0, y1) => {
      for (const side of [-1, 1])
        face(
          'screen',
          [
            [u0, y0],
            [u1, y0],
            [u1, y1],
            [u0, y1],
          ].map(([u, y]) => [back - 0.7 + side * 0.06, y, middle + u]),
          [side, 0, 0],
        );
    };
  const count = Math.floor(door.width / pitch / 2);
  for (let i = -count; i <= count; i++) {
    const u = i * pitch,
      high = Math.max(...crossings(u, 0));
    if (high - step(u) > 0.2) bar(u - 0.09, u + 0.09, step(u), high);
  }
  for (let y = floor + paved + g.door.screenLow; y < door.bottom + door.height - 0.4; y += pitch) {
    const reach = Math.max(...crossings(y, 1));
    let u = 0;
    while (u < reach && step(u) > y + 0.01) u += 0.05;
    if (u === 0) bar(-reach, reach, y - 0.09, y + 0.09);
    else if (u < reach)
      for (const s of [-1, 1])
        bar(Math.min(s * u, s * reach), Math.max(s * u, s * reach), y - 0.09, y + 0.09);
  }
  if (d < 3) return;
  // Raking brackets under the frieze.
  for (let i = 0; i < 9; i++) {
    const z = r0 + ((i + 0.5) / 9) * (r1 - r0),
      P = (x, y, s) => [x, floor + y, z + s * 0.22];
    for (const s of [-1, 1])
      face(
        'trim',
        [P(back, lintel, s), P(x1 - 0.3, lintel, s), P(back, lintel - 1.5, s)],
        [0, 0, s],
      );
    face(
      'trim',
      [
        P(back, lintel - 1.5, -1),
        P(back, lintel - 1.5, 1),
        P(x1 - 0.3, lintel, 1),
        P(x1 - 0.3, lintel, -1),
      ],
      [1, -1, 0],
    );
  }
}
/** The two gateways over the service roads: two towers each and a wide flat arch between them. */
function sidePortals(face, d) {
  const foot = court.footY - floor,
    top = paved + court.portalHeight,
    metal = (slot, p, dir) => face(slot, p, dir, colors.metalRoof);
  for (const mapped of court.portals) {
    if (d === 0) {
      // From afar the whole block between the two pairs of outer corners.
      const r = court.portalCorners.map((i) => mapped[i]);
      sides(face, r, foot, top, 'wall');
      cap(metal, r, top, 'screen');
      continue;
    }
    const roof = (r, y) => {
      if (d < 2) return cap(metal, r, y, 'screen');
      const inner = inset(r, 0.45);
      cap(face, r, y, 'wall', [inner]);
      sides(face, inner, y - 0.7, y, 'wall', true);
      cap(metal, inner, y - 0.7, 'screen');
    };
    for (const tower of court.portalTowers.map((ids) => ids.map((i) => mapped[i]))) {
      sides(face, tower, foot, top, 'wall');
      roof(tower, top);
      if (d < 2) continue;
      // The carved panel on the outer front of each tower,as a plain field.
      const e = edges(tower)[court.portalFront],
        P = (u, y) =>
          at(
            [0, 1].map((c) => e.a[c] + e.axis[c] * (e.length / 2 + u) + e.normal[c] * 0.06),
            y,
          );
      face(
        'trim',
        [P(-0.75, paved - 9.3), P(0.75, paved - 9.3), P(0.75, paved + 1.9), P(-0.75, paved + 1.9)],
        [e.normal[0], 0, e.normal[1]],
        colors.carving,
      );
    }
    const link = court.portalLink.map((i) => mapped[i]);
    roof(link, paved + court.archway.top);
    gatewayArch(face, d, edges(link), foot);
  }
}
/** The outer wall of a gateway between its towers,with the drive's arch,and the wall behind it. */
function gatewayArch(face, d, [front, , back], foot) {
  const { from, to, spring, crown, top } = court.archway,
    high = paved + top,
    low = paved + spring,
    rise = crown - spring,
    half = (to - from) / 2,
    mid = front.length - (from + to) / 2,
    n = [2, 2, 8, 12, 12][d],
    radius = (half * half + rise * rise) / (2 * rise),
    // The arch from its left springing to the right one: [along the wall,height].
    arc = Array.from({ length: n + 1 }, (_, i) => {
      const u = -half + (2 * half * i) / n;
      return [mid + u, low + rise - radius + Math.sqrt(radius * radius - u * u)];
    }),
    P = ([u, y], out = 0) =>
      at(
        [0, 1].map((c) => front.a[c] + front.axis[c] * u + front.normal[c] * out),
        y,
      ),
    outer = [front.normal[0], 0, front.normal[1]],
    first = arc[0],
    last = arc[n],
    wall = [[0, foot], [first[0], foot], ...arc, [last[0], foot], [front.length, foot]].concat([
      [front.length, high],
      [0, high],
    ]),
    ids = earcut(wall.flat());
  face(
    'wall',
    [at(back.a, foot), at(back.b, foot), at(back.b, high), at(back.a, high)],
    [back.normal[0], 0, back.normal[1]],
  );
  if (d < 2) {
    // From afar the mouth is a dark field on the plain wall.
    face(
      'wall',
      [P([0, foot]), P([front.length, foot]), P([front.length, high]), P([0, high])],
      outer,
    );
    face(
      'wall',
      [[first[0], foot], [last[0], foot], ...arc.toReversed()].map((p) => P(p, 0.12)),
      outer,
      colors.drive,
    );
    return;
  }
  for (let i = 0; i < ids.length; i += 3)
    face(
      'wall',
      ids.slice(i, i + 3).map((k) => P(wall[k])),
      outer,
    );
  // The drive runs on under the court;the model shows its mouth and a dark end.
  const deep = -court.archway.depth,
    mouth = [[first[0], foot], ...arc, [last[0], foot]];
  for (let i = 1; i < mouth.length; i++) {
    const [p, q] = [mouth[i - 1], mouth[i]],
      way = i === 1 ? 1 : i === mouth.length - 1 ? -1 : 0;
    face(
      'wall',
      [P(p), P(q), P(q, deep), P(p, deep)],
      [front.axis[0] * way, way ? 0 : -1, front.axis[1] * way],
    );
  }
  for (let i = 1; i < arc.length; i++)
    face(
      'wall',
      [[arc[i - 1][0], foot], [arc[i][0], foot], arc[i], arc[i - 1]].map((p) => P(p, deep)),
      outer,
      colors.drive,
    );
  // Seven small carved niches over the arch.
  for (let i = 0; i < 7; i++) {
    const u = front.length - (0.42 + 1.36 / 2 + i * 2.75) - 0.2;
    pane(
      (slot, p, dir) => face(slot, p, dir, colors.carving),
      {
        name: `niche-${i}`,
        shape: 'pointed',
        width: 1.36,
        bottom: floor + paved - 1.1,
        height: 2.7,
        spring: 2,
        depth: 1,
        center: front.a.map((v, c) => v + front.axis[c] * u),
        axis: front.axis,
        normal: front.normal,
      },
      d - 1,
      0.05,
      'trim',
    );
  }
}
export function putraArcades(d = 3) {
  const r = plans.whole.outline,
    box = rect(
      Math.min(...r.map((p) => p[0])),
      Math.min(...r.map((p) => p[1])),
      Math.max(...r.map((p) => p[0])),
      Math.max(...r.map((p) => p[1])),
    ),
    hs = [];
  for (const [i, e] of edges(box).entries()) {
    const n = d <= 1 ? 3 : 7,
      span = e.length - 13,
      step = span / n;
    for (let j = 0; j < n; j++) {
      const q = e.a.map((v, k) => v + e.axis[k] * (6.5 + (j + 0.5) * step));
      hs.push(
        hole(
          `arcade-${i}-${j}`,
          q,
          e.axis,
          e.normal,
          step * 0.77,
          0.3,
          16.05,
          10.45,
          'pointed',
          1.5,
        ),
      );
    }
  }
  return hs;
}
export function putraHallFields(d = 3) {
  if (d === 0) return [];
  const hs = [];
  for (const [i, e] of edges(plans.hall.outline).entries()) {
    if (e.length < 10) continue;
    const n = d === 1 ? 2 : Math.max(2, Math.floor(e.length / 12));
    for (let j = 0; j < n; j++) {
      const q = e.a.map((v, k) => v + ((e.b[k] - v) * (j + 0.5)) / n);
      hs.push(hole(`hall-${i}-${j}`, q, e.axis, e.normal, 6.0, 2.5, 13.5, 9.0, 'pointed', 1.0));
    }
  }
  return hs;
}
function lattice(face, h, d) {
  if (d === 0) return;
  const ring = openingShape(h, d),
    pitch = d === 1 ? 3.2 : d === 2 ? 2.3 : 1.8,
    P = (u, y) => [
      h.center[0] + h.axis[0] * u + h.normal[0] * 0.04,
      y,
      h.center[1] + h.axis[1] * u + h.normal[1] * 0.04,
    ],
    normal = [h.normal[0], 0, h.normal[1]];
  const intersections = (v, k) =>
    ring.flatMap((a, i) => {
      const b = ring[(i + 1) % ring.length],
        j = 1 - k;
      if (Math.abs(b[k] - a[k]) < 1e-8) return [];
      const t = (v - a[k]) / (b[k] - a[k]);
      return t >= 0 && t <= 1 ? [a[j] + t * (b[j] - a[j])] : [];
    });
  const bottom = floor + 6.6;
  for (let u = -h.width / 2 + pitch / 2; u < h.width / 2; u += pitch) {
    const y = Math.max(...intersections(u, 0));
    if (y <= bottom) continue;
    face(
      'screen',
      [P(u - 0.12, bottom), P(u + 0.12, bottom), P(u + 0.12, y - 0.08), P(u - 0.12, y - 0.08)],
      normal,
    );
  }
  for (let y = bottom; y < h.bottom + h.height - 0.3; y += pitch) {
    const us = intersections(y, 1);
    if (us.length < 2) continue;
    const a = Math.min(...us),
      b = Math.max(...us);
    face('screen', [P(a, y - 0.12), P(b, y - 0.12), P(b, y + 0.12), P(a, y + 0.12)], normal);
  }
}
function domePoint(p, t, a, extra = 0) {
  const r = p.radius * Math.cos(t) + extra;
  return [
    p.center[0] + r * Math.cos(a),
    floor + p.base + (p.shellTop - p.base) * Math.sin(t) + extra,
    p.center[1] + r * Math.sin(a),
  ];
}
function dome(face, p, d, small = false) {
  const n = small ? [4, 8, 12, 16, 20][d] : [8, 12, 24, 32, 40][d],
    steps = small ? [1, 2, 3, 4, 5][d] : [2, 3, 5, 7, 9][d];
  for (let j = 0; j < steps; j++)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        b = ((i + 1) / n) * Math.PI * 2,
        t = ((j / steps) * Math.PI) / 2,
        u = (((j + 1) / steps) * Math.PI) / 2;
      face(
        'roof',
        [domePoint(p, t, a), domePoint(p, t, b), domePoint(p, u, b), domePoint(p, u, a)],
        [Math.cos((a + b) / 2), 1, Math.sin((a + b) / 2)],
      );
    }
  const patterned = (!small && d >= 2) || (small && d >= 3);
  if (!patterned) return;
  const rows = small ? 1 : d === 2 ? 2 : d === 3 ? 3 : 4,
    count = small ? 8 : d === 2 ? 12 : 16;
  for (let row = 0; row < rows; row++)
    for (let i = 0; i < count; i++) {
      const t = 0.14 + ((row + 0.5) / rows) * 0.9,
        a = ((i + (row % 2) * 0.5) / count) * Math.PI * 2,
        dt = 0.42 / rows,
        da = (Math.PI / count) * 0.8,
        v = [
          [t - dt, a],
          [t, a + da],
          [t + dt, a],
          [t, a - da],
        ],
        w = small ? 0.035 : 0.016;
      for (let k = 0; k < 4; k++) {
        const x = v[k],
          y = v[(k + 1) % 4];
        face(
          'trim',
          [
            domePoint(p, x[0], x[1] - w, 0.035),
            domePoint(p, y[0], y[1] - w, 0.035),
            domePoint(p, y[0], y[1] + w, 0.035),
            domePoint(p, x[0], x[1] + w, 0.035),
          ],
          [Math.cos(a), 1, Math.sin(a)],
        );
      }
    }
}
function finial(face, p, base, top, d) {
  if (d === 0) {
    const r = circle(p, 0.25, 4);
    for (let i = 0; i < r.length; i++)
      face(
        'gold',
        [at(r[i], base), at(r[(i + 1) % r.length], base), at(p, top)],
        [r[i][0] - p[0], 0.1, r[i][1] - p[1]],
      );
    return;
  }
  profile(
    face,
    circle(p, d === 0 ? 0.25 : 0.2, d <= 1 ? 4 : 8),
    [
      [base, 1],
      [base + (top - base) * 0.25, 1.8],
      [base + (top - base) * 0.5, 0.7],
      [top, 0],
    ],
    'gold',
  );
}
function drum(face, p, base, top, d, main = false) {
  const n = main ? [8, 8, 16, 24, 32][d] : d <= 1 ? 8 : d === 2 ? 12 : 16,
    ring = circle(p.center, p.radius, n);
  profile(
    face,
    ring,
    [
      [base, 1],
      [top, 1],
    ],
    'trim',
  );
  if (d >= 1)
    for (let i = 0; i < n; i++) {
      if (d === 1 && !main && i % 2) continue;
      const a = (-(i + 0.5) / n) * Math.PI * 2,
        normal = [Math.cos(a), Math.sin(a)],
        q = p.center.map((v, k) => v + normal[k] * p.radius * Math.cos(Math.PI / n)),
        axis = [-normal[1], normal[0]],
        height = top - base - 1,
        h = hole(
          `drum-${p.center}-${i}`,
          q,
          axis,
          normal,
          main ? 2.9 : 1.8,
          base + 0.4,
          height,
          height * 0.65,
          'pointed',
          0.5,
        );
      pane(face, h, d, 0.06);
      if (main || d >= 2) archBand(face, h, d, 0.22, 'wall', 0.1);
      if (d >= 2) {
        const P = (u, y, v) => [
          q[0] + axis[0] * u + normal[0] * v,
          floor + y,
          q[1] + axis[1] * u + normal[1] * v,
        ];
        face(
          'trim',
          [
            P(-h.width * 0.8, top - 0.1, 0.15),
            P(h.width * 0.8, top - 0.1, 0.15),
            P(0, top + 1.1, 1.5),
          ],
          [normal[0], 0.3, normal[1]],
        );
      }
    }
  if (d >= 1) band(face, ring, base, 0.5, 'trim', 1.025);
}
function minaret(face, d) {
  const p = plans.minaret,
    q = p.center,
    n = [5, 8, 12, 16, 20][d];
  const baseRing = d === 0 ? circle(q, 6.4, n) : p.outline;
  sides(face, baseRing, 0.3, 0.65, 'paving');
  cap(face, baseRing, 0.65, 'paving');
  profile(
    face,
    circle(q, p.coreRadius, n),
    d === 0
      ? [
          [0.35, 1.8],
          [35, 1.8],
          [36, 1.1],
          [60, 1.1],
          [61, 0.9],
          [80, 0.9],
          [93, 0.65],
        ]
      : [
          [0.35, 1.8],
          [34.5, 1.8],
          [35.5, 1.25],
          [59.5, 1.15],
          [60.5, 0.95],
          [79.5, 0.85],
          [80.5, 0.72],
          [93, 0.6],
        ],
    'wall',
  );
  for (const [y, r] of [
    [35, 5.1],
    [60, 4.2],
    [80, 3.4],
    [93, 2.7],
  ]) {
    const ring = circle(q, r, n);
    sides(face, ring, y - 0.35, y + 0.35, 'trim');
    cap(face, ring, y + 0.35, 'trim', [circle(q, r * 0.8, n)]);
    if (d >= 2) _underside(face, ring, y - 0.35, 'trim', [circle(q, r * 0.8, n)]);
  }
  profile(
    face,
    circle(q, 2.3, n),
    [
      [93, 1],
      [98.5, 0],
    ],
    'roof',
  );
  finial(face, q, 98.5, 100, d);
}
function build(target, d) {
  const out = {
      addTriangle(...a) {
        const p = a[2].map((p) => p.map(Math.fround));
        if (
          Math.hypot(
            ...cross(
              p[1].map((v, k) => v - p[0][k]),
              p[2].map((v, k) => v - p[0][k]),
            ),
          ) < 1e-7
        )
          return;
        target.addTriangle(a[0], a[1], p, a[3], a[4], a[5]);
      },
    },
    face = writer(out, d),
    whole = plans.whole.outline,
    span = (k) => [Math.min(...whole.map((p) => p[k])), Math.max(...whole.map((p) => p[k]))],
    // Far away the podium's four corners say it all;its mapped outline has six more points.
    r = d <= 1 ? rect(span(0)[0], span(1)[0], span(0)[1], span(1)[1]) : whole,
    hs = putraArcades(d),
    fields = putraHallFields(d);
  shell(out, d, r, 0.35, 19, hs, 'wall');
  if (d >= 1)
    sides(
      writer(
        masked(
          out,
          hs.map((h) => prepareOpening(h, 0, d)),
        ),
        d,
      ),
      r,
      0.35,
      19,
      'wall',
      true,
    );
  const holes = [
    plans.hall.outline,
    ...plans.pavilions
      .slice(0, 4)
      .map((p) => circle(p.center, p.radius * 0.98, d === 0 ? 4 : d === 1 ? 8 : 16)),
  ];
  cap((slot, p, dir) => face(slot, p, dir, colors.metalRoof), r, 19, 'screen', holes);
  if (d >= 1) _underside(face, r, 18.75, 'trim', holes);
  for (const h of hs) {
    if (d >= 1) archBand(face, h, d, 0.3, 'trim', 0.08);
    lattice(face, h, d);
  }
  const wall = writer(
    masked(
      out,
      hs.map((h) => prepareOpening(h, 0, d)),
    ),
    d,
  );
  band(wall, r, 17.8, 0.8, 'trim', 1.003);
  shell(out, d, plans.hall.outline, 0.35, 25, d === 1 ? [] : fields, 'wall');
  cap(face, plans.hall.outline, 25, 'trim');
  for (const h of fields) {
    pane(face, h, d, d === 1 ? 0.06 : -0.22);
    if (d >= 1) archBand(face, h, d, 0.3, 'trim', 0.08);
  }
  const hallFace = writer(
    masked(
      out,
      fields.map((h) => prepareOpening(h, 0, d)),
    ),
    d,
  );
  for (const y of d === 0 ? [24.1] : [19.3, 24.1])
    band(hallFace, plans.hall.outline, y, 0.75, 'trim', 1.005);
  drum(face, plans.drum, 25, 33, d, true);
  dome(face, plans.dome, d);
  finial(face, plans.dome.center, 63, 67, d);
  for (const p of plans.pavilions) {
    drum(face, p, p.base, p.wallTop, d);
    dome(face, { ...p, base: p.wallTop }, d, true);
    finial(face, p.center, p.shellTop, p.totalHeight, d);
  }
  minaret(face, d);
  platform(face, d);
  courtHalls(face, d);
  gatePavilion(face, d);
  sidePortals(face, d);
}
export const buildPutraSkyline = outward((o) => build(o, 0), {
    ground: ['paving'],
    grade: court.groundY,
    maxTriangles: 1000,
  }),
  buildPutraDistrict = outward((o) => build(o, 1), {
    ground: ['paving'],
    grade: court.groundY,
    maxTriangles: 4000,
  }),
  buildPutraStreet = outward((o) => build(o, 2), { ground: ['paving'], grade: court.groundY }),
  buildPutraCloseup = outward((o) => build(o, 3), { ground: ['paving'], grade: court.groundY });
const cam = (name, position, lookAt) => ({ name, position, lookAt, fov: 48 });
export const putraStudy = {
  id: 'putra_mosque',
  key: 'putra_mosque',
  title: 'Putra Mosque',
  category: 'mosque',
  wikidataId: 'Q2344561',
  generationCommand: 'node packages/worldgen/scripts/generate-additional-landmarks.mjs',
  mapFrame: 'map-frame.json',
  fidelityTarget: 'medium-fi',
  build: outward((o) => build(o, 4), { ground: ['paving'], grade: court.groundY }),
  surfaceOverrides: scope.surfaceOverrides,
  brief: rec.scope,
  sourceFacts: { horizontalBasis: rec.identityBasis, architecturalHeights: rec.heightBasis },
  reconstruction: rec,
  scaleBasis: rec.heightBasis,
  refs: read('reference-metadata.json').currentRoundInspection.pictures.map((p) => p.page),
  nativeAxes: frame.nativeAxes,
  sourceDocuments: scope.sourceDocuments,
  sourceLicense:
    'Original geometry under repository license;map geometry ©OpenStreetMap contributors,ODbL-1.0. Reference pictures viewed only,not redistributed.',
  dataAttribution: '©OpenStreetMap contributors;Protomaps;Mapzen/USGS terrain.',
  sourceNotice:
    'Six existing shared256² sandstone,raw limestone,ceramic tile,marble,painted metal and bronze graphs;seven merged roles including local opaque glazing. Metric UVs,linear tints,no embedded images or unique atlas. Coarse diamond/grid rhythm is original abstraction and does not copy historic tile/calligraphy artwork.',
  importReason: rec.scope,
  previewGround: false,
  previewTerrain: scope.previewTerrain,
  mediumFiContext: scope.mediumFiContext,
  geographic: () => scope.geographic,
  geographicNote: scope.geographicNote,
  limitations: [
    rec.identityBasis,
    rec.heightBasis,
    scope.geographicNote,
    'Open pictures guide color,roof,turret,arcade,minaret and court vocabulary. Fine lattice,arabesques,inscriptions,interiors,current condition,court and lake levels,foundation engineering and physical-device/full-city performance are unverified or abstracted. The lakeside promenade with its red granite wall is not modelled;the drives under the court end behind their arches.',
  ],
  camera: scope.camera,
  qaLodCameras: scope.qaLodCameras,
  qaCameras: [
    cam('pink-main-dome-and-pavilions', [90, 63, 95], [0, 37, 0]),
    cam('pointed-arcade-and-upper-lattice', [70, 12, 2], [43, 10, 0]),
    cam('cream-diamond-dome-rhythm', [48, 62, 47], [1, 47, -1]),
    cam('outer-domed-pavilion', [64, 32, 57], [37.5, 25, 34]),
    cam('tiered-minaret', [124, 71, 63], [79, 65, 23]),
    cam('mapped-hall-podium-and-minaret', [30, 300, 0.1], [30, 12, 0]),
    cam('gate-pavilion-from-the-plaza', [176, 6, -30], [118, 5, 0]),
    cam('open-halls-round-the-court', [93, -2.4, -31], [62, 1.5, 40]),
    cam('court-and-terrace-from-the-lake', [80, 61, -202], [38, 12, -13]),
  ],
};
