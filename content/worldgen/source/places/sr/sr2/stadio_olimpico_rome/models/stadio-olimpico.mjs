import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.89, metallic: 0 },
  membrane: {
    localRef: 'palette:#ffffff',
    name: 'PTFE roof fabric',
    slot: 'roof',
    roughness: 0.86,
    metallic: 0,
  },
  rail: { graph: 'metal_painted', slot: 'trim', roughness: 0.61, metallic: 0.06 },
  track: {
    localRef: 'palette:#ffffff',
    name: 'running track',
    slot: 'foundation',
    roughness: 0.93,
    metallic: 0,
  },
  seat: {
    localRef: 'palette:#ffffff',
    name: 'stadium seats',
    slot: 'trim',
    roughness: 0.81,
    metallic: 0,
  },
  turf: {
    localRef: 'palette:#ffffff',
    name: 'football turf',
    slot: 'foundation',
    roughness: 0.94,
    metallic: 0,
  },
};

const grey = [0.6, 0.57, 0.52];
const cream = [0.76, 0.74, 0.7];
const fabric = [0.92, 0.92, 0.895];
const steel = [0.83, 0.84, 0.815];
const blue = [0.25, 0.36, 0.56];
const track = [0.26, 0.3, 0.38];
const chalk = [0.83, 0.85, 0.79];
const green = [0.28, 0.42, 0.24];

function oval(n, rx, rz, y) {
  return Array.from({ length: n }, (_, i) => {
    const angle = (-i * Math.PI * 2) / n;
    return [rx * Math.cos(angle), y, rz * Math.sin(angle)];
  });
}

function strip(out, slot, outside, inside, color, back = false) {
  for (let i = 0; i < outside.length; i++) {
    const j = (i + 1) % outside.length;
    const points = [outside[i], outside[j], inside[j], inside[i]];
    if (back) points.reverse();
    quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
  }
}

function shell(out, slot, rings, color) {
  loft(out, slot, rings, color, { cap: false });
}

function pitch(out, n, detail) {
  const surface = oval(n, 51.1, 96.8, 1.33);
  const grass = oval(n, 41.7, 87.2, 1.33);
  strip(out, 'track', surface, grass, track);
  const center = oval(n, 0.15, 0.15, 1.33);
  strip(out, 'turf', grass, center, green);
  box(out, 'turf', [-34, 1.31, -52.5], [34, 1.365, 52.5], green);
  if (!detail) return;
  for (let i = 1; i < 7; i++) {
    const unit = 0.99 * i;
    strip(
      out,
      'track',
      oval(n, 42 + unit, 88.4 + unit, 1.37),
      oval(n, 41.91 + unit, 88.31 + unit, 1.37),
      chalk,
    );
  }
  for (const z of [-52.5, 0, 52.5])
    box(out, 'track', [-34, 1.366, z - 0.11], [34, 1.423, z + 0.11], chalk);
  for (const x of [-34, 34])
    box(out, 'track', [x - 0.1, 1.366, -52.5], [x + 0.1, 1.423, 52.5], chalk);
  if (detail === 2) {
    strip(out, 'track', oval(24, 9.25, 9.25, 1.431), oval(24, 9.01, 9.01, 1.431), chalk);
    for (const side of [-1, 1]) {
      const z = side * 36;
      box(out, 'track', [-20.17, 1.366, z - 0.1], [20.17, 1.423, z + 0.1], chalk);
      for (const x of [-20.17, 20.17])
        box(
          out,
          'track',
          [x - 0.1, 1.366, Math.min(z, side * 52.5)],
          [x + 0.1, 1.423, Math.max(z, side * 52.5)],
          chalk,
        );
    }
  }
}

function stadium(out, detail) {
  const n = [20, 44, 88][detail];
  const foundation = oval(n, 115.25, 151.2, 0);
  const undercroft = oval(n, 113.9, 150.2, 5.4);
  const upstand = oval(n, 110, 145, 20.7);
  const innerWall = oval(n, 103.7, 137.7, 20.7);
  shell(out, 'concrete', [foundation, undercroft, upstand], grey);
  strip(out, 'concrete', upstand, innerWall, cream);
  const floor = oval(n, 55.1, 100.1, 1.34);
  strip(out, 'concrete', floor, oval(n, 50.98, 96.65, 1.34), cream);
  const bands = [2, 5, 12][detail];
  for (let i = 0; i < bands; i++) {
    const t0 = i / bands;
    const t1 = (i + 1) / bands;
    const inner = oval(n, 55.1 + 49.0 * t0, 100.1 + 38.1 * t0, 1.34 + 19.36 * t0);
    const outer = oval(n, 55.1 + 49.0 * t1, 100.1 + 38.1 * t1, 1.34 + 19.36 * t0);
    const back = oval(n, 55.1 + 49.0 * t1, 100.1 + 38.1 * t1, 1.34 + 19.36 * t1);
    strip(
      out,
      i === Math.floor(bands * 0.58) ? 'concrete' : 'seat',
      outer,
      inner,
      i === Math.floor(bands * 0.58) ? cream : blue,
    );
    shell(out, 'seat', [back, outer], [0.33, 0.43, 0.58]);
  }
  pitch(out, n, detail);

  const roofOuter = oval(n, 118.24, 153.57, 30.65);
  const hip = oval(n, 100.7, 135.7, 33.3);
  const roofInner = oval(n, 76.0, 111.7, 29.0);
  strip(out, 'membrane', roofOuter, hip, fabric);
  strip(out, 'membrane', hip, roofInner, fabric);
  strip(out, 'membrane', roofOuter, hip, [0.84, 0.84, 0.815], true);
  strip(out, 'membrane', hip, roofInner, [0.84, 0.84, 0.815], true);
  const compressionLow = oval(n, 115.5, 151.6, 24);
  const compressionHigh = oval(n, 115.6, 151.7, 35.71);
  if (detail === 0) {
    shell(out, 'rail', [compressionLow, oval(n, 117.1, 153, 31.6)], steel);
  } else {
    const divisions = detail === 2 ? 1 : 2;
    const radius = detail === 2 ? 0.46 : 0.58;
    for (let i = 0; i < n; i += divisions) {
      const j = (i + divisions) % n;
      tube(out, 'rail', compressionLow[i], compressionLow[j], radius, steel, 4);
      tube(out, 'rail', compressionHigh[i], compressionHigh[j], radius, steel, 4);
      tube(out, 'rail', compressionLow[i], compressionHigh[j], radius * 0.72, steel, 4);
      if (detail === 2) {
        tube(out, 'rail', compressionHigh[i], compressionLow[j], radius * 0.69, steel, 4);
        tube(out, 'rail', hip[i], roofInner[i], 0.095, steel, 4);
      }
    }
  }
  for (let i = 0; i < 12; i++) {
    const angle = (-i * Math.PI * 2) / 12;
    const x = 114.4 * Math.cos(angle);
    const z = 149.0 * Math.sin(angle);
    if (detail) {
      tube(out, 'concrete', [x, 0.17, z], [x * 1.01, 23.96, z * 1.01], 1.48, cream, 6);
      box(out, 'concrete', [x - 2.1, 0, z - 2.1], [x + 2.1, 1.85, z + 2.1], grey);
    } else {
      box(out, 'concrete', [x - 1.5, 0, z - 1.5], [x + 1.5, 24, z + 1.5], cream);
    }
  }
}

export function buildMaster(out) {
  stadium(out, 2);
}
export function buildDistrict(out) {
  stadium(out, 1);
}
export function buildSkyline(out) {
  stadium(out, 0);
}
