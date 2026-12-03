import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.94 },
  carved: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.93 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
};

const ashlar = rgb('9b9381');
const coping = rgb('a7a090');
const recess = rgb('746f60');
const wetStone = rgb('7a7866');
const timber = rgb('7e654b');
const metal = rgb('635b4d');
const center = (ring) =>
  ring.reduce(([x, z], p) => [x + p[0] / ring.length, z + p[1] / ring.length], [0, 0]);
const lerp = (a, b, t) => a.map((value, axis) => value + (b[axis] - value) * t);
const dot = ([x, z], [a, b]) => x * a + z * b;
const point = ([x, z], y) => [x, y, z];
const tint = (color, amount) => color.map((component) => Math.min(0.96, component * amount));
const capRef = 'palette:#ffffff';

const profile = [
  [0, 1, ashlar],
  [0.075, 1, ashlar],
  [0.102, 0.988, recess],
  [0.148, 0.988, coping],
  [0.185, 0.974, ashlar],
  [0.252, 0.971, ashlar],
  [0.288, 0.961, recess],
  [0.751, 0.958, ashlar],
  [0.791, 0.973, coping],
  [0.844, 0.974, ashlar],
  [0.865, 0.988, recess],
  [0.914, 1.001, coping],
  [0.978, 1.001, ashlar],
  [1, 0.983, coping],
];
const skylineProfile = [profile[0], profile[11], profile.at(-1)];
const districtProfile = profile.filter((_, index) => ![2, 5, 9, 12].includes(index));

function stairFace(ring, direction) {
  const faces = outwardRing(ring).map((p, i, points) =>
    wallFace(p, points[(i + 1) % points.length]),
  );
  return faces.reduce((selected, candidate) =>
    dot(candidate.normal, direction) > dot(selected.normal, direction) ? candidate : selected,
  );
}

const stairs = site.tiers.map((tier, i) => {
  const plan = outwardRing(tier.outline);
  return [site.axes.east, site.axes.north].map((axis, route) => {
    const facade = stairFace(plan, axis);
    const next = site.tiers[i + 1];
    const middle = facade.length / 2 + (route === 1 ? 0.45 : 0);
    const onFace = facade.P(middle, 0);
    const lip = next
      ? Math.max(...next.outline.map((p) => dot(p, facade.normal)))
      : dot([onFace[0], onFace[2]], facade.normal) - 1.95;
    const run = dot([onFace[0], onFace[2]], facade.normal) - lip;
    return { facade, middle, run, route, width: route === 0 ? 3.4 - i * 0.15 : 1.72 };
  });
});

function profileWall(out, tier, index, level) {
  const ring = outwardRing(tier.outline);
  const axes = stairs[index];
  const plan = ring.flatMap((p, i) => {
    const face = wallFace(p, ring[(i + 1) % ring.length]);
    const stair = axes.find(({ facade }) => dot(face.normal, facade.normal) > 0.96);
    if (!stair) return [p];
    const { middle, run, width } = stair;
    const a = middle - width * 0.62;
    const b = middle + width * 0.62;
    const inset = run + 0.72;
    return [
      p,
      ...[
        [a, 0],
        [a, -inset],
        [b, -inset],
        [b, 0],
      ].map(([x, z]) => {
        const q = face.P(x, 0, z);
        return [q[0], q[2]];
      }),
    ];
  });
  const origin = center(ring);
  const shape = [skylineProfile, districtProfile, profile, profile][level];
  const [base, top] = tier.heights;
  const row = (i) => {
    const [height, scale] = shape[i];
    return plan.map((p) => point(lerp(origin, p, scale), base + height * (top - base)));
  };
  for (let j = 1; j < shape.length; j++) {
    const bottom = row(j - 1);
    const upper = row(j);
    const columnColor = shape[j][2];
    for (let s = 0; s < plan.length; s++) {
      const t = (s + 1) % plan.length;
      const width = Math.hypot(plan[t][0] - plan[s][0], plan[t][1] - plan[s][1]);
      const segments = level < 2 ? 1 : Math.max(1, Math.ceil(width / (level === 2 ? 7 : 2.8)));
      for (let k = 0; k < segments; k++) {
        const a = k / segments;
        const b = (k + 1) / segments;
        const tone = tint(
          columnColor,
          segments === 1 ? 1 : 0.83 + ((k * 37 + index * 19 + s * 11 + j * 29) % 23) / 100,
        );
        quad4(
          out,
          'masonry',
          lerp(bottom[s], bottom[t], a),
          lerp(bottom[s], bottom[t], b),
          lerp(upper[s], upper[t], b),
          lerp(upper[s], upper[t], a),
          tone,
        );
      }
    }
  }
  const deck = plan.map((p) => lerp(origin, p, 0.983));
  out.addCap(
    'carved',
    capRef,
    deck,
    [],
    () => top,
    [0, 1, 0],
    (p) => p,
    wetStone,
  );
  if (index === 0)
    out.addCap(
      'carved',
      capRef,
      plan,
      [],
      () => base,
      [0, -1, 0],
      (p) => p,
      recess,
    );
}

function flight(out, tier, { facade: wall, middle, run, route, width }, index, level) {
  const modern = route === 1;
  const [base, top] = tier.heights;
  const entry = wall.P(middle, 0, index === 0 ? 0.9 : 0.22);
  const ramp = facade(
    [entry[0], entry[2]],
    wall.normal.map((v) => -v),
  );
  const start = index === 0 ? 0 : base;
  const half = width / 2;
  const length = run + (index === 0 ? 0.92 : 0.25);
  const steps = Math.max(3, Math.ceil((top - start) / [1.9, 0.9, 0.36, 0.27][level]));
  const rise = (top - start) / steps;
  const tread = length / steps;
  const slot = modern ? 'timber' : 'carved';
  const color = modern ? timber : coping;
  for (let j = 0; j < steps; j++) {
    const height = start + rise * (j + 1);
    const ruined = !modern && [0, 1, 3].includes(index) && j >= steps * 0.24 && j < steps * 0.67;
    if (ruined) continue;
    fbox(
      out,
      slot,
      ramp,
      j * tread,
      (j + 1) * tread + 0.015,
      height - (modern && level >= 2 ? 0.12 : rise + 0.12),
      height,
      -half,
      half,
      tint(color, 0.86 + ((j * 7 + index * 17) % 17) / 100),
      { bottom: modern },
    );
  }
  if (level === 0) return;
  for (const side of [-1, 1]) {
    const d = side * (half + 0.09);
    if (modern) {
      beam(
        out,
        'timber',
        ramp.P(0, start - 0.14, d),
        ramp.P(length, top - 0.15, d),
        0.16,
        0.32,
        timber,
      );
      beam(
        out,
        'metal',
        ramp.P(0, start + 1.02, d),
        ramp.P(length, top + 1.02, d),
        0.065,
        0.055,
        metal,
      );
      const poles = level === 1 ? 3 : 6;
      for (let i = 0; i < poles; i++) {
        const h = start + (top - start) * (i / poles);
        beam(
          out,
          'metal',
          ramp.P((length * i) / poles, h - 0.14, d),
          ramp.P((length * i) / poles, h + 1.04, d),
          0.065,
          0.065,
          metal,
        );
      }
    } else {
      const cheeks = level === 1 ? 4 : 9;
      for (let i = 0; i < cheeks; i++) {
        const h = start + (top - start) * (i / cheeks);
        fbox(
          out,
          'carved',
          ramp,
          (length * i) / cheeks,
          (length * (i + 1)) / cheeks,
          h - 0.4,
          h + 0.57 + (i % 3) * 0.08,
          d - 0.25,
          d + 0.25,
          tint(wetStone, 0.91 + (i % 4) * 0.045),
          { bottom: true },
        );
      }
    }
  }
  if (!modern && level >= 2 && [0, 1, 3].includes(index)) {
    // Dark timber braces remain visible across damaged parts of the east axial staircase.
    const a = 0.28;
    const b = 0.69;
    const h0 = start + (top - start) * a;
    const h1 = start + (top - start) * b;
    for (const side of [-1, 1]) {
      beam(
        out,
        'timber',
        ramp.P(length * a, h0, side * half * 0.86),
        ramp.P(length * b, h1, side * half * 0.86),
        0.09,
        0.11,
        recess,
      );
      beam(
        out,
        'timber',
        ramp.P(length * a, h0, side * half * 0.86),
        ramp.P(length * b, h1, -side * half * 0.86),
        0.075,
        0.075,
        recess,
      );
    }
  }
}

function summit(out, level) {
  const { summitFence, tiers, axes } = site;
  const top = tiers.at(-1).heights[1];
  const stoneFace = facade([0, 0], axes.east);
  const altar = center(tiers.at(-1).outline);
  const platform = facade(altar, axes.north);
  fbox(out, 'carved', platform, -1.92, 1.92, top - 0.05, top + 0.38, -1.55, 1.55, wetStone);
  fbox(out, 'carved', platform, -1.3, 1.35, top + 0.38, top + 0.83, -1.16, 1.17, coping);
  for (const side of [-1, 1]) {
    const lateral = side * 1.16;
    fbox(
      out,
      'carved',
      stoneFace,
      2.05,
      2.72,
      top - 0.09,
      top + 1.58,
      lateral - 0.28,
      lateral + 0.27,
      ashlar,
    );
    fbox(
      out,
      'carved',
      stoneFace,
      2.08,
      2.63,
      top + 1.57,
      top + 1.78,
      lateral - 0.23,
      lateral + 0.18,
      wetStone,
    );
  }
  if (level < 2) return;
  const fenceY = tiers[5].heights[1];
  for (let i = 0; i < summitFence.length; i++) {
    const wall = wallFace(summitFence[i], summitFence[(i + 1) % summitFence.length]);
    // The north and east approaches interrupt the perimeter nearest the visitor stair and axial ruins.
    const split = dot(wall.normal, axes.north) > 0.9 || dot(wall.normal, axes.east) > 0.9;
    const stretches = split
      ? [
          [0, wall.length / 2 - 1.13],
          [wall.length / 2 + 1.13, wall.length],
        ]
      : [[0, wall.length]];
    for (const [a, b] of stretches) {
      fbox(out, 'metal', wall, a, b, fenceY + 0.93, fenceY + 0.99, -0.024, 0.024, metal);
      const spacing = level === 2 ? 1.5 : 0.48;
      const posts = Math.max(1, Math.ceil((b - a) / spacing));
      for (let j = 0; j < posts; j++) {
        const p = a + ((j + 0.5) * (b - a)) / posts;
        fbox(
          out,
          'metal',
          wall,
          p - 0.022,
          p + 0.022,
          fenceY - 0.07,
          fenceY + 1.01,
          -0.022,
          0.022,
          metal,
        );
      }
    }
  }
}

function build(target, level) {
  const out = withFootprintCaps(target);
  for (let i = 0; i < site.tiers.length; i++) {
    const tier = site.tiers[i];
    profileWall(out, tier, i, level);
    for (const ramp of stairs[i]) flight(out, tier, ramp, i, level);
  }
  summit(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
