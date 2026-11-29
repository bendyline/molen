import { loft } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  paving: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.93 },
  cap: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.91 },
  cover: { slot: 'roof', graph: 'concrete_plain', roughness: 0.91 },
  metal: { slot: 'door', graph: 'metal_painted', roughness: 0.65, metallic: 0.25 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
};

const light = rgb('e3d5ba');
const paver = rgb('c0a78b');
const stoneCut = rgb('a68b70');
const interior = rgb('635445');
const grille = rgb('726856');
const wood = rgb('81715d');
const signFace = rgb('bfa88a');
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (tint, value) => tint.map((n) => n * value);

function riseAt(portal, u) {
  const run = portal.steps > 0 ? portal.portalU * 0.83 : portal.portalU - 0.25;
  const t = Math.min(1, Math.max(0, (u - 0.25) / run));
  if (!portal.platform) return lerp(portal.ground, portal.sill, t);
  const [at, rise] = portal.platform;
  const peak = portal.ground + rise;
  return t <= at ? lerp(portal.ground, peak, t / at) : lerp(peak, portal.sill, (t - at) / (1 - at));
}

function landing(out, f, portal, level) {
  const width = portal.halfWidth - portal.wall * 0.49;
  const shallow = portal.portalU * 0.83 + 0.25;
  const count = portal.steps > 0 && level > 0 ? portal.steps : 1;
  const run = portal.steps ? shallow : portal.portalU;
  const ground = portal.ground;
  fbox(out, 'paving', f, -0.33, 0.25, ground - 0.29, ground + 0.012, -width, width, paver);
  const point = (u, y, v) => f.P(u, y, v);
  for (let i = 0; i < count; i++) {
    const a = lerp(0.25, run, i / count);
    const b = lerp(0.25, run, (i + 1) / count);
    const bottom = riseAt(portal, a);
    const top = riseAt(portal, b);
    const tint = mix(paver, 0.95 + 0.035 * Math.sin(i * 2.64 + run));
    const sloped = count === 1;
    quad4(
      out,
      'paving',
      point(a, sloped ? bottom : top, width),
      point(b, top, width),
      point(b, top, -width),
      point(a, sloped ? bottom : top, -width),
      tint,
    );
    if (!sloped)
      quad4(
        out,
        'paving',
        point(a, bottom, -width),
        point(a, bottom, width),
        point(a, top, width),
        point(a, top, -width),
        stoneCut,
      );
  }
  const floorEnd = portal.length + 0.38;
  fbox(
    out,
    'paving',
    f,
    run - 0.014,
    floorEnd,
    portal.sill - 0.25,
    portal.sill,
    -width,
    width,
    paver,
  );
}

function retainingWall(out, f, portal, sign, tint, level) {
  const { length, halfWidth, wall, wings, gradeEdges, ground } = portal;
  const segmentCount = [1, 3, 5, 8][level];
  const front = portal.canopy ? 0.04 : 0.1;
  const end = length - 0.03;
  const inside = sign * (halfWidth - wall);
  const outside = sign * halfWidth;
  const edges = gradeEdges[sign < 0 ? 0 : 1];
  const sample = (t) => {
    const i = Math.min(2, Math.floor(t * 3));
    return lerp(edges[i], edges[i + 1], t * 3 - i);
  };
  const crown = (t) => {
    const extra = portal.offsetWing && sign > 0 ? portal.offsetWing * t : 0;
    const height = ground + lerp(wings[0], wings[1], t) + extra;
    return Math.max(height, sample(t) + 0.19);
  };
  const lower = (t) => Math.min(sample(t), riseAt(portal, t * end)) - 0.64;
  const point = (t, y, v) => f.P(lerp(front, end, t), y, v);
  const slot = portal.label === 'KV2' ? 'stone' : 'rubble';
  const face = (a, b, v, normal) => {
    const points = [
      point(a, lower(a), v),
      point(b, lower(b), v),
      point(b, crown(b) - 0.13, v),
      point(a, crown(a) - 0.13, v),
    ];
    quad4(out, slot, ...(normal > 0 ? points : points.reverse()), tint);
  };
  for (let i = 0; i < segmentCount; i++) {
    const a = i / segmentCount,
      b = (i + 1) / segmentCount;
    face(a, b, outside, sign);
    face(a, b, inside, -sign);
    const positive = Math.max(inside, outside),
      negative = Math.min(inside, outside);
    const cap = (v, h) => [point(a, crown(a) + h, v), point(b, crown(b) + h, v)];
    const [c, d] = cap(positive + 0.025, 0),
      [e, g] = cap(negative - 0.025, 0);
    quad4(out, 'cap', c, d, g, e, light);
    if (level > 0) {
      const [c0, d0] = cap(positive + 0.025, -0.16),
        [e0, g0] = cap(negative - 0.025, -0.16);
      quad4(out, 'cap', c0, d0, d, c, light);
      quad4(out, 'cap', g0, e0, e, g, light);
    }
  }
  for (const [t, positive] of [
    [0, false],
    [1, true],
  ]) {
    const a = Math.min(inside, outside),
      b = Math.max(inside, outside);
    const endFace = [
      point(t, lower(t), a),
      point(t, lower(t), b),
      point(t, crown(t), b),
      point(t, crown(t), a),
    ];
    quad4(out, slot, ...(positive ? endFace.reverse() : endFace), tint);
  }
}

function bars(out, f, portal, level) {
  if (!portal.barred || level === 0) return;
  const gate = portal.portalU - 0.16;
  const [width, height] = portal.door;
  const count = level === 1 ? 6 : portal.label === 'KV6' ? 14 : 12;
  for (let i = 0; i <= count; i++) {
    const u = -width * 0.94 + (i * width * 1.88) / count;
    const lower =
      portal.label === 'KV2' && Math.abs(u) < 0.47 ? portal.sill + 1.24 : portal.sill + 0.085;
    fbox(
      out,
      'metal',
      f,
      gate - 0.042,
      gate + 0.028,
      lower,
      portal.sill + height - 0.07,
      u - 0.016,
      u + 0.016,
      grille,
    );
  }
  for (const h of [0.17, height - 0.13]) {
    const gap = portal.label === 'KV2' && h < 0.25 ? 0.48 : 0;
    const ends = gap
      ? [
          [-width, -gap],
          [gap, width],
        ]
      : [[-width, width]];
    for (const [a, b] of ends)
      fbox(
        out,
        'metal',
        f,
        gate - 0.053,
        gate + 0.037,
        portal.sill + h,
        portal.sill + h + 0.044,
        a,
        b,
        grille,
      );
  }
  if (portal.upperGrille && level > 1) {
    for (const offset of [-0.66, 0, 0.66])
      fbox(
        out,
        'metal',
        f,
        gate + 0.18,
        gate + 0.224,
        portal.sill + height,
        portal.sill + height + 1.67,
        offset - 0.021,
        offset + 0.021,
        grille,
      );
    for (const h of [0.06, 0.84, 1.65])
      fbox(
        out,
        'metal',
        f,
        gate + 0.164,
        gate + 0.228,
        portal.sill + height + h,
        portal.sill + height + h + 0.037,
        -width,
        width,
        grille,
      );
  }
}

function doorway(out, f, portal, tint, level) {
  const { sill, ground, portalU, length, halfWidth } = portal;
  const [width, height] = portal.door;
  const top = Math.max(sill + height + 0.45, ground + portal.wings[1] - 0.19);
  const end = length + 0.21;
  const openHeight = height + (portal.upperGrille ? 1.68 : (portal.ventPanel ?? 0));
  const trimHeight = height + (portal.ventPanel ?? 0);
  const lintelTop = Math.max(top, sill + openHeight + 0.19);
  for (const [a, b] of [
    [-halfWidth + 0.03, -width],
    [width, halfWidth - 0.03],
  ]) {
    fbox(out, 'stone', f, portalU, end, sill - 0.4, lintelTop, a, b, tint);
    if (level > 0) {
      const [lo, hi] = b < 0 ? [b - 0.16, b + 0.012] : [a - 0.012, a + 0.16];
      fbox(
        out,
        'cap',
        f,
        portalU - 0.095,
        portalU + 0.23,
        sill - 0.065,
        sill + height,
        lo,
        hi,
        light,
      );
    }
  }
  fbox(out, 'stone', f, portalU, end, sill + openHeight, lintelTop, -width, width, tint, {
    bottom: true,
  });
  if (level > 0)
    fbox(
      out,
      'cap',
      f,
      portalU - 0.114,
      portalU + 0.17,
      sill + trimHeight,
      sill + trimHeight + 0.19,
      -width - 0.16,
      width + 0.16,
      light,
    );
  // The short entry recess is lit from the front. Its back stands beyond the visible opening.
  fbox(
    out,
    'stone',
    f,
    end + 0.05,
    end + 0.13,
    sill - 0.18,
    sill + openHeight + 0.05,
    -width - 0.04,
    width + 0.04,
    interior,
  );
  if (portal.wingCap) {
    fbox(
      out,
      'rubble',
      f,
      end - 0.26,
      end + 0.39,
      lintelTop - 0.06,
      lintelTop + 0.66,
      -halfWidth - 1.02,
      halfWidth + 0.96,
      tint,
    );
    fbox(
      out,
      'cap',
      f,
      end - 0.31,
      end + 0.45,
      lintelTop + 0.62,
      lintelTop + 0.74,
      -halfWidth - 1.08,
      halfWidth + 1.02,
      light,
    );
  }
  bars(out, f, portal, level);
  if (portal.ventPanel) ventilatedTransom(out, f, portal, level);
}

function ventilatedTransom(out, f, portal, level) {
  const [half, height] = portal.door;
  const face = portal.portalU - 0.04;
  const y = portal.sill + height + 0.17;
  const top = portal.ventPanel;
  if (level < 2) {
    fbox(out, 'metal', f, face - 0.023, face + 0.018, y - 0.17, y + top - 0.17, -half, half, light);
    return;
  }
  const columns = 8;
  const width = (2 * half) / columns;
  const point = (a, b) => f.P(face, y + b, a);
  for (let i = 0; i < columns; i++) {
    const center = -half + width * (i + 0.5);
    const ring = Array.from({ length: 8 }, (_, j) => {
      const angle = (j * Math.PI) / 4;
      const x = Math.cos(angle),
        h = Math.sin(angle);
      const stretch = 1 / Math.max(Math.abs(x), Math.abs(h));
      return [
        point(center + x * width * 0.5 * stretch, h * top * 0.5 * stretch),
        point(center + x * 0.039, h * 0.039),
      ];
    });
    for (let j = 0; j < ring.length; j++) {
      const [a, b] = ring[j],
        [c, d] = ring[(j + 1) % ring.length];
      quad4(out, 'metal', a, c, d, b, light);
    }
  }
}

/** A masonry rim with separate intrados and extrados leaves the protective arch open. */
function vaultedEntry(out, f, portal, tint, level) {
  const { length, ground, sill, door, halfWidth } = portal;
  const { from, spring, rise, thick, pitch = 0, plastered = false, cheek = 0 } = portal.vault;
  const slot = plastered ? 'plaster' : 'cap';
  const firstY = riseAt(portal, from) + spring;
  const end = length + 0.19;
  const slices = [8, 12, 20, 28][level];
  const stations = level < 2 ? 1 : 5;
  const edge = (u, i, border) => {
    const angle = (Math.PI * i) / slices;
    const stone = border ? thick * (1 + 0.038 * Math.sin(i * 0.73)) : 0;
    const offset = ((u - from) / (end - from)) * pitch;
    return f.P(
      u,
      firstY + offset + Math.sin(angle) * (rise + stone),
      Math.cos(angle) * (door[0] + stone),
    );
  };
  for (let i = 0; i < slices; i++) {
    for (let j = 0; j < stations; j++) {
      const u = lerp(from, end, j / stations),
        v = lerp(from, end, (j + 1) / stations);
      quad4(
        out,
        slot,
        edge(u, i, true),
        edge(v, i, true),
        edge(v, i + 1, true),
        edge(u, i + 1, true),
        tint,
      );
      quad4(
        out,
        slot,
        edge(u, i + 1, false),
        edge(v, i + 1, false),
        edge(v, i, false),
        edge(u, i, false),
        mix(tint, 0.89),
      );
    }
    quad4(
      out,
      slot,
      edge(from, i, false),
      edge(from, i, true),
      edge(from, i + 1, true),
      edge(from, i + 1, false),
      tint,
    );
    quad4(
      out,
      slot,
      edge(end, i + 1, false),
      edge(end, i + 1, true),
      edge(end, i, true),
      edge(end, i, false),
      tint,
    );
  }
  for (const sign of [-1, 1]) {
    const edge = Math.min(halfWidth + 0.08, door[0] + thick * 1.19);
    const outer = [sign * door[0], sign * edge].sort((a, b) => a - b);
    fbox(
      out,
      slot,
      f,
      from,
      end,
      Math.min(sill, ground) - 0.53,
      firstY + (pitch > 0 ? pitch : 0),
      ...outer,
      tint,
    );
    if (cheek) {
      const [a, b] = [sign * cheek, sign * edge].sort((a, b) => a - b);
      fbox(out, slot, f, from - 0.057, from + 0.43, ground - 0.41, firstY - 0.086, a, b, tint);
      fbox(
        out,
        'rubble',
        f,
        from + 0.01,
        from + 0.54,
        ground - 0.63,
        ground + 0.92,
        Math.min(sign * edge, sign * (edge + 1.8)),
        Math.max(sign * edge, sign * (edge + 1.8)),
        tint,
      );
    }
  }
  fbox(
    out,
    'stone',
    f,
    end + 0.045,
    end + 0.13,
    sill - 0.29,
    firstY + pitch,
    -door[0] - 0.03,
    door[0] + 0.03,
    interior,
  );
  const terminus = end + 0.045;
  const middle = f.P(terminus, firstY + pitch, 0);
  const closing = (i) => {
    const [x, y, z] = edge(end, i, false),
      shift = terminus - end;
    return [x + f.along[0] * shift, y, z + f.along[1] * shift];
  };
  for (let i = 0; i < slices; i++) tri(out, 'stone', middle, closing(i), closing(i + 1), interior);
  if (portal.vault.vent && level > 0) conservationDuct(out, f, portal, level);
}

function conservationDuct(out, f, portal, level) {
  const start = portal.vault.from - 0.09;
  const path = [
    [start, 0.73, 0.98],
    [start - 0.24, 0.57, 1.08],
    [start - 0.4, 0.27, 1.36],
    [start - 0.55, 0.21, 1.75],
    [start - 0.35, 0.35, 2.17],
    [start - 0.08, 0.62, 2.53],
  ];
  const slices = [0, 6, 8, 12][level];
  const stations = level === 3 ? 5 : 2;
  const rings = path.flatMap(([u, y, v], i) => {
    const chord = path[i + 1];
    if (!chord) return [];
    const dy = chord[1] - y,
      dv = chord[2] - v;
    const length = Math.hypot(dy, dv);
    const count = i === path.length - 2 ? stations + 1 : stations;
    return Array.from({ length: count }, (_, j) => {
      const t = j / stations;
      const radius = 0.087 + (level === 3 && j % 2 === 1 ? 0.016 : 0);
      return Array.from({ length: slices }, (_, k) => {
        const angle = (k * Math.PI * 2) / slices;
        const n = (radius * Math.sin(angle)) / length;
        return f.P(
          lerp(u, chord[0], t) + radius * Math.cos(angle),
          portal.ground + y + dy * t + n * dv,
          v + dv * t - n * dy,
        );
      });
    });
  });
  loft(out, 'metal', rings, rgb('4a433a'));
}

function sideShelter(out, f, portal, level) {
  if (!portal.sideShelter) return;
  const { depth, position, width, height } = portal.sideShelter;
  const [from, near] = position;
  const far = near + width,
    end = from + depth;
  const platform = portal.ground + (portal.platform?.[1] ?? 0);
  const y = platform + height;
  fbox(out, 'paving', f, from, end, platform - 0.31, platform, near, far, paver);
  fbox(out, 'wood', f, from - 0.13, end + 0.14, y, y + 0.17, near - 0.15, far + 0.17, wood, {
    bottom: true,
  });
  for (const u of [from + 0.19, end - 0.22]) {
    for (const v of [near + 0.13, far - 0.13])
      fbox(out, 'wood', f, u - 0.064, u + 0.064, platform - 0.06, y, v - 0.073, v + 0.073, wood);
  }
  if (level > 1) {
    for (let i = 1; i < 9; i++) {
      const u = lerp(from, end, i / 9);
      fbox(
        out,
        'wood',
        f,
        u - 0.038,
        u + 0.038,
        y - 0.078,
        y + 0.02,
        near - 0.079,
        far + 0.08,
        wood,
      );
    }
  }
}

function finishGroundEdges(out, f, portal) {
  if (portal.rearRock) {
    const width = portal.halfWidth - portal.wall * 0.52;
    const u = portal.length + 0.289;
    const left = portal.gradeEdges[0][3] + 0.09;
    const right = portal.gradeEdges[1][3] + 0.09;
    const y = portal.sill - 0.25;
    quad4(
      out,
      'paving',
      f.P(u, y, -width),
      f.P(u, y, width),
      f.P(u, right, width),
      f.P(u, left, -width),
      paver,
    );
    quad4(
      out,
      'paving',
      f.P(u, left, -width),
      f.P(u, right, width),
      f.P(u + 0.11, right - 0.095, width),
      f.P(u + 0.11, left - 0.095, -width),
      paver,
    );
  }
  if (portal.approachBanks) {
    const width = portal.halfWidth - portal.wall * 0.51;
    const end = portal.length + 0.29;
    for (const sign of [-1, 1]) {
      const edges = portal.gradeEdges[sign < 0 ? 0 : 1];
      const inner = (u) => f.P(u, riseAt(portal, u) - 0.007, sign * width);
      const bank = (u, y) => f.P(u, y + 0.035, sign * (width + 0.17));
      for (let j = 0; j < 3; j++) {
        const a = j === 0 ? -0.31 : (end * j) / 3,
          b = (end * (j + 1)) / 3;
        const face = [inner(a), inner(b), bank(b, edges[j + 1]), bank(a, edges[j])];
        const [p, q, r, s] = sign < 0 ? face : face.reverse();
        tri(out, 'paving', p, q, r, paver);
        tri(out, 'paving', p, r, s, paver);
      }
    }
  }
}

function shelter(out, f, portal, level) {
  if (!portal.canopy && !portal.awning) return;
  const { ground, halfWidth } = portal;
  const u0 = portal.canopy ? 0.5 : 0.64;
  const u1 = portal.canopy ? portal.portalU + 0.46 : 3.4;
  const width = portal.canopy ? halfWidth + 0.77 : halfWidth + 0.33;
  const y = ground + (portal.canopy ? 2.38 : 2.36);
  const slot = portal.canopy ? 'cover' : 'wood';
  fbox(out, slot, f, u0, u1, y, y + 0.18, -width, width, light, { bottom: true });
  for (const sign of [-1, 1]) {
    const v = sign * (width - 0.25);
    fbox(
      out,
      slot,
      f,
      u0 + 0.18,
      u0 + 0.39,
      ground - 0.14,
      y,
      v - 0.096,
      v + 0.096,
      portal.canopy ? light : wood,
    );
    if (portal.canopy) {
      const edge = sign * (halfWidth - 0.53);
      const a = Math.min(edge, v),
        b = Math.max(edge, v);
      fbox(out, 'stone', f, -0.29, 1.23, ground - 0.4, ground + 1.38, a, b, light);
      fbox(out, 'cover', f, -0.35, 1.28, ground + 1.37, ground + 1.47, a - 0.061, b + 0.061, light);
    } else {
      fbox(out, 'wood', f, u1 - 0.42, u1 - 0.23, ground - 0.13, y, v - 0.09, v + 0.09, wood);
    }
  }
  if (level > 1) {
    for (let i = 1; i < 6; i++) {
      const u = lerp(u0 + 0.08, u1 - 0.05, i / 6);
      fbox(
        out,
        slot,
        f,
        u - 0.035,
        u + 0.035,
        y - 0.095,
        y + 0.023,
        -width + 0.08,
        width - 0.08,
        portal.canopy ? light : wood,
      );
    }
  }
}

function wayfinding(out, f, portal, level) {
  if (level < 2 || !portal.signs) return;
  for (let i = 0; i < portal.signs; i++) {
    const v = -portal.halfWidth + 0.25 + i * 0.92;
    const y = portal.ground + 0.61;
    const u = portal.canopy ? 0.12 : -0.2;
    fbox(out, 'metal', f, u, u + 0.09, y - 0.64, y + 1.0, v - 0.27, v - 0.22, grille);
    fbox(out, 'metal', f, u, u + 0.09, y - 0.64, y + 1.0, v + 0.22, v + 0.27, grille);
    fbox(out, 'wood', f, u - 0.041, u + 0.052, y + 0.44, y + 1.08, v - 0.34, v + 0.34, signFace);
  }
}

export function buildEntrances(out, entries, level) {
  for (const entry of entries) {
    const f = facade(entry.origin, entry.axis);
    const tint = rgb(entry.color);
    landing(out, f, entry, level);
    if (!entry.noRetaining) {
      for (const sign of [-1, 1]) retainingWall(out, f, entry, sign, tint, level);
    }
    if (entry.vault) vaultedEntry(out, f, entry, tint, level);
    else doorway(out, f, entry, tint, level);
    finishGroundEdges(out, f, entry);
    shelter(out, f, entry, level);
    sideShelter(out, f, entry, level);
    wayfinding(out, f, entry, level);
  }
}
