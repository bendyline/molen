/** The three retractable courts inside Perrault's stainless-steel mesh box. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  shell: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.33 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.77, metallic: 0.22 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9, metallic: 0 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  clay: { slot: 'foundation', graph: 'clay_fired', roughness: 0.94, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.1 },
};

const structural = rgb('828682');
const concrete = rgb('93938a');
const deck = rgb('a6a493');
const mesh = ['b9c0bd', 'aeb8b5', 'b8bbb1', 'a7b2b0'].map(rgb);
const cladding = rgb('9fa8a7');
const roof = ['aab1ad', 'a4ada9', 'a0a9a4', 'a7afad'].map(rgb);
const roofEdge = rgb('899692');
const glass = rgb('475454');
const shadow = rgb('666d67');
const courtClay = rgb('a7593c');
const line = rgb('e6ddc5');
const bridgeBlue = rgb('63848f');

const levels = {
  skyline: { panels: 0.36, screens: 1, cables: 0, roof: 2, seating: 1, entrance: false },
  district: { panels: 0.69, screens: 2, cables: 0, roof: 6, seating: 3, entrance: false },
  street: { panels: 1, screens: 4, cables: 7, roof: 14, seating: 6, entrance: true },
  closeup: { panels: 1, screens: 6, cables: 14, roof: 22, seating: 10, entrance: true },
};

const north = { x: -39.35, z: -42.56, width: 44, length: 60, angle: Math.PI / 20 };
const south = { x: 42.93, z: -42.56, width: 44, length: 60, angle: 0 };
const central = { x: -1.79, z: 42.56, width: 103, length: 73, angle: 0 };

function bayBounds(court) {
  return {
    left: court.x - court.width / 2,
    right: court.x + court.width / 2,
    back: court.z - court.length / 2,
    front: court.z + court.length / 2,
  };
}

function bowl(out, court, options) {
  const { x, z, width, length } = court;
  const seatWidth = width * 0.41;
  const seatLength = length * 0.43;
  abox(
    out,
    'concrete',
    [x - width / 2, 3.62, z - length / 2],
    [x + width / 2, 8.12, z + length / 2],
    shadow,
  );
  abox(out, 'clay', [x - 10.1, 8.11, z - 16.0], [x + 10.1, 8.19, z + 16.0], courtClay);
  for (const dx of [-5.48, 5.48]) {
    abox(out, 'deck', [x + dx - 0.048, 8.19, z - 11.88], [x + dx + 0.048, 8.204, z + 11.88], line);
  }
  for (const dz of [-11.88, 0, 11.88]) {
    abox(out, 'deck', [x - 5.48, 8.19, z + dz - 0.051], [x + 5.48, 8.204, z + dz + 0.051], line);
  }

  for (let row = 0; row < options.seating; row++) {
    const fraction = row / options.seating;
    const depth = length * 0.19 * fraction;
    const reach = width * 0.15 * fraction;
    const rise = 9.0 + 11.5 * fraction;
    const edge = row % 2 === 0 ? shadow : structural;
    for (const sign of [-1, 1]) {
      const x0 = x + sign * (seatWidth * 0.5 + reach);
      const x1 = x + sign * (seatWidth * 0.5 + reach + (width * 0.17) / options.seating);
      abox(
        out,
        'concrete',
        [Math.min(x0, x1), 8.2, z - seatLength * 0.57 - depth],
        [Math.max(x0, x1), rise, z + seatLength * 0.57 + depth],
        edge,
      );
      const z0 = z + sign * (seatLength * 0.57 + depth);
      const z1 = z + sign * (seatLength * 0.57 + depth + (length * 0.195) / options.seating);
      abox(
        out,
        'concrete',
        [x - seatWidth / 2 - reach, 8.2, Math.min(z0, z1)],
        [x + seatWidth / 2 + reach, rise, Math.max(z0, z1)],
        edge,
      );
    }
  }
}

function movableRoof(out, court, options) {
  const { left, back, front } = bayBounds(court);
  const { width, angle } = court;
  const y = 30.5;
  const thickness = 4.5;
  const P = (u, z, offset) => [
    left + u * Math.cos(angle) - offset * Math.sin(angle),
    y + u * Math.sin(angle) + offset * Math.cos(angle),
    z,
  ];
  for (let i = 0; i < options.roof; i++) {
    const u0 = (width * i) / options.roof;
    const u1 = (width * (i + 1)) / options.roof;
    quad4(
      out,
      'roof',
      P(u0, front, thickness),
      P(u1, front, thickness),
      P(u1, back, thickness),
      P(u0, back, thickness),
      roof[i % roof.length],
    );
    if (options.entrance) {
      beam(
        out,
        'shell',
        P(u0, front, thickness + 0.018),
        P(u0, back, thickness + 0.018),
        0.065,
        0.08,
        roofEdge,
      );
    }
  }
  quad4(out, 'roof', P(width, front, 0), P(0, front, 0), P(0, back, 0), P(width, back, 0), shadow);
  quad4(
    out,
    'roof',
    P(0, front, 0),
    P(width, front, 0),
    P(width, front, thickness),
    P(0, front, thickness),
    roofEdge,
  );
  quad4(
    out,
    'roof',
    P(width, back, 0),
    P(0, back, 0),
    P(0, back, thickness),
    P(width, back, thickness),
    roofEdge,
  );
  quad4(
    out,
    'roof',
    P(width, front, 0),
    P(width, back, 0),
    P(width, back, thickness),
    P(width, front, thickness),
    cladding,
  );
  quad4(
    out,
    'roof',
    P(0, back, 0),
    P(0, front, 0),
    P(0, front, thickness),
    P(0, back, thickness),
    cladding,
  );
  if (angle > 0) {
    for (const z of [back + 2.15, front - 2.15]) {
      beam(out, 'shell', P(26.3, z, -7.55), P(34.6, z, 0.09), 0.63, 0.69, structural);
      beam(out, 'shell', P(39.6, z, -7.22), P(34.6, z, 0.09), 0.48, 0.53, structural);
    }
  }
}

function fixedRoof(out) {
  const { left: x0, right: x1, back, front } = bayBounds(central);
  const n = bayBounds(north);
  const s = bayBounds(south);
  const edge = [-86, 86, -82.5, 82.5];
  const strip = (xl, xr, zb, zf) => abox(out, 'roof', [xl, 29.3, zb], [xr, 30.44, zf], cladding);
  strip(edge[0], edge[1], edge[2], n.back);
  strip(edge[0], n.left, n.back, n.front);
  strip(n.right, s.left, n.back, n.front);
  strip(s.right, edge[1], n.back, n.front);
  strip(edge[0], edge[1], n.front, back);
  strip(edge[0], x0, back, front);
  strip(x1, edge[1], back, front);
  strip(edge[0], edge[1], front, edge[3]);
}

function steelEnvelope(out, options) {
  const y = 8.15;
  abox(out, 'concrete', [-85.79, 0, -82.3], [85.79, y, 82.3], concrete);
  const planes = [
    [facade([-86, 82.5], [1, 0]), 172],
    [facade([86, 82.5], [0, -1]), 165],
    [facade([86, -82.5], [-1, 0]), 172],
    [facade([-86, -82.5], [0, 1]), 165],
  ];
  for (const [index, [F, run]] of planes.entries()) {
    fbox(out, 'concrete', F, 0, run, y, 13.35, -2.15, -1.14, shadow);
    fbox(out, 'concrete', F, 0, run, 25.05, 29.58, -2.15, -1.14, shadow);
    fbox(out, 'shell', F, 0, run, y + 0.1, y + 0.89, -0.43, 0.14, cladding);
    fbox(out, 'shell', F, 0, run, 29.12, 30.01, -0.48, 0.13, cladding);
    const spans = Math.round((run * options.panels) / 7.2);
    const pitch = run / spans;
    const centerOpening = index === 0 ? 4.6 : 0;
    for (let i = 0; i < spans; i++) {
      const offset = i * pitch;
      for (let s = 0; s < options.screens; s++) {
        const spacing = pitch / options.screens;
        const u = offset + s * spacing;
        const width = spacing * (options.screens === 1 ? 0.87 : 0.68);
        const bottom = Math.abs(u + width / 2 - run / 2) < centerOpening ? 14.8 : y + 0.82;
        quad4(
          out,
          'shell',
          F.P(u, bottom, 0.066),
          F.P(u + width, bottom, 0.066),
          F.P(u + width, 29.26, 0.066),
          F.P(u, 29.26, 0.066),
          mesh[(i + s) % mesh.length],
        );
      }
      if (options.entrance)
        fbox(
          out,
          'shell',
          F,
          offset - 0.047,
          offset + 0.08,
          y + 0.71,
          29.7,
          -0.15,
          0.15,
          structural,
        );
    }
    for (let cable = 1; cable <= options.cables; cable++) {
      const h = y + (20.7 * cable) / (options.cables + 1);
      fbox(out, 'shell', F, 0, run, h, h + 0.045, 0.088, 0.14, cladding);
    }
  }
  abox(out, 'glass', [-9.6, 8.17, 80.23], [9.1, 14.7, 82.52], glass);
  abox(out, 'shell', [-5.45, 7.98, 82.44], [5.45, 8.58, 117.3], bridgeBlue);
  for (const x of [-5.35, 5.35]) {
    beam(out, 'shell', [x, 9.8, 82.52], [x, 9.8, 117.13], 0.23, 0.23, bridgeBlue);
    if (options.entrance)
      for (let i = 0; i <= 10; i++) {
        const z = 82.52 + 3.45 * i;
        beam(out, 'shell', [x, 8.56, z], [x, 9.9, z], 0.12, 0.11, bridgeBlue);
      }
    abox(out, 'concrete', [x - 0.45, 0, 112.58], [x + 0.45, 8.27, 114.2], concrete);
  }
}

function build(out, options) {
  steelEnvelope(out, options);
  fixedRoof(out);
  for (const court of [north, south, central]) {
    bowl(out, court, options);
    movableRoof(out, court, options);
  }
}

export const buildSkyline = outward((out) => build(out, levels.skyline), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, levels.district));
export const buildStreet = outward((out) => build(out, levels.street));
export const buildCloseup = outward((out) => build(out, levels.closeup));
