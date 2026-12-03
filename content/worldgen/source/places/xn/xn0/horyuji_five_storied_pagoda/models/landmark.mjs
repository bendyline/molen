import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.89 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.94 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.86 },
};
const roofColors = ['46494b', '4d5053', '44494d', '525558', '464b50', '484b4b'].map(rgb);
const timber = rgb('453228'),
  shadow = rgb('302724'),
  agedEnd = rgb('8f7855');
const warmWood = rgb('574036'),
  railing = rgb('78533d'),
  fadedRed = rgb('86583d');
const pale = rgb('c9c3ad'),
  grout = rgb('8d8471'),
  stone = rgb('a19a86');
const glaze = rgb('848781'),
  bronze = rgb('424d46'),
  copper = rgb('5b6a5a');
const { east, south } = site.axes;
const world = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const footprint = (x, z) =>
  [
    [-x, -z],
    [-x, z],
    [x, z],
    [x, -z],
  ].map(([u, v]) => {
    const p = world([u, 0, v]);
    return [p[0], p[2]];
  });
const faces = (x, z) => {
  const ring = footprint(x, z);
  return ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
};
const mix = (a, b, t) => a + (b - a) * t;
const slab = (out, slot, x, z, y0, y1, color) =>
  extrude(withFootprintCaps(out), slot, footprint(x, z), y0, y1, color, { bottom: true });
const block = (out, slot, f, u, v, y0, y1, inner, outer, color) =>
  fbox(out, slot, f, u, v, y0, y1, inner, outer, color, { bottom: true });
const facePanel = (out, slot, f, u, v, y0, y1, depth, color) =>
  quad4(
    out,
    slot,
    f.P(u, y0, depth),
    f.P(v, y0, depth),
    f.P(v, y1, depth),
    f.P(u, y1, depth),
    color,
  );
const semi = (x, z, side, t) => {
  switch (side) {
    case 0:
      return [-x, z * t];
    case 1:
      return [x * t, z];
    case 2:
      return [x, -z * t];
    default:
      return [-x * t, -z];
  }
};

function footing(out, level) {
  const baseX = 4.34,
    baseZ = 4.51;
  slab(out, 'stone', baseX + 0.12, baseZ + 0.12, -0.92, 0.06, grout);
  slab(out, 'stone', baseX, baseZ, 0.02, site.deck - 0.13, stone);
  if (level > 0) slab(out, 'stone', baseX + 0.045, baseZ + 0.05, site.deck - 0.13, site.deck, pale);
  for (const [i, f] of faces(baseX, baseZ).entries()) {
    const approach = site.stairs[i],
      mid = f.length / 2,
      half = 1.17;
    const reach = approach.toe - (i % 2 ? baseZ : baseX);
    const floor = approach.floor - site.terrainDatum;
    const steps = level === 0 ? 2 : Math.ceil((site.deck - floor) / 0.19);
    for (let k = 0; k < steps; k++) {
      const toe = reach * (1 - k / steps);
      const end = k === steps - 1 ? -0.035 : reach * (1 - (k + 1) / steps) - 0.006;
      const treadY = mix(floor, site.deck, (k + 1) / steps);
      block(
        out,
        'stone',
        f,
        mid - half,
        mid + half,
        floor - 0.09,
        treadY,
        end,
        toe,
        k % 2 ? stone : pale,
      );
    }
    if (level === 0) continue;
    for (const sign of [-1, 1]) {
      const u = mid + sign * (half + 0.115);
      beam(
        out,
        'stone',
        f.P(u, floor + 0.15, reach),
        f.P(u, site.deck + 0.075, 0.01),
        0.21,
        0.23,
        pale,
      );
    }
    const panels = Math.ceil(f.length / 1.08);
    for (let p = 0; p < panels; p++) {
      const u = (p * f.length) / panels;
      if (u < mid + half && u + f.length / panels > mid - half) continue;
      facePanel(
        out,
        'stone',
        f,
        u + 0.018,
        u + f.length / panels - 0.018,
        0.07,
        site.deck - 0.14,
        0.012,
        p % 3 ? stone : grout,
      );
    }
  }
}

function roofPoint(roof, side, along, inward, dy = 0) {
  const [x, z] = semi(
    mix(roof.halfX, roof.innerX, inward),
    mix(roof.halfZ, roof.innerZ, inward),
    side,
    along,
  );
  const sweep = roof.turn * Math.pow(Math.abs(along), 3) * (1 - 0.66 * inward);
  const pitch = roof.rise * (0.22 * inward + 0.78 * inward * inward);
  return world([x, roof.y + pitch + sweep + dy, z]);
}

function roofSkin(out, roof, level, canopy) {
  const columns = [2, 3, 6, 10][level],
    bands = [2, 3, 4, 6][level];
  const thickness = canopy ? 0.13 : 0.24;
  const tint = canopy ? rgb('80755d') : roofColors[1];
  for (let side = 0; side < 4; side++) {
    const point = (u, t, dy = 0) => roofPoint(roof, side, u, t, dy);
    for (let col = 0; col < columns; col++) {
      const a = (col * 2) / columns - 1,
        b = ((col + 1) * 2) / columns - 1;
      for (let j = 0; j < bands; j++) {
        const t = j / bands,
          n = (j + 1) / bands;
        const p = point(a, t),
          q = point(b, t),
          r = point(b, n),
          s = point(a, n);
        const color =
          canopy || level === 0 ? tint : roofColors[(side + col + j * 2) % roofColors.length];
        tri(out, canopy ? 'wood' : 'tile', p, q, r, color);
        tri(out, canopy ? 'wood' : 'tile', p, r, s, color);
        const innerA = point(a, n, -thickness),
          innerB = point(b, n, -thickness);
        const outerA = point(a, t, -thickness),
          outerB = point(b, t, -thickness);
        tri(out, 'wood', outerB, outerA, innerA, shadow);
        tri(out, 'wood', outerB, innerA, innerB, shadow);
      }
      const p = point(a, 0, -thickness),
        q = point(b, 0, -thickness);
      quad4(out, 'wood', p, q, point(b, 0), point(a, 0), canopy ? agedEnd : warmWood);
    }
    if (level <= 1) continue;
    const n = Math.ceil(((side % 2 ? roof.halfX : roof.halfZ) * 2) / (level === 2 ? 0.83 : 0.415));
    const rail = canopy ? rgb('74684d') : roofColors[3];
    for (let i = 1; i < n; i++) {
      const u = (i * 2) / n - 1;
      const a = point(u, 0.014, 0.047),
        b = point(u, 0.19, 0.059);
      beam(out, canopy ? 'wood' : 'tile', a, b, canopy ? 0.073 : 0.106, 0.072, rail);
      if (level === 3) {
        const c = point(u, 0.47, 0.063),
          d = point(u, 0.76, 0.067),
          e = point(u, 0.979, 0.07);
        beamPath(
          out,
          canopy ? 'wood' : 'tile',
          [b, c, d, e],
          canopy ? 0.072 : 0.104,
          0.064,
          roofColors[(i + side) % roofColors.length],
        );
        const outer = point(u, 0.005, -thickness - 0.065);
        const inner = point(u, 0.68, -thickness - 0.087);
        beam(
          out,
          'wood',
          outer,
          inner,
          canopy ? 0.095 : 0.12,
          0.13,
          i % 5 === 0 ? warmWood : timber,
        );
        if (!canopy && level === 3) {
          const next = point(u, 0.057, 0.04);
          endTile(out, next, a, 0.081, (i + side) % 5 === 0 ? pale : glaze);
        }
      }
    }
    if (canopy) continue;
    beamPath(
      out,
      'tile',
      [point(-1, 0.01, 0.13), point(-1, 0.29, 0.135), point(-1, 0.59, 0.15), point(-1, 0.9, 0.16)],
      0.2,
      0.15,
      roofColors[2],
    );
    if (level === 3) {
      const a = point(-1, 0.005, -0.12),
        b = point(-1, 0.005, -0.64);
      beam(out, 'metal', a, b, 0.032, 0.032, bronze);
      bell(out, b);
    }
  }
}

function endTile(out, p, a, radius, tint) {
  const dx = a[0] - p[0],
    dz = a[2] - p[2];
  const length = Math.hypot(dx, dz);
  const cross = [-dz / length, dx / length];
  const ring = Array.from({ length: 6 }, (_, i) => {
    const angle = (i * Math.PI) / 3;
    return [
      a[0] + cross[0] * radius * Math.cos(angle),
      a[1] + radius * Math.sin(angle),
      a[2] + cross[1] * radius * Math.cos(angle),
    ];
  });
  for (let i = 0; i < ring.length; i++) {
    const nxt = ring[(i + 1) % ring.length];
    tri(out, 'tile', a, nxt, ring[i], tint);
  }
}

function bell(out, [x, y, z]) {
  lathe(
    out,
    'metal',
    [x, z],
    [
      [y - 0.15, 0.11, 0.11],
      [y - 0.1, 0.094, 0.094],
      [y + 0.025, 0.045, 0.045],
      [y + 0.075, 0, 0],
    ],
    6,
    copper,
    { capBottom: true },
  );
}

function facadeDetail(level) {
  if (level > 1) return block;
  return (out, slot, f, u, v, y0, y1, _inner, outer, color) =>
    facePanel(out, slot, f, u, v, y0, y1, outer, color);
}

function groundScreen(out, level) {
  const detail = facadeDetail(level);
  const w = 3.93,
    d = 4.12;
  slab(out, 'wood', w, d, site.deck, 4.23, shadow);
  for (const f of faces(w, d)) {
    const u = f.length / 2,
      opening = 0.59,
      bays = [0, u * 0.45, u - opening, u + opening, u * 1.55, f.length];
    if (level === 0) {
      facePanel(out, 'plaster', f, 0.04, u - opening, 1.01, 1.55, 0.02, pale);
      facePanel(out, 'plaster', f, u + opening, f.length - 0.04, 1.01, 1.55, 0.02, pale);
      continue;
    }
    for (const [i, start] of bays.slice(0, -1).entries()) {
      const end = bays[i + 1];
      if (i !== 2) {
        facePanel(out, 'plaster', f, start + 0.055, end - 0.055, 1.03, 1.56, 0.025, pale);
        detail(out, 'wood', f, start + 0.06, end - 0.06, 1.58, 1.73, 0.004, 0.13, timber);
        const bars = Math.ceil((end - start) / (level === 1 ? 1.0 : level === 2 ? 0.3 : 0.125));
        for (let j = 1; j < bars; j++) {
          const m = mix(start, end, j / bars);
          detail(
            out,
            'wood',
            f,
            m - 0.032,
            m + 0.032,
            1.68,
            3.31,
            0.022,
            0.145,
            j % 4 ? timber : warmWood,
          );
        }
      } else if (level > 1) {
        detail(out, 'wood', f, start + 0.022, end - 0.022, 1.13, 1.23, 0.09, 0.26, railing);
        detail(out, 'wood', f, start + 0.022, end - 0.022, 1.52, 1.63, 0.09, 0.26, warmWood);
        facePanel(out, 'plaster', f, start + 0.078, end - 0.078, 3.02, 3.43, 0.045, pale);
        for (const sign of [-1, 1]) {
          const m = u + sign * 0.25;
          detail(out, 'wood', f, m - 0.04, m + 0.04, 1.09, 1.65, 0.07, 0.2, railing);
        }
      }
      detail(out, 'wood', f, start - 0.075, start + 0.075, site.deck, 3.47, -0.03, 0.14, timber);
    }
    detail(out, 'wood', f, -0.08, f.length + 0.08, 3.32, 3.48, 0.02, 0.16, warmWood);
  }
}

function frame(out, roof, floor, level, tier) {
  const detail = facadeDetail(level);
  const y = roof.y + 0.87,
    w = roof.body,
    d = roof.bodyZ;
  slab(out, 'plaster', w, d, floor, y, pale);
  if (level === 0) {
    slab(out, 'wood', w + 0.1, d + 0.1, y - 0.49, y + 0.05, shadow);
    return;
  }
  for (const f of faces(w, d)) {
    const posts = [-0.01, f.length * 0.316, f.length * 0.683, f.length + 0.01];
    for (const u of posts) {
      detail(out, 'wood', f, u - 0.12, u + 0.12, floor, y, -0.036, 0.18, timber);
      if (level > 1) cloud(out, f, u, roof.y, tier, level);
    }
    for (const [lo, hi, extent, color] of [
      [floor, floor + 0.21, 0.16, railing],
      [y - 0.53, y - 0.36, 0.24, warmWood],
      [y - 0.17, y + 0.06, 0.3, timber],
    ])
      detail(out, 'wood', f, -0.1, f.length + 0.1, lo, hi, 0.001, extent, color);
    if (tier > 0) {
      const gallery = 0.27;
      for (const offset of [0.21, 0.62]) {
        detail(
          out,
          'wood',
          f,
          -0.2,
          f.length + 0.2,
          floor + offset,
          floor + offset + 0.098,
          gallery - 0.025,
          gallery + 0.085,
          fadedRed,
        );
      }
      const count = level === 1 ? 3 : level === 2 ? 6 : 12;
      for (let j = 0; j < count; j++) {
        const u = -0.12 + ((f.length + 0.24) * j) / (count - 1);
        detail(
          out,
          'wood',
          f,
          u - 0.047,
          u + 0.047,
          floor + 0.12,
          floor + 0.69,
          gallery - 0.045,
          gallery + 0.052,
          railing,
        );
      }
    }
  }
}

function cloud(out, f, u, y, tier, level) {
  const width = 0.22 - tier * 0.015;
  const parts =
    level === 3
      ? [
          [0, 0.24],
          [0.23, 0.4],
          [0.39, 0.63],
          [0.61, 0.88],
        ]
      : [
          [0, 0.39],
          [0.38, 0.83],
        ];
  for (const [i, [a, b]] of parts.entries()) {
    const reach = 0.21 + 0.15 * i;
    block(
      out,
      'wood',
      f,
      u - width * (1 + i * 0.21),
      u + width * (1 + i * 0.21),
      y - 0.74 + a,
      y - 0.74 + b,
      0.09,
      reach,
      i % 2 ? warmWood : timber,
    );
  }
  if (level === 3) {
    beam(out, 'wood', f.P(u, y - 0.68, 0.105), f.P(u, y + 0.24, 0.76), 0.195, 0.26, timber);
    block(out, 'wood', f, u - 0.18, u + 0.18, y + 0.145, y + 0.22, 0.75, 0.81, agedEnd);
  }
}

function spire(out, level) {
  const sides = [6, 8, 12, 20][level],
    apex = site.deck + site.structuralHeight;
  const stack = [
    [26.5, 0.77],
    [26.73, 0.76],
    [26.91, 0.54],
    [27.15, 0.52],
    [27.41, 0.37],
    [27.59, 0.25],
    [32.22, 0.12],
    [32.35, 0.25],
    [32.54, 0.26],
    [32.73, 0.115],
    [33.02, 0.075],
    [apex, 0],
  ];
  lathe(
    out,
    'metal',
    [0, 0],
    stack.map(([y, r]) => [y, r, r]),
    sides,
    bronze,
  );
  for (let i = 0; i < 9; i++) {
    const y = 27.67 + 0.476 * i;
    const radius = 0.54 - 0.0187 * i;
    if (level <= 1) {
      lathe(
        out,
        'metal',
        [0, 0],
        [
          [y, radius, radius],
          [y + 0.092, radius, radius],
        ],
        sides,
        copper,
        { capTop: false },
      );
      continue;
    }
    const axis = (r, a, h) => world([r * Math.cos(a), h, r * Math.sin(a)]);
    const circle = Array.from({ length: sides }, (_, j) =>
      axis(radius, (j * Math.PI * 2) / sides, y),
    );
    beamPath(out, 'metal', circle, 0.058, 0.073, copper, true);
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2;
      beam(out, 'metal', axis(0.145, a, y - 0.1), axis(radius, a, y), 0.035, 0.038, bronze);
      if (level === 3 && i === 8) {
        beamPath(
          out,
          'metal',
          [axis(0.17, a, y + 0.44), axis(0.42, a, y + 0.37), axis(0.57, a, y + 0.68)],
          0.037,
          0.054,
          copper,
        );
      }
    }
  }
}

function build(out, level) {
  footing(out, level);
  groundScreen(out, level);
  roofSkin(out, site.canopy, level, true);
  for (const [i, eave] of site.eaves.entries()) {
    const prior = site.eaves[i - 1];
    const floor = prior ? prior.y + prior.rise - 0.22 : 3.68;
    frame(out, eave, floor, level, i);
    const innerX = i === 4 ? 0.6 : site.eaves[i + 1].body - 0.12;
    const innerZ = i === 4 ? 0.61 : site.eaves[i + 1].bodyZ - 0.12;
    roofSkin(out, { ...eave, innerX, innerZ }, level, false);
  }
  spire(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
