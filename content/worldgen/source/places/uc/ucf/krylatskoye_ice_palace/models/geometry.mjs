/** Cable-supported roof above Krylatskoye's shallow oval skating centre. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  apron: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.55, metallic: 0.28 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.43, metallic: 0.27 },
  stay: { slot: 'trim', graph: 'metal_painted', roughness: 0.54, metallic: 0.16 },
  glass: {
    slot: 'window',
    localRef: 'palette:#769598',
    name: 'continuous gray-green strip glazing',
    roughness: 0.25,
    metallic: 0.17,
  },
};
const gray = [0.53, 0.53, 0.48];
const dark = [0.36, 0.37, 0.35];
const silver = [0.67, 0.7, 0.69];
const steel = [0.56, 0.59, 0.58];
const frame = [0.47, 0.52, 0.5];
const glazing = [0.28, 0.43, 0.44];

function point(a, y, rx, rz) {
  const wave = Math.sin(a);
  const depth = wave < 0 ? rz * 0.78 : rz;
  return [rx * Math.cos(a), y, depth * wave];
}
const ring = (count, y, rx, rz) =>
  Array.from({ length: count }, (_, i) => point((-2 * Math.PI * i) / count, y, rx, rz));
function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function body(out, detail) {
  const count = { master: 96, district: 48, skyline: 24 }[detail];
  loft(out, 'base', [ring(count, 0, 90.4, 66.4), ring(count, 0.77, 90.4, 66.4)], gray);
  loft(out, 'apron', [ring(count, 0.76, 88.1, 63.7), ring(count, 8.1, 88.1, 63.7)], gray, {
    cap: false,
  });
  loft(out, 'glass', [ring(count, 7.99, 88.15, 63.75), ring(count, 15.1, 87.45, 63.32)], glazing, {
    cap: false,
  });
  loft(out, 'apron', [ring(count, 14.83, 87.6, 63.4), ring(count, 16.45, 88.05, 63.8)], dark, {
    cap: false,
  });
  for (const y of [8.1, 11.69, 15.03])
    loft(out, 'trim', [ring(count, y, 88.27, 63.9), ring(count, y + 0.15, 88.27, 63.9)], silver, {
      cap: false,
    });
  if (detail === 'skyline') return;
  for (let i = 0; i < count; i++) {
    const a = (-i * 2 * Math.PI) / count,
      step = (2 * Math.PI) / count;
    const p = [
      point(a, 8.03, 88.3, 63.93),
      point(a - step * 0.032, 8.03, 88.3, 63.93),
      point(a - step * 0.032, 15.05, 87.9, 63.7),
      point(a, 15.05, 87.9, 63.7),
    ];
    face(out, 'trim', p, frame);
    if (i % 3 !== 0) continue;
    const width = step * 0.44;
    face(
      out,
      'glass',
      [
        point(a, 1.28, 88.24, 63.84),
        point(a - width, 1.28, 88.24, 63.84),
        point(a - width, 6.77, 88.24, 63.84),
        point(a, 6.77, 88.24, 63.84),
      ],
      glazing,
    );
  }
  box(out, 'trim', [-15.2, 6.85, 58], [15.2, 7.36, 69.6], silver);
  for (const x of [-14.1, 14.1])
    box(out, 'trim', [x - 0.16, 0.75, 68.3], [x + 0.16, 6.89, 68.62], frame);
  for (let i = 0; i < 4; i++)
    box(out, 'base', [-14.5, 0.15, 65 + i * 0.78], [14.5, 0.78 - i * 0.15, 65.78 + i * 0.78], gray);
}

function roofStation(t, a) {
  const y = 16.42 + Math.sin((t * Math.PI) / 2) * 9.56 + 1.84 * (1 - Math.sin(a)) * t;
  const [x, , z] = point(a, y, 89.8 - 87.9 * t, 65.8 - 64.0 * t);
  return [x, y, z - 17.2 * t];
}

function roof(out, detail) {
  const count = { master: 96, district: 48, skyline: 24 }[detail];
  const rings = detail === 'master' ? 8 : detail === 'district' ? 5 : 3;
  const stations = [];
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    stations.push(
      Array.from({ length: count }, (_, j) => {
        const a = (-2 * Math.PI * j) / count;
        return roofStation(t, a);
      }),
    );
  }
  loft(out, 'roof', stations, silver, { cap: false });
  const center = [0, 26.22, -17.2];
  const uv = [
    [0, 0],
    [1, 0],
    [0.5, 1],
  ];
  for (let i = 0; i < count; i++) {
    const end = stations.at(-1);
    const p = [end[i], end[(i + 1) % count], center];
    out.addTriangle('roof', '', p, normalFor(...p), uv, silver);
  }
  loft(out, 'trim', [ring(count, 15.98, 89.75, 65.71), ring(count, 16.45, 89.87, 65.84)], silver, {
    cap: false,
  });
  if (detail === 'skyline') return;
  const step = detail === 'master' ? 8 : 12;
  for (let i = 0; i < count; i += step) {
    const a = (-2 * Math.PI * i) / count;
    const p = roofStation(0, a);
    const q = roofStation(0.37, a);
    p[1] += 0.08;
    q[1] += 0.1;
    beam(out, 'trim', p, q, 0.09, 0.068, steel);
  }
}

function pylon(out, detail) {
  const head = [0, 69.4, -37];
  for (const sign of [-1, 1]) {
    const foot = [sign * 13.3, 0.9, -53.3];
    const knee = [sign * 8.8, 25.5, -48.4];
    box(out, 'apron', [foot[0] - 2.1, 0, foot[2] - 2.1], [foot[0] + 2.1, 1.6, foot[2] + 2.1], gray);
    beam(out, 'apron', foot, knee, 4.25, 3.47, gray);
    beam(out, 'trim', knee, head, 2.27, 2.25, silver);
    const anchor = [sign * 38.5, 1.6, -68.5];
    box(
      out,
      'apron',
      [anchor[0] - 2.6, 0, anchor[2] - 1.5],
      [anchor[0] + 2.6, 1.74, anchor[2] + 1.5],
      gray,
    );
    beam(out, 'stay', head, anchor, 0.17, 0.17, frame);
    const fans = detail === 'master' ? 8 : detail === 'district' ? 5 : 3;
    for (let i = 0; i < fans; i++) {
      const t = i / (fans - 1);
      const start = [sign * (0.44 + t * 2.5), 68.55 - t * 6.5, -37.1 - t * 1.7];
      const [x, y, z] = roofStation(0.24 - 0.12 * t, Math.PI / 2 - sign * (0.14 + 1.06 * t));
      box(out, 'trim', [x - 0.32, y - 0.16, z - 0.28], [x + 0.32, y + 0.28, z + 0.28], steel);
      const end = [x, y + 0.24, z];
      beam(out, 'stay', start, end, detail === 'skyline' ? 0.23 : 0.12, 0.13, frame);
    }
  }
  box(out, 'trim', [-1.12, 68.88, -38.12], [1.12, 70, -35.86], silver);
}

function ice(out, detail) {
  body(out, detail);
  roof(out, detail);
  pylon(out, detail);
}
export const buildModel = (out) => ice(out, 'master');
export const buildDistrict = (out) => ice(out, 'district');
export const buildSkyline = (out) => ice(out, 'skyline');
