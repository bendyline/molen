import {
  abox,
  facade,
  fbox,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  coping: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.92 },
  grass: { slot: 'roof', graph: 'earth_rammed', roughness: 1 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.95 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
};
const stone = rgb('8e8980');
const dryStone = rgb('a29a86');
const stoneBand = rgb('a49b88');
const weathered = rgb('716c60');
const turf = rgb('aaa272');
const fadedTurf = rgb('b4a77b');
const buffRender = rgb('d8ba7b');
const ashlar = rgb('b6ad94');
const shadowStone = rgb('666258');
const mix = (a, b, t) => a + (b - a) * t;
const tint = (color, shade) => color.map((v) => v * shade);
const step = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const yaw = (a, b) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    d = Math.hypot(dx, dz);
  return [dz / d, -dx / d];
};
function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}
function sideAt(points, index, distance, closed, side) {
  const n = points.length;
  const p = points[index],
    a = points[(index + n - 1) % n],
    b = points[(index + 1) % n];
  const before = yaw(a, p),
    after = yaw(p, b);
  if (!closed && index === 0) return p.map((v, i) => v + after[i] * side * distance);
  if (!closed && index === n - 1) return p.map((v, i) => v + before[i] * side * distance);
  const k = Math.max(0.48, 1 + before[0] * after[0] + before[1] * after[1]);
  return p.map((v, i) => v + ((before[i] + after[i]) * distance * side) / k);
}
const sections = {
  // Displacement from the photographed crest and relative height as a share of the wall.
  bastions: [
    [2.55, -0.16, 'masonry'],
    [0, 0.76, 'coping'],
    [0, 0.87, 'masonry'],
    [-0.16, 1, 'coping'],
    [-1.55, 1, 'masonry'],
    [-1.55, 0.72, 'grass'],
    [-2.15, 0.34, 'earth'],
    [-4.2, -0.22],
  ],
  eastRavelin: [
    [1.1, -0.29, 'masonry'],
    [0, 0.9, 'coping'],
    [-0.16, 1, 'grass'],
    [-3.8, 0.63, 'earth'],
    [-6.6, -0.18],
  ],
  southRavelin: [
    [1.2, -0.29, 'masonry'],
    [0, 0.88, 'coping'],
    [-0.16, 1, 'grass'],
    [-3.65, 0.66, 'earth'],
    [-6.7, -0.16],
  ],
  westShoulder: [
    [0.55, -0.38, 'masonry'],
    [0, 0.87, 'coping'],
    [-0.08, 1, 'grass'],
    [-1.1, 0.26, 'earth'],
    [-2, -0.37],
  ],
  southCounterscarp: [
    [0.67, -0.21, 'masonry'],
    [0, 0.83, 'coping'],
    [-0.12, 1, 'grass'],
    [-4.4, 0.55, 'earth'],
    [-6.75, -0.18],
  ],
  outerCurtain: [
    [0.92, -0.21, 'masonry'],
    [0, 0.84, 'coping'],
    [-0.15, 1, 'grass'],
    [-0.48, 0.73, 'earth'],
    [-1.25, -0.46],
  ],
};
// Both toes of a bank run this far on below ground, because the open terrain falls away under the southern works.
const footing = 6.6;
const majorColor = { masonry: stone, coping: stoneBand, grass: turf, earth: fadedTurf };
const outerColor = { masonry: dryStone, coping: stoneBand, grass: turf, earth: fadedTurf };
// The gate standing in a wall and half its width. The wall runs up to both sides of the gate.
const gateIn = {
  bastions: [site.junctions.inner, 3.96],
  outerCurtain: [site.junctions.outer, 3.65],
};
/** The stretches of one wall side to draw, each as the start and end share of every profile line. */
function stretches(name, from, to) {
  const all = (value) => from.map(() => value);
  const [gate, halfSpan] = gateIn[name] ?? [];
  if (!gate) return [[all(0), all(1)]];
  const { along, normal } = facade(gate.center, [gate.axis[1], -gate.axis[0]]);
  const offset = ([x, , z], [ax, az]) => (x - gate.center[0]) * ax + (z - gate.center[1]) * az;
  const cuts = from.map((p, m) => {
    const [a, b] = [offset(p, along), offset(to[m], along)];
    const shares = [-1, 1].map((s) => (s * (halfSpan - 0.06) - a) / (b - a));
    return shares.sort((s, t) => s - t).map((t) => Math.max(0, Math.min(1, t)));
  });
  const [enter, leave] = [0, 1].map((k) => cuts.map((cut) => cut[k]));
  const middle = step(from[1], to[1], (enter[1] + leave[1]) / 2);
  if (enter[1] === leave[1] || Math.abs(offset(middle, normal)) > gate.depth / 2)
    return [[all(0), all(1)]];
  const kept = [];
  if (enter[1] > 0) kept.push([all(0), enter]);
  if (leave[1] < 1) kept.push([leave, all(1)]);
  return kept;
}
function wall(out, name, detail) {
  const source = site.walls[name],
    section = sections[name];
  const { points, grades, closed } = source;
  const side =
    name === 'westShoulder' || name === 'southRavelin' || name === 'outerCurtain' ? -1 : 1;
  const height = name === 'bastions' ? 6 : name === 'outerCurtain' ? 2.7 : 2.2;
  const colors = name === 'bastions' ? majorColor : outerColor;
  const crown =
    detail === 0 && name !== 'bastions' ? section.filter((_, i) => i !== 1 && i !== 3) : section;
  const [outer, inner] = [crown[0], crown.at(-1)];
  const [outerFoot, innerFoot] = [
    [outer[0], outer[1] - footing / height, 'masonry'],
    [inner[0], inner[1] - footing / height],
  ];
  // The far level has no triangles to spare: its toes slope down to the footings.
  const profile =
    detail === 0
      ? [outerFoot, ...crown.slice(1, -1), innerFoot]
      : [outerFoot, ...crown.slice(0, -1), [...inner, 'earth'], innerFoot];
  const faces = points.map((p, i) =>
    profile.map(([distance, heightFactor]) => {
      const [x, z] = sideAt(points, i, distance, closed, side);
      return [x, grades[i] + heightFactor * height, z];
    }),
  );
  for (let i = 0; i < points.length - (closed ? 0 : 1); i++) {
    const j = (i + 1) % points.length;
    const len = Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
    for (const [from, to] of stretches(name, faces[i], faces[j])) {
      const run = (to[1] - from[1]) * len;
      const slotted = detail >= 2 && name === 'bastions' && [11, 13, 16, 18].includes(i);
      const pieces = slotted
        ? Math.max(1, Math.round(run / 9))
        : detail >= 2
          ? Math.ceil(run / (detail === 3 ? 5.6 : 10.2))
          : 1;
      const divisions = slotted ? pieces * 3 : pieces;
      for (let k = 0; k < divisions; k++) {
        const station = (n) =>
          slotted ? (Math.floor(n / 3) + [0, 0.36, 0.64][n % 3]) / pieces : n / pieces;
        const a = step(from, to, station(k)),
          b = step(from, to, station(k + 1));
        for (let m = 0; m < profile.length - 1; m++) {
          const slot = profile[m][2],
            c0 = step(faces[i][m], faces[j][m], a[m]),
            c1 = step(faces[i][m], faces[j][m], b[m]),
            c2 = step(faces[i][m + 1], faces[j][m + 1], b[m + 1]),
            c3 = step(faces[i][m + 1], faces[j][m + 1], a[m + 1]);
          // Splay the southern gun openings from a low sill to the coping.
          if (slotted) {
            const lower = (v, index, n) => {
              if (n % 3 && index >= 3 && index <= 5) v[1] -= index === 3 ? 0.49 : 1.08;
            };
            lower(c0, m, k);
            lower(c1, m, k + 1);
            lower(c2, m + 1, k + 1);
            lower(c3, m + 1, k);
          }
          const spread = slot === 'grass' || slot === 'earth' ? 0.085 : 0.045;
          const color = tint(colors[slot], 0.96 + spread * Math.sin(i * 8.73 + k * 16.39 + m));
          if (side > 0) quad(out, slot, c1, c0, c3, c2, color);
          else quad(out, slot, c0, c1, c2, c3, color);
        }
      }
      for (const [ends, start] of [
        [from, true],
        [to, false],
      ]) {
        const t = ends[1];
        const atOuterEnd = !closed && ((i === 0 && start) || (j === points.length - 1 && !start));
        if (!atOuterEnd && (t === 0 || t === 1)) continue;
        const edge = faces[i]
          .slice(0, detail === 0 ? undefined : -1)
          .map((p, m) => step(p, faces[j][m], ends[m]));
        const bottom = [edge.at(-1)[0], edge[0][1] - 0.17, edge.at(-1)[2]];
        for (let m = 0; m < edge.length - 1; m++) {
          const a = edge[m],
            b = edge[m + 1];
          if (side > 0 === start) tri(out, 'masonry', bottom, b, a, dryStone);
          else tri(out, 'masonry', bottom, a, b, dryStone);
        }
      }
    }
  }
}
function gate(out, settings, detail, ceremonial) {
  const { center, axis, halfWidth, depth, terrain, clearHeight } = settings;
  const span = ceremonial ? 3.96 : 3.65;
  const shell = ceremonial ? 'lime' : 'masonry',
    skin = ceremonial ? buffRender : stone;
  const direction = [axis[1], -axis[0]];
  const frame = facade(center, direction);
  const spring = terrain + clearHeight - halfWidth;
  const crest = terrain + clearHeight + (ceremonial ? 1.22 : 0.52);
  const approach = depth / 2;
  const arch = roundArch(halfWidth, [3, 5, 7, 9][detail]);
  const p = (u, y, offset) => frame.P(u, y, offset);
  const base = terrain - 0.85;
  for (const [l, r] of [
    [-span, -halfWidth],
    [halfWidth, span],
  ]) {
    fbox(out, shell, frame, l, r, base, crest, -approach, approach, skin);
  }
  for (let i = 0; i < arch.length - 1; i++) {
    const [a, z] = arch[i],
      [b, w] = arch[i + 1];
    for (const side of [-1, 1]) {
      const f = side * approach;
      if (side > 0)
        quad(
          out,
          shell,
          p(a, spring + z, f),
          p(b, spring + w, f),
          p(b, crest, f),
          p(a, crest, f),
          skin,
        );
      else
        quad(
          out,
          shell,
          p(b, spring + w, f),
          p(a, spring + z, f),
          p(a, crest, f),
          p(b, crest, f),
          skin,
        );
    }
    quad(
      out,
      'masonry',
      p(a, spring + z, -approach),
      p(b, spring + w, -approach),
      p(b, spring + w, approach),
      p(a, spring + z, approach),
      shadowStone,
    );
  }
  quad(
    out,
    'coping',
    p(-halfWidth, crest, approach),
    p(halfWidth, crest, approach),
    p(halfWidth, crest, -approach),
    p(-halfWidth, crest, -approach),
    ashlar,
  );
  if (ceremonial) {
    const amp = detail <= 1 ? 0.1 : 0.19;
    fbox(
      out,
      'coping',
      frame,
      -span - 0.16,
      span + 0.16,
      crest - 0.12,
      crest + 0.12,
      approach - 0.84,
      approach + amp,
      ashlar,
    );
    // White stone surrounds and a shallow cap over the inner gateway.
    const light = rgb('e7ddc5');
    const ledge = approach + 0.27;
    const radius = 3.1;
    const sides = detail ? 12 : 6;
    const bands = detail ? 5 : 2;
    function crown(i, j) {
      const u = (2 * Math.PI * i) / sides;
      const v = (j / bands) * Math.PI * 0.5;
      return p(
        radius * Math.cos(u) * Math.cos(v),
        crest + 2.3 * Math.sin(v),
        radius * Math.sin(u) * Math.cos(v),
      );
    }
    for (let i = 0; i < sides; i++)
      for (let j = 0; j < bands; j++) {
        const a = crown(i, j),
          b = crown(i + 1, j),
          c = crown(i + 1, j + 1),
          d = crown(i, j + 1);
        tri(out, 'lime', a, c, b, light);
        if (j + 1 < bands) tri(out, 'lime', a, d, c, light);
      }
    if (detail) {
      for (const sign of [-1, 1]) {
        const u = sign * (halfWidth + 0.27);
        fbox(out, 'coping', frame, u - 0.25, u + 0.25, base, spring, approach - 0.06, ledge, light);
        fbox(
          out,
          'coping',
          frame,
          u - 0.34,
          u + 0.34,
          spring - 0.18,
          spring + 0.04,
          ledge - 0.16,
          ledge + 0.09,
          light,
        );
      }
      for (let i = 0; i + 1 < arch.length; i++) {
        function voussoir(j, r, offset) {
          const [x, y] = arch[j];
          return p(x * r, spring + y * r, offset);
        }
        const a = voussoir(i, 1, ledge),
          b = voussoir(i + 1, 1, ledge),
          c = voussoir(i + 1, 1.24, ledge),
          d = voussoir(i, 1.24, ledge);
        quad(out, 'coping', a, b, c, d, light);
        quad(out, 'coping', b, a, voussoir(i, 1, approach), voussoir(i + 1, 1, approach), ashlar);
        quad(
          out,
          'coping',
          d,
          c,
          voussoir(i + 1, 1.24, approach),
          voussoir(i, 1.24, approach),
          light,
        );
      }
    }
  }
}
function sentry(out, point, detail, i) {
  const {
    center: [x, z],
    grade,
  } = point;
  const feet = grade + 4.4,
    n = detail >= 2 ? 8 : detail ? 5 : 4;
  const radius = detail === 3 ? 0.94 : 0.98;
  const ring = (r, y) =>
    Array.from({ length: n }, (_, j) => {
      const angle = -(j / n) * 2 * Math.PI + i * 0.68;
      return [x + r * Math.cos(angle), y, z + r * Math.sin(angle)];
    });
  const frames =
    detail === 0
      ? [
          [radius, feet],
          [radius, feet + 2.7],
        ]
      : [
          [0.22, feet],
          [0.72, feet + 0.67],
          [radius, feet + 0.91],
          [radius, feet + 2.47],
          [radius + 0.16, feet + 2.57],
          [radius + 0.16, feet + 2.73],
          [0.55, feet + 3.17],
          [0.11, feet + 3.48],
        ];
  const rings = frames.map(([r, y]) => ring(r, y));
  for (let k = 0; k < rings.length - 1; k++)
    for (let j = 0; j < n; j++) {
      const b = (j + 1) % n,
        trim = k >= 3;
      quad(
        out,
        trim ? 'coping' : 'masonry',
        rings[k][j],
        rings[k][b],
        rings[k + 1][b],
        rings[k + 1][j],
        trim ? ashlar : stone,
      );
    }
  for (let j = 0; j < n; j++)
    tri(out, 'coping', rings.at(-1)[j], rings.at(-1)[(j + 1) % n], [x, feet + 3.57, z], ashlar);
  if (detail < 2) return;
  const normal = [-Math.sin(i * 0.68), Math.cos(i * 0.68)];
  const opening = facade([x - normal[0] * radius, z + normal[1] * radius], [normal[1], -normal[0]]);
  fbox(out, 'masonry', opening, -0.052, 0.052, feet + 1.47, feet + 2.05, 0, 0.037, weathered);
  abox(
    out,
    'coping',
    [x - 0.074, feet + 3.55, z - 0.074],
    [x + 0.074, feet + 3.73, z + 0.074],
    ashlar,
  );
}
function entranceBridge(out, detail) {
  const {
    ends: [a, b],
    deckY,
    width,
    length,
  } = site.entranceBridge;
  const direction = b.map((v, i) => (v - a[i]) / length);
  const across = [-direction[1], direction[0]];
  const point = (t, u, y = 0) => {
    const [x, z] = step(a, b, t);
    return [x + u * across[0], mix(...deckY, t) + y, z + u * across[1]];
  };
  const beam = (a, b, lo, hi, floor, top, color, roof) => {
    const x = point(a, lo, floor),
      y = point(b, lo, floor),
      z = point(b, hi, floor),
      w = point(a, hi, floor);
    const X = point(a, lo, top),
      Y = point(b, lo, top),
      Z = point(b, hi, top),
      W = point(a, hi, top);
    if (roof) quad(out, 'timber', X, W, Z, Y, color);
    quad(out, 'timber', x, X, Y, y, color);
    quad(out, 'timber', z, Z, W, w, color);
    quad(out, 'timber', x, w, W, X, color);
    quad(out, 'timber', y, Y, Z, z, color);
  };
  const edge = width / 2;
  const oak = rgb('878177'),
    hewn = rgb('736a58');
  const boards = detail < 2 ? 1 : detail === 2 ? 16 : 37;
  for (let i = 0; i < boards; i++) {
    const t = i / boards,
      q = (i + 1) / boards;
    quad(
      out,
      'timber',
      point(t, -edge),
      point(t, edge),
      point(q, edge),
      point(q, -edge),
      tint(oak, 0.99 + 0.065 * Math.sin(i * 8.213)),
    );
  }
  beam(0, 1, -edge, edge, -0.24, 0, hewn, false);
  for (const lateral of [-1, 1]) {
    const mid = lateral * (edge - 0.08);
    beam(0.018, 0.982, mid - 0.09, mid + 0.09, 0.06, 0.54, hewn, true);
    if (detail < 2) continue;
    for (const t of [0.035, 0.23, 0.45, 0.65, 0.83, 0.965])
      beam(t - 0.008, t + 0.008, mid - 0.12, mid + 0.12, -0.18, 0.62, hewn, true);
  }
}
// The central work surrounds the separately mapped Casa do Governador. Keep
// the mapped house on its raised terrace. OSM ways 1157657250-52 give its edges.
// The measured plan controls the footprint. Heights use the main curtain as datum.
function redoubt(out, detail) {
  const corners = [
    [-36.4, -6.6],
    [-31, 20.4],
    [-28, 22.3],
    [6.7, 14.8],
    [8.9, 12.1],
    [3.3, -14.4],
  ];
  const summit = 10.84;
  const base = 1.2;
  const cx = -13.8,
    cz = 3;
  const pos = ([x, z], y, scale) => [cx + (x - cx) * scale, y, cz + (z - cz) * scale];
  for (let j = 0; j < corners.length; j++) {
    const a = corners[j],
      b = corners[(j + 1) % corners.length];
    const band = (lo, hi, r, s, slot, color) =>
      quad(out, slot, pos(a, lo, r), pos(b, lo, r), pos(b, hi, s), pos(a, hi, s), color);
    band(base, summit, 1, 0.92, 'masonry', weathered);
    tri(out, 'grass', pos(a, summit, 0.92), pos(b, summit, 0.92), [cx, summit, cz], fadedTurf);
    if (detail) {
      band(summit - 0.16, summit + 0.58, 0.931, 0.931, 'coping', dryStone);
      band(summit + 0.58, summit, 0.88, 0.88, 'masonry', stone);
      band(summit + 0.58, summit + 0.58, 0.931, 0.88, 'coping', ashlar);
    }
  }
  // Approximate the small plan of OSM 1151367908 on the terrace. It falls
  // below the procedural building cutoff in the local tile. Leave the map
  // surface below the platform and the three courtyard ranges undisturbed.
  const house = facade([-15.54, 1.71], [0.98, -0.19]);
  const pale = rgb('e3d5b4');
  fbox(out, 'lime', house, -3.91, 3.91, summit - 0.2, summit + 4.4, -3.97, 3.97, pale);
  fbox(out, 'coping', house, -4.06, 4.06, summit + 4.36, summit + 4.67, -4.12, 4.12, stoneBand);
  const hip = [
    [-4, -4],
    [4, -4],
    [4, 4],
    [-4, 4],
  ].map(([x, z]) => house.P(x, summit + 4.67, z));
  for (let i = 0; i < 4; i++)
    tri(out, 'masonry', hip[(i + 1) % 4], hip[i], house.P(0, summit + 5.86, 0), rgb('a98666'));
  if (detail) {
    for (const sign of [-1, 1]) {
      const center = sign * 4;
      for (const x of [-2.25, 0, 2.25]) {
        fbox(
          out,
          'timber',
          house,
          x - 0.41,
          x + 0.41,
          summit + (x === 0 ? 0.01 : 1.46),
          summit + 3.05,
          center - 0.075,
          center + 0.075,
          shadowStone,
        );
        fbox(
          out,
          'coping',
          house,
          x - 0.55,
          x + 0.55,
          summit + 3.05,
          summit + 3.24,
          center - 0.13,
          center + 0.13,
          ashlar,
        );
      }
    }
  }
  for (const i of [0, 1, 4, 5]) {
    const [x, , z] = pos(corners[i], summit, 0.918);
    sentry(out, { center: [x, z], grade: summit - 5.18 }, detail, i);
  }
}

function build(out, detail) {
  redoubt(out, detail);
  for (const key of Object.keys(sections)) wall(out, key, detail);
  gate(out, site.junctions.inner, detail, true);
  gate(out, site.junctions.outer, detail, false);
  for (const [i, row] of site.sentries.entries()) sentry(out, row, detail, i);
  entranceBridge(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
