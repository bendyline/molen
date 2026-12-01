import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  slag: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.96, metallic: 0.025 },
  sash: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.78, alphaMode: 'OPAQUE' },
};

// Both geometry pins include this common masonry recipe and each pavilion's surveyed map polygon.
const formByPlace = new Map([
  [
    'engelsberg_east_slag_pavilion',
    { plasteredFaces: true, gardenRail: false, stageSides: [14, 22, 34, 46] },
  ],
  [
    'engelsberg_west_slag_pavilion',
    { plasteredFaces: false, gardenRail: true, stageSides: [12, 23, 35, 48] },
  ],
]);
const palette = {
  mortar: rgb('c0b797'),
  plinth: rgb('c2bcaa'),
  dark: rgb('30332f'),
  glass: rgb('43494b'),
  sash: rgb('c1b892'),
  roof: rgb('454547'),
  finial: rgb('62615f'),
};
const blocks = ['496969', '617677', '536b6a', '3d4b49', '657c74', '647365', '57615a', '465d5d'].map(
  rgb,
);
const roofShades = ['424445', '48484c', '474749', '43454b', '45454a', '414345', '48494b'].map(rgb);
const TAU = Math.PI * 2;
const mod = (a) => ((a % TAU) + TAU) % TAU;
const radians = (d) => (d * Math.PI) / 180;
const separation = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];

function circularFrame(outline) {
  const edges = outline.map((a, i) => {
    const b = outline[(i + 1) % outline.length],
      dx = b[0] - a[0],
      dz = b[1] - a[1];
    return { a, axis: [dx, dz], lengthSquared: dx * dx + dz * dz };
  });
  const radius = (angle) => {
    const direction = [Math.cos(angle), Math.sin(angle)];
    for (const { a, axis, lengthSquared } of edges) {
      const divisor = cross(direction, axis);
      if (Math.abs(divisor) < 1e-10) continue;
      const distance = cross(a, axis) / divisor;
      const t =
        ((direction[0] * distance - a[0]) * axis[0] + (direction[1] * distance - a[1]) * axis[1]) /
        lengthSquared;
      if (distance > 0 && t >= -1e-7 && t <= 1.0000001) return distance;
    }
    throw new Error('Pavilion shell center must lie inside its map polygon');
  };
  return {
    radius,
    point: (a, y, offset = 0) => [
      (radius(a) + offset) * Math.cos(a),
      y,
      (radius(a) + offset) * Math.sin(a),
    ],
  };
}

const plastered = (form, angle) => form.plasteredFaces && mod(angle - radians(-115)) < radians(169);
function panel(out, role, F, u0, u1, y0, y1, d, color) {
  quad4(out, role, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}
function shellPatch(out, role, P, a, b, y0, y1, offset, color) {
  quad4(out, role, P(a, y0, offset), P(a, y1, offset), P(b, y1, offset), P(b, y0, offset), color);
}
function angleBreaks(sides, openings, outline) {
  const angles = Array.from({ length: sides + 1 }, (_, i) => (i * TAU) / sides);
  for (const opening of openings)
    angles.push(mod(opening.angle - opening.half), mod(opening.angle + opening.half));
  for (const [x, z] of outline) angles.push(mod(Math.atan2(z, x)));
  angles.sort((a, b) => a - b);
  return angles.filter((angle, i) => i === 0 || angle - angles[i - 1] > 1e-6);
}
function openingsFor(site, frame) {
  const { body, doorwayControls, windows, cellarShutters } = site;
  const opening = (degrees, width, low, high, type) => {
    const angle = radians(degrees);
    return { angle, half: Math.atan(width / (2 * frame.radius(angle))), width, low, high, type };
  };
  const floor = body.doorLevel;
  return [
    opening(doorwayControls[0].angle, 1.17, floor, floor + body.doorHeight, 'door'),
    opening(doorwayControls[1].angle, 0.91, 0.18, 1.94, 'cellar'),
    ...windows.map((a) =>
      opening(
        a,
        body.windowWidth,
        body.windowLevel,
        body.windowLevel + body.windowHeight,
        'window',
      ),
    ),
    ...cellarShutters.map((a) => opening(a, 0.83, 0.29, 0.71, 'shutter')),
  ];
}
function wall(out, site, form, frame, openings, tier) {
  const { body, outline } = site,
    { point: P } = frame;
  const sectors = angleBreaks(form.stageSides[tier], openings, outline);
  for (let i = 0; i + 1 < sectors.length; i++) {
    const a = sectors[i],
      b = sectors[i + 1],
      mid = (a + b) / 2;
    const active = openings.filter((o) => separation(o.angle, mid) < o.half);
    const cuts = [body.base, body.plinth, body.eave];
    for (const open of active) cuts.push(open.low, open.high);
    cuts.sort((u, v) => u - v);
    for (let j = 0; j + 1 < cuts.length; j++) {
      const low = cuts[j],
        high = cuts[j + 1],
        opening = active.find((o) => o.low <= low + 1e-6 && o.high >= high - 1e-6);
      if (high - low < 1e-5 || opening) continue;
      const upper = low >= body.plinth - 0.001,
        undressed = upper && !plastered(form, mid);
      const role = tier === 0 && undressed ? 'slag' : 'lime';
      const tint =
        role === 'slag' ? blocks[(i + 2) % blocks.length] : upper ? palette.mortar : palette.plinth;
      shellPatch(out, role, P, a, b, low, high, 0, tint);
    }
    for (const open of active) {
      const { low, high } = open;
      shellPatch(out, 'iron', P, a, b, low, high, -0.205, palette.dark);
      quad4(
        out,
        'lime',
        P(a, low, 0),
        P(a, low, -0.205),
        P(b, low, -0.205),
        P(b, low, 0),
        palette.mortar,
      );
      quad4(
        out,
        'lime',
        P(b, high, 0),
        P(b, high, -0.205),
        P(a, high, -0.205),
        P(a, high, 0),
        palette.mortar,
      );
    }
  }
  for (const { angle, half, low, high } of openings) {
    const a = angle - half,
      b = angle + half;
    quad4(
      out,
      'lime',
      P(a, low, 0),
      P(a, high, 0),
      P(a, high, -0.205),
      P(a, low, -0.205),
      palette.mortar,
    );
    quad4(
      out,
      'lime',
      P(b, high, 0),
      P(b, low, 0),
      P(b, low, -0.205),
      P(b, high, -0.205),
      palette.mortar,
    );
  }
}
function masonry(out, site, form, frame, openings, tier) {
  if (tier === 0) return;
  const { body } = site,
    P = frame.point;
  const unitHeight = [0, 0.298, 0.178, 0.172][tier],
    blocksPerRow = [0, 50, 61, 66][tier],
    unit = TAU / blocksPerRow;
  const rows = Math.ceil((body.eave - body.plinth) / unitHeight);
  for (let row = 0; row < rows; row++) {
    const y = body.plinth + row * unitHeight,
      high = Math.min(body.eave - 0.024, y + unitHeight - 0.038);
    if (high - y < 0.031) continue;
    for (let i = 0; i < blocksPerRow; i++) {
      const mid = unit * (i + (row % 2) * 0.5),
        tone = (17 * i + 11 * row) % blocks.length;
      if (plastered(form, mid)) continue;
      let left = mid - unit * (0.437 + ((i + row) % 4) * 0.008);
      let right = mid + unit * (0.424 + ((i + 2 * row) % 5) * 0.008);
      const low = y + 0.018 + ((i + row) % 4) * 0.004;
      for (const open of openings) {
        if (open.low >= high || open.high <= low) continue;
        const delta = open.angle - mid;
        const at = mid + Math.atan2(Math.sin(delta), Math.cos(delta));
        if (at < mid) left = Math.max(left, at + open.half + 0.007);
        else right = Math.min(right, at - open.half - 0.007);
      }
      if (right - left < unit * 0.25) continue;
      const face = 0.014 + ((i + row) % 4) * 0.009;
      const skew = (((i + row * 3) % 5) - 2) * 0.003;
      const cliff = P(left + 0.006, high - 0.003, face);
      const crest = P(right - 0.005, high + skew, face);
      quad4(
        out,
        'slag',
        P(left, low, face),
        cliff,
        crest,
        P(right, low + skew * 0.75, face),
        blocks[tone],
      );
      if (tier === 3) {
        quad4(
          out,
          'slag',
          cliff,
          P(left + 0.006, high - 0.003, 0),
          P(right - 0.005, high + skew, 0),
          crest,
          blocks[(tone + 2) % blocks.length],
        );
      }
    }
  }
  const sectors = angleBreaks(form.stageSides[tier], [], site.outline);
  for (let j = 0; j + 1 < sectors.length; j++) {
    const a = sectors[j] + 0.007,
      b = sectors[j + 1] - 0.007;
    if (b <= a) continue;
    shellPatch(
      out,
      'slag',
      P,
      a,
      b,
      body.eave - 0.126,
      body.eave - 0.012,
      0.043,
      blocks[(j * 3) % blocks.length],
    );
  }
}
function woodAndIron(out, frame, openings, tier) {
  for (const { angle, half, low, high, width, type } of openings) {
    const distance = frame.radius(angle) * Math.cos(half);
    const F = facade(
      [distance * Math.cos(angle), distance * Math.sin(angle)],
      [Math.sin(angle), -Math.cos(angle)],
    );
    const w = width / 2 - 0.045,
      z = low + 0.038,
      h = high - 0.038;
    if (type === 'window') {
      panel(out, 'sash', F, -w, w, z, h, -0.151, palette.sash);
      panel(out, 'glass', F, -w + 0.036, w - 0.036, z + 0.036, h - 0.036, -0.145, palette.glass);
      if (tier > 0) {
        for (const u of [-w, 0, w])
          fbox(
            out,
            'sash',
            F,
            u - 0.016,
            u + 0.016,
            z - 0.014,
            h + 0.013,
            -0.154,
            -0.118,
            palette.sash,
          );
        const rows = tier === 1 ? 3 : 6;
        for (let j = 0; j <= rows; j++) {
          const y = z + ((h - z) * j) / rows;
          panel(out, 'sash', F, -w, w, y - 0.009, y + 0.009, -0.113, palette.sash);
        }
      }
      continue;
    }
    if (type === 'shutter') {
      fbox(out, 'iron', F, -w, w, z, h, -0.179, -0.032, palette.dark);
      if (tier > 1) panel(out, 'iron', F, -0.014, 0.014, z, h, -0.025, palette.finial);
      continue;
    }
    const role = type === 'door' ? 'iron' : 'sash';
    fbox(out, role, F, -w, w, z - 0.038, h, -0.186, -0.063, palette.dark);
    if (tier > 0) {
      for (const u of [-w * 0.62, 0, w * 0.62])
        panel(out, role, F, u - 0.008, u + 0.008, z, h, -0.058, palette.finial);
      for (const y of [z + 0.29, z + 0.95, h - 0.28])
        panel(out, role, F, -w, w, y - 0.009, y + 0.009, -0.055, palette.finial);
      fbox(out, 'iron', F, 0.29, 0.36, z + 0.93, z + 0.984, -0.058, -0.012, palette.finial);
    }
  }
}
function bonnet(out, site, frame, sides, tier) {
  const { body, averageRadius } = site,
    eave = body.eave,
    cap = eave + body.roofRise;
  const profile = [
    [eave - 0.061, 1, 0.255],
    [eave + 0.218, 0.963, 0.238],
    [eave + 0.595, 0.823, 0.212],
    [eave + body.roofRise * 0.765, 0.6, 0.149],
    [cap - 0.055, 0.276, 0.042],
    [cap, 0, 0.137],
  ];
  const point = (row, a, lift = 0) => {
    const [y, f, offset] = row,
      r = frame.radius(a) * f + offset;
    return [r * Math.cos(a), y + lift, r * Math.sin(a)];
  };
  const bodySides = tier <= 1 ? sides : sides + 4;
  for (let i = 0; i < bodySides; i++) {
    const a = (TAU * i) / bodySides,
      b = (TAU * (i + 1)) / bodySides;
    quad4(
      out,
      'roof',
      point(profile[0], a),
      point(profile[0], b),
      frame.point(b, eave - 0.061, -0.015),
      frame.point(a, eave - 0.061, -0.015),
      palette.dark,
    );
    for (let j = 0; j + 1 < profile.length; j++) {
      const lo = profile[j],
        hi = profile[j + 1];
      quad4(
        out,
        'roof',
        point(lo, a),
        point(hi, a),
        point(hi, b),
        point(lo, b),
        roofShades[(Math.floor(i / 2) + j * 3) % roofShades.length],
      );
    }
  }
  if (tier > 0) {
    const interval = Math.round(bodySides / (averageRadius * 3.1));
    for (let i = 0; i < bodySides; i += interval) {
      const angle = (TAU * i) / bodySides;
      for (let j = 0; j + 1 < profile.length; j++) {
        const a = point(profile[j], angle, 0.008),
          b = point(profile[j + 1], angle, 0.008);
        beam(out, 'roof', a, b, 0.027, 0.028, palette.dark);
      }
    }
  }
  lathe(
    out,
    'iron',
    [0, 0],
    [
      [cap - 0.018, 0.23, 0.23],
      [cap + 0.11, 0.112, 0.112],
      [cap + 0.21, 0.098, 0.098],
      [cap + 0.28, 0.185, 0.185],
      [cap + 0.38, 0.206, 0.206],
      [cap + 0.5, 0.139, 0.139],
      [cap + 0.56, 0.005, 0.005],
    ],
    tier === 0 ? 8 : 14,
    palette.finial,
  );
}
function entrance(out, site, form, frame, tier) {
  const {
    body,
    doorwayControls: [entry],
  } = site;
  const rad = radians(entry.angle),
    R = frame.radius(rad);
  const F = facade([R * Math.cos(rad), R * Math.sin(rad)], [Math.sin(rad), -Math.cos(rad)]);
  const stepCount = Math.ceil((body.doorLevel - entry.ground) / 0.164);
  const arcPieces = [4, 8, 12, 16][tier];
  const radialTread = (index) => 0.58 + (stepCount - index) * 0.185;
  for (let i = 0; i < stepCount; i++) {
    const t = (i + 1) / stepCount;
    const height = entry.ground + (body.doorLevel - entry.ground) * t - 0.005;
    const tread = radialTread(i);
    const arc = Array.from(
      { length: arcPieces + 1 },
      (_, j) => -Math.PI / 2 + (Math.PI * j) / arcPieces,
    );
    const point = (angle, y) => F.P(tread * Math.sin(angle), y, tread * Math.cos(angle) - 0.13);
    const underside =
      i === 0 ? entry.ground - 0.12 : height - (body.doorLevel - entry.ground) / stepCount - 0.01;
    for (let j = 0; j < arc.length - 1; j++) {
      const a = arc[j],
        b = arc[j + 1];
      quad4(
        out,
        'slag',
        point(a, underside),
        point(b, underside),
        point(b, height),
        point(a, height),
        blocks[(i + j) % blocks.length],
      );
    }
    fan(
      out,
      'iron',
      arc.map((angle) => point(angle, height)),
      palette.roof,
    );
  }
  if (!form.gardenRail || tier === 0) return;
  const start = radialTread(0) - 0.32;
  for (const u of [-0.61, 0.61]) {
    beam(
      out,
      'iron',
      F.P(u, entry.ground + 0.86, start),
      F.P(u, body.doorLevel + 0.86, 0.08),
      0.038,
      0.04,
      palette.dark,
    );
    for (const t of [0, 0.45, 0.92]) {
      const z = start * (1 - t) + 0.08 * t,
        y = entry.ground + (body.doorLevel - entry.ground) * t;
      beam(out, 'iron', F.P(u, y, z), F.P(u, y + 0.86, z), 0.031, 0.036, palette.dark);
    }
  }
}

export function buildPavilion(out, site, tier) {
  const form = formByPlace.get(site.id),
    frame = circularFrame(site.outline),
    openings = openingsFor(site, frame);
  wall(out, site, form, frame, openings, tier);
  masonry(out, site, form, frame, openings, tier);
  woodAndIron(out, frame, openings, tier);
  bonnet(out, site, frame, form.stageSides[tier], tier);
  entrance(out, site, form, frame, tier);
}
