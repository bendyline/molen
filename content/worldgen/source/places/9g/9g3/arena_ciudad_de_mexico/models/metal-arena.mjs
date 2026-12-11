/** Azcapotzalco arena with a lifted metal shell above its glazed public base. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.84 },
  apron: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  sheets: { graph: 'metal_painted', slot: 'wall', metallic: 0.3, roughness: 0.55 },
  fins: { graph: 'metal_painted', slot: 'trim', metallic: 0.29, roughness: 0.65 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'plaza glazing',
    slot: 'window',
    metallic: 0.18,
    roughness: 0.26,
  },
  led: {
    localRef: 'palette:#ffffff',
    name: 'unlit exterior LED surface',
    slot: 'wall',
    metallic: 0.19,
    roughness: 0.57,
  },
};
const concrete = rgb('92908a');
const trim = rgb('6e7677');
const darkTrim = rgb('4e4e49');
const roof = rgb('c1c3bf');
const silver = ['979c9e', 'a6abad', 'adb1b1', '8e969a', '6f797d', 'bdc0be'].map(rgb);
const windows = ['3e5b63', '567179', '71868a', '4a676f', '334e58'].map(rgb);
const screen = ['444c51', '40494e', '485055', '3c464b'].map(rgb);
const tint = (colors, i) => colors[i % colors.length];
const mix = (a, b, t) => a + (b - a) * t;

// The numbered roof corners follow the mapped long sides and their shallow returns.
const eave = [
  [-73.80, 91.87],
  [74.82, 91.87],
  [74.83, -54.70],
  [70.60, -54.70],
  [70.60, -86.97],
  [68.71, -86.97],
  [68.71, -91.88],
  [-69.74, -91.88],
  [-69.74, -54.29],
  [-73.79, -54.29],
];
const lobby = [[-58,79],[60,79],[65,-78],[-66,-78]];
const height = (x, z) => 43.1 + 1.4 * (z + 91.88) / 183.75 + 0.5 * (74.82 - x) / 148.62;
const aboveLobby = (z) => 13.65 + 3.2 * (z + 91.88) / 183.75;
const rosarioHeight = (x) => 6.25 - 0.075 * Math.max(-15, x);
const foundation = -4.8;

function face(out, key, points, want, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, v, j) => sum + v * want[j], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}

function cap(out, key, ring, edgeHeight, normal, color) {
  const triangles = triangulate(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((index) => {
      const [x, z] = ring[index];
      return [x, edgeHeight(x, z), z];
    });
    face(out, key, points, normal, color);
  }
}

function facadePanel(out, key, frame, u0, u1, low, high, color, depth = 0) {
  const vertices = [
    frame.P(u0, low(u0), depth), frame.P(u1, low(u1), depth),
    frame.P(u1, high(u1), depth), frame.P(u0, high(u0), depth),
  ];
  face(out, key, vertices, [frame.normal[0], 0, frame.normal[1]], color);
}

function upperShell(out, panelWidth, detail) {
  for (let i = 0; i < eave.length; i++) {
    const a = eave[i];
    const b = eave[(i + 1) % eave.length];
    const frame = wallFace(a, b);
    const led = i === 0 || i === 9;
    const count = Math.max(1, Math.round(frame.length / panelWidth));
    const y0 = (u) => aboveLobby(frame.P(u, 0)[2]);
    const eaveY = (u) => {
      const [x, , z] = frame.P(u, 0);
      return height(x, z);
    };
    const y1 = (u) => eaveY(u) - 0.45;
    for (let j = 0; j < count; j++) {
      const u0 = frame.length * j / count;
      const u1 = frame.length * (j + 1) / count;
      const colored = (y) => (u) => mix(y0(u), y1(u), y);
      if (led) facadePanel(out, 'led', frame, u0, u1, y0, y1, tint(screen, 3 * i + j));
      else {
        const lowSeam = 0.2 + 0.11 * ((j + i) % 4);
        const highSeam = 0.69 + 0.07 * ((j * 2 + i) % 3);
        facadePanel(out, 'sheets', frame, u0, u1, y0, colored(lowSeam), tint(silver, j + i));
        facadePanel(out, 'sheets', frame, u0, u1, colored(lowSeam), colored(highSeam), tint(silver, j + i + 2));
        facadePanel(out, 'sheets', frame, u0, u1, colored(highSeam), y1, tint(silver, j + i + 1));
      }
      if (detail && !led && frame.length > 8) {
        const seam = (u) => colored(0.65 + 0.08 * ((j * 2 + i) % 3))(u);
        facadePanel(out, 'fins', frame, u0 + 0.23, u1 - 0.23, seam, (u) => seam(u) + 0.31, darkTrim, 0.055);
      }
    }
    facadePanel(out, 'sheets', frame, 0, frame.length, y1, eaveY, trim);
  }
  cap(out, 'roof', eave, height, [0, 1, 0], roof);
  cap(out, 'sheets', eave, (x, z) => aboveLobby(z), [0, -1, 0], darkTrim);
}

function glazedBase(out, panelWidth, stairCount, detail) {
  const terrace = 1.65;
  const levels = [0, 0.25, 0.49, 0.74, 1];
  for (let i = 0; i < lobby.length; i++) {
    const frame = wallFace(lobby[i], lobby[(i + 1) % lobby.length]);
    const base = (u) => {
      const [x, , z] = frame.P(u, 0);
      return mix(rosarioHeight(x), terrace, (z + 78) / 157);
    };
    facadePanel(out, 'apron', frame, 0, frame.length, () => foundation, base, concrete);
    const top = (u) => aboveLobby(frame.P(u, 0)[2]) + 0.25;
    const count = Math.max(1, Math.round(frame.length / panelWidth));
    for (let j = 0; j < count; j++) {
      const u = frame.length * j / count;
      const v = frame.length * (j + 1) / count;
      const frontDoor = (i === 0 || i === 2) && (j >= count * 0.29 && j <= count * 0.68);
      for (let k = 0; k < levels.length - 1; k++) {
        const low = (u) => mix(base(u), top(u), levels[k]);
        const high = (u) => mix(base(u), top(u), levels[k + 1]);
        const color = frontDoor && k === 0 ? windows[4] : tint(windows, j + k * 2 + i);
        facadePanel(out, 'glazing', frame, u, v, low, high, color);
        if (detail && k !== 0)
          facadePanel(out, 'fins', frame, u, v, low, (u) => low(u) + 0.10, trim, 0.05);
      }
      if (detail) facadePanel(out, 'fins', frame, u + 0.05, u + 0.15, base, top, trim, 0.07);
    }
  }
  // The glazed doors sit above a broad apron and a central public stair at Granjas.
  box(out, 'apron', [-60, -1.2, 77], [63, terrace, 93], concrete);
  const tread = 7.07 / stairCount;
  for (let i = 0; i < stairCount; i++) {
    const front = 100 - i * tread;
    box(out, 'apron', [-52, -1.2, front - tread], [53, terrace * (i + 1) / stairCount, front], concrete);
  }
  box(out, 'fins', [-50, 8, 78.9], [48, 8.46, 84.4], trim);
  // The smaller Rosario landing follows the west-side grade beside the retained annex.
  for (const [left, right, rear, rise] of [[-15, 47, -98, -0.54], [-13, 45, -94.5, -0.27], [-11, 43, -91.5, 0]]) {
    const ring = [[left, -76], [right, -76], [right, rear], [left, rear]];
    const high = (x) => rosarioHeight(x) + rise;
    cap(out, 'apron', ring, high, [0, 1, 0], concrete);
    for (let i = 0; i < ring.length; i++) {
      const frame = wallFace(ring[i], ring[(i + 1) % ring.length]);
      facadePanel(out, 'apron', frame, 0, frame.length, () => 1.4, (u) => high(frame.P(u, 0)[0]), concrete);
    }
  }
}

function shell(out, cladding, glazing, stairCount, detail) {
  upperShell(out, cladding, detail);
  glazedBase(out, glazing, stairCount, detail);
}
export const buildSkyline = (out) => shell(out, 27, 22, 6, false);
export const buildDistrict = (out) => shell(out, 13, 8, 8, true);
export const buildMaster = (out) => shell(out, 7, 3.2, 11, true);
