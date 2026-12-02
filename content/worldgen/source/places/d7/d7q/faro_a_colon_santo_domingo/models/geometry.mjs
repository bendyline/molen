import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.91, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.92, metallic: 0 },
  plinth: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.94, metallic: 0 },
  shadow: {
    localRef: 'palette:#ffffff',
    name: 'recessed exterior slots',
    slot: 'window',
    roughness: 0.86,
    metallic: 0,
  },
};
const stone = [0.5, 0.49, 0.442],
  pale = [0.58, 0.56, 0.5],
  base = [0.56, 0.52, 0.45],
  recess = [0.2, 0.2, 0.184];
const levels = [0, 3.9, 8.35, 12.72, 17.0, 21.1, 25.24, 28.42, 31];

function front(out, x0, x1, y0, y1, z, color) {
  quad(
    out,
    'shadow',
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    [0, 0, 1],
    color,
  );
}

function course(out, i, detail) {
  const y0 = levels[i],
    y1 = i === levels.length - 2 ? 30.95 : levels[i + 1],
    x = 19.2 - i * 1.44;
  const east = -105 + i * 0.14,
    west = 105 - i * 0.35;
  const slot = i === levels.length - 2 ? 'roof' : 'concrete';
  const c = (i % 2 === 0 ? stone : pale).map((v) => v * (1 + i * 0.012));
  if (y0 < 21) {
    box(out, slot, [-x, y0, east], [x, y1, 97.3], c);
    box(out, slot, [-x, y0, 97.3], [-3.8, y1, west], c);
    box(out, slot, [3.8, y0, 97.3], [x, y1, west], c);
  } else box(out, slot, [-x, y0, east], [x, y1, west], c);
  const armX = 30 - i * 0.97,
    armDepth = 14.2 - i * 0.54;
  for (const sign of [-1, 1]) {
    const lo = sign < 0 ? -armX : x,
      hi = sign < 0 ? -x : armX;
    box(out, slot, [lo, y0, 45 - armDepth], [hi, y1, 45 + armDepth], c);
    if (detail && i < levels.length - 2)
      for (let z = -99; z < 97; z += detail === 1 ? 17.2 : 5.2) {
        if (Math.abs(z - 45) < armDepth + 1.2) continue;
        const edge = sign * x,
          p = sign < 0 ? edge - 0.16 : edge;
        box(out, 'concrete', [p, y0 + 0.03, z], [p + 0.16, y1 - 0.04, z + 0.24], pale);
      }
  }
  if (detail && i < levels.length - 2) {
    for (const xx of [-x + 0.92, x - 1.57])
      front(out, xx, xx + 0.62, y0 + 0.41, y1 - 0.48, west + 0.028, recess);
  }
}

function monument(out, detail) {
  for (let i = 0; i < levels.length - 1; i++) course(out, i, detail);
  box(out, 'plinth', [-3.81, 0, 97.2], [3.81, 0.37, 104.9], base);
  front(out, -3.43, 3.43, 0.43, 12.98, 97.35, recess);
  box(out, 'plinth', [-4.62, 0.28, 97.33], [-3.54, 15.15, 98.58], pale);
  box(out, 'plinth', [3.54, 0.28, 97.33], [4.62, 15.15, 98.58], pale);
  if (detail > 1) {
    for (let i = 0; i < 9; i++) {
      const z = -98 + i * 20.4;
      if (Math.abs(z - 45) < 14) continue;
      box(out, 'roof', [-6.8, 30.93, z], [6.8, 31, z + 0.25], pale);
    }
  }
}

export const buildSkyline = (out) => monument(out, 0);
export const buildDistrict = (out) => monument(out, 1);
export const buildMaster = (out) => monument(out, 2);
