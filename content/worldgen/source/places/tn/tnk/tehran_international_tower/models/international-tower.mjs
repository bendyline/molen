/** The Y-shaped apartment tower, projecting balconies, stepped roof and round podium. */
import {
  abox,
  fan,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.86, metallic: 0 },
  slab: { slot: 'roof', graph: 'concrete_plain', roughness: 0.81, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.16 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.18 },
  dark: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.87, metallic: 0 },
};

const concrete = rgb('c9bba3');
const cap = rgb('d2c4ad');
const podium = rgb('b8ad96');
const balcony = rgb('a89d87');
const soffit = rgb('81786b');
const steel = rgb('838b88');
const glazing = ['687777', '798783', '5b7072', '778881', '68777c'].map(rgb);

const detail = {
  skyline: {
    stripeEvery: 3,
    facadeBays: 2,
    podiumSides: 16,
    balconyRails: false,
    balconyDepth: false,
  },
  district: {
    stripeEvery: 2,
    facadeBays: 3,
    podiumSides: 24,
    balconyRails: false,
    balconyDepth: false,
  },
  street: { step: 1, facadeBays: 4, podiumSides: 36, balconyRails: true, balconyDepth: false },
  closeup: { step: 1, facadeBays: 4, podiumSides: 48, balconyRails: true, balconyDepth: true },
};

function plane(out, slot, F, u0, u1, y0, y1, depth, tint) {
  quad4(
    out,
    slot,
    F.P(u0, y0, depth),
    F.P(u1, y0, depth),
    F.P(u1, y1, depth),
    F.P(u0, y1, depth),
    tint,
  );
}

function cylinder(out, slot, radius, y0, y1, segments, tint, center = [0, 0]) {
  const points = Array.from({ length: segments }, (_, i) => {
    const angle = (i * 2 * Math.PI) / segments;
    return [center[0] + radius * Math.sin(angle), center[1] + radius * Math.cos(angle)];
  });
  fan(
    out,
    slot,
    points.map(([x, z]) => [x, y1, z]),
    tint,
  );
  fan(
    out,
    slot,
    points.toReversed().map(([x, z]) => [x, y0, z]),
    tint,
  );
  for (let i = 0; i < points.length; i++) {
    const face = wallFace(points[i], points[(i + 1) % points.length]);
    plane(out, slot, face, 0, face.length, y0, y1, 0, tint);
  }
}

function wingFrame(angle, width, near, far) {
  const axis = [Math.sin(angle), Math.cos(angle)];
  const cross = [axis[1], -axis[0]];
  const at = (u, radius) => [u * cross[0] + radius * axis[0], u * cross[1] + radius * axis[1]];
  const corners = [
    at(-width / 2, far),
    at(width / 2, far),
    at(width / 2, near),
    at(-width / 2, near),
  ];
  return corners.map((point, index) => wallFace(point, corners[(index + 1) % corners.length]));
}

function wingBlock(out, angle, width, near, far, y0, y1, tint) {
  const F = wingFrame(angle, width, near, far)[0];
  fbox(out, 'wall', F, 0, width, y0, y1, near - far, 0, tint, { bottom: true });
}

function balconyBays(out, F, i, ground, lastFloor, options, faceIndex) {
  const outer = faceIndex === 0;
  const bays = outer ? Math.max(2, options.facadeBays - 1) : options.facadeBays;
  const endPier = outer ? 2.2 : 1.35;
  const bay = (F.length - 2 * endPier) / bays;
  const pier = outer ? 0.67 : 1.12;
  plane(out, 'wall', F, 0, endPier, ground, lastFloor, 0.02, concrete);
  plane(out, 'wall', F, F.length - endPier, F.length, ground, lastFloor, 0.02, concrete);
  if (options.stripeEvery) {
    for (let col = 0; col < bays; col++) {
      const left = endPier + col * bay;
      const right = left + bay - pier;
      plane(
        out,
        'glass',
        F,
        left,
        right,
        ground,
        lastFloor,
        -0.754,
        glazing[(i + col) % glazing.length],
      );
      plane(out, 'wall', F, right, left + bay, ground, lastFloor, 0.075, concrete);
    }
    for (let y = ground; y < lastFloor; y += 3 * options.stripeEvery) {
      plane(out, 'slab', F, endPier, F.length - endPier, y, y + 0.85, 0.3, balcony);
    }
    return;
  }
  for (let col = 0; col < bays; col++) {
    const left = endPier + col * bay;
    const right = left + bay - pier;
    plane(out, 'wall', F, right, left + bay, ground, lastFloor, 0.075, concrete);
    for (let floor = 0; floor < 49; floor++) {
      const y0 = ground + floor * 3;
      const y1 = Math.min(lastFloor, y0 + 3);
      if (y1 <= y0) break;
      const apron = 0.47;
      const tint = glazing[(i * 2 + col + floor + faceIndex) % glazing.length];
      plane(out, 'dark', F, left, right, y0, y1, -0.78, soffit);
      plane(out, 'glass', F, left + 0.13, right - 0.12, y0 + apron, y1 - 0.22, -0.754, tint);
      if (options.balconyDepth) {
        fbox(out, 'slab', F, left, right, y0, y0 + apron, -0.76, 0.38, balcony, { bottom: true });
        plane(out, 'trim', F, left + 0.12, right - 0.12, y0 + 0.64, y0 + 1.12, 0.3, steel);
        const mid = (left + right) / 2;
        plane(out, 'trim', F, mid - 0.055, mid + 0.055, y0 + 0.64, y1 - 0.22, -0.69, steel);
      } else {
        plane(out, 'slab', F, left, right, y0, y0 + apron, 0.3, balcony);
        if (options.balconyRails)
          plane(out, 'trim', F, left, right, y0 + 0.64, y0 + 1.06, 0.28, steel);
      }
    }
  }
  plane(out, 'wall', F, 0, F.length, lastFloor - 0.2, lastFloor + 0.45, 0.28, cap);
}

function build(out, options) {
  const ground = 6;
  cylinder(out, 'slab', 47.5, 0, 1.25, options.podiumSides, podium);
  cylinder(out, 'dark', 44.8, 1.25, 4.18, options.podiumSides, soffit);
  cylinder(out, 'slab', 46.2, 4.18, 5.22, options.podiumSides, cap);
  cylinder(out, 'wall', 29.0, 5.22, ground, options.podiumSides, concrete);

  for (let i = 0; i < 3; i++) {
    const angle = (i * 2 * Math.PI) / 3;
    const length = [41.5, 47.1, 45.9][i];
    const width = [22.6, 22.4, 22.3][i];
    const roof = [ground + 46 * 3, ground + 47 * 3, ground + 46 * 3][i];
    const near = 5.8;
    const faces = wingFrame(angle, width, near, length);
    wingBlock(out, angle, width - 1.68, near - 0.34, length - 0.86, ground, roof, concrete);
    for (const [faceIndex, face] of faces.entries()) {
      if (faceIndex === 2) continue;
      balconyBays(out, face, i, ground, roof, options, faceIndex);
    }
    wingBlock(out, angle, width + 0.4, near - 1, length + 0.26, roof, roof + 0.76, cap);
    wingBlock(out, angle, width - 3.1, near, length * 0.66, roof + 0.76, 155.8, concrete);
    wingBlock(out, angle, width - 7.5, near, length * 0.43, 155.8, 158.5, cap);

    const entry = wingFrame(angle, 12.1, 38.0, 46.45)[0];
    fbox(out, 'glass', entry, 0, entry.length, 0.04, 3.1, -2.0, 0.39, glazing[i], { bottom: true });
    fbox(out, 'slab', entry, -1.1, entry.length + 1.1, 3.15, 3.37, -2.7, 2.5, cap, {
      bottom: true,
    });
  }
  cylinder(out, 'wall', 12.4, ground, 157.2, 12, concrete);
  cylinder(out, 'slab', 12.9, 157.2, 158.1, 12, cap);
  cylinder(out, 'wall', 8.6, 158.1, 161.4, 12, concrete);
  abox(out, 'slab', [-3.8, 161.4, -4.1], [3.8, 162, 4.1], cap);
}

export const buildSkyline = (out) => build(out, detail.skyline);
export const buildDistrict = (out) => build(out, detail.district);
export const buildStreet = (out) => build(out, detail.street);
export const buildCloseup = (out) => build(out, detail.closeup);
