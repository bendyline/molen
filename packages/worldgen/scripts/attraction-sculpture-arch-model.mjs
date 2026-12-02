/**
 * 'attraction_sculpture_arch': Threshold is a pair of weathering-steel plates rolled toward
 * one another above the grass. A strip of sky separates their cut ends. A small cast-bronze
 * title plaque beside the front footing gives a second measure of their scale.
 */
import './install-deterministic-math.mjs';
import { box, linear, plate } from './attraction-structure-kit.mjs';
import { normalFor } from './authored-structure-mesh.mjs';

const palette = {
  rust: '#8a4a2a',
  upperRust: '#a35a32',
  concrete: '#bdb8ae',
  bronze: '#8c6a3e',
  rubbedBronze: '#c39c64',
};
const color = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));
const ref = 'palette:#ffffff';
const halfWidth = 0.7;
const halfThickness = 0.025;
const halfGap = 0.175;
const footZ = 2.1;
const rootY = 0.07; // The cut end is keyed into the top of the footing.
const rise = 4.8 - halfThickness - rootY;
const run = footZ - halfGap;
const segments = 16;

// The mill edges have an 8 mm radius. The broad faces retain the full flat of the plate.
function steelSection() {
  const radius = 0.008;
  const section = [];
  for (let corner = 0; corner < 4; corner++) {
    const cx = (corner === 0 || corner === 3 ? 1 : -1) * (halfWidth - radius);
    const cy = (corner < 2 ? 1 : -1) * (halfThickness - radius);
    for (let j = 0; j <= 2; j++) {
      const angle = ((corner + j / 2) * Math.PI) / 2;
      section.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
    }
  }
  return section;
}

function rolledPlate(out, side) {
  const section = steelSection();
  let previous;
  for (let i = 0; i <= segments; i++) {
    const angle = ((i / segments) * Math.PI) / 2;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const y = rootY + rise * s;
    const z = halfGap + run * c;
    // Offset normal to the ellipse so the sheet stays 50 mm thick through the bend.
    const length = Math.hypot(run * s, rise * c);
    const ny = (run * s) / length;
    const nz = (rise * c) / length;
    const ring = section.map(([x, offset]) => [x, y + offset * ny, side * (z + offset * nz)]);
    if (previous) {
      const midHeight = Math.sin((((i - 0.5) / segments) * Math.PI) / 2);
      const mix = midHeight * midHeight;
      const tint = color.rust.map((base, k) => base + mix * (color.upperRust[k] - base));
      for (let j = 0; j < ring.length; j++) {
        const k = (j + 1) % ring.length;
        const face = [previous[j], ring[j], ring[k], previous[k]];
        if (side < 0) face.reverse();
        out.addQuad('steel', ref, face, normalFor(...face.slice(0, 3)), [], tint);
      }
    }
    if (i === 0 || i === segments) {
      const normal = i === 0 ? [0, -1, 0] : [0, 0, -side];
      out.addConvexPolygon(
        'steel',
        ref,
        ring,
        normal,
        () => [0, 0],
        i === 0 ? color.rust : color.upperRust,
      );
    }
    previous = ring;
  }
}

// Cast capitals in a five-by-seven drafting grid. Inner contours form the letter counters.
const capitals = {
  T: ['07 57 56 36 30 20 26 06'],
  H: ['00 07 17 14 44 47 57 50 40 43 13 10'],
  R: ['00 07 47 56 54 43 50 40 33 13 10', '14 44 46 16'],
  E: ['00 07 57 56 16 14 44 43 13 11 51 50'],
  S: ['00 01 41 43 13 04 06 17 57 56 16 14 44 53 51 40'],
  O: ['10 01 06 17 47 56 51 40', '11 41 46 16'],
  L: ['00 07 17 11 51 50'],
  D: ['00 07 37 55 52 30', '11 31 42 45 36 16'],
};

function titlePlaque(out) {
  const x = 1.27;
  const z = 2.1;
  box(out, 'bronze', [x - 0.03, -0.18, z - 0.025], [x + 0.03, 0.9, z + 0.025], color.bronze);
  // The sign faces the +Z approach. Its rear overlaps the face of the post by 3 mm.
  const frame = {
    tangent: [1, 0, 0],
    normal: [0, 0, 1],
    point: (u, v, depth) => [x + u, 0.9 + v, z + 0.03 + depth],
  };
  const outline = [
    [-0.2, -0.085],
    [0.2, -0.085],
    [0.21, -0.075],
    [0.21, 0.075],
    [0.2, 0.085],
    [-0.2, 0.085],
    [-0.21, 0.075],
    [-0.21, -0.075],
  ];
  plate(out, 'bronze', frame, outline, [], 0.016, color.bronze);
  const letterFrame = { ...frame, point: (u, v, depth) => frame.point(u, v, 0.008 + depth) };
  for (const [index, letter] of [...'THRESHOLD'].entries()) {
    const contours = capitals[letter].map((path) =>
      path
        .split(' ')
        .map(([u, v]) => [(index * 7 + Number(u) - 30.5) * 0.0055, (Number(v) - 3.5) * 0.0055]),
    );
    plate(out, 'bronze', letterFrame, contours[0], contours.slice(1), 0.003, color.rubbedBronze);
  }
}

function build(out) {
  for (const side of [-1, 1]) {
    const z = side * footZ;
    box(out, 'footing', [-1, -0.4, z - 0.3], [1, 0.12, z + 0.3], color.concrete);
    rolledPlate(out, side);
  }
  titlePlaque(out);
}

export const sculptureArch = {
  id: 'attraction_sculpture_arch',
  recipe: 'attraction-sculpture-arch-model.mjs',
  title: 'Threshold',
  category: 'sculpture',
  brief:
    'Two deep-rust plates rise from low pale footings and curl over the lawn. Their lighter tips frame a narrow slit of sky above a walk-through opening.',
  origin:
    'Y=0 is the lawn midway between the two footings, which reach Y=-0.4 m. The title plaque faces +Z.',
  scaleBasis:
    'Each plate is 1.4 m wide and 0.05 m thick. Foot centers are 4.2 m apart, and the cut ends stop 0.35 m apart at a crown height of 4.8 m.',
  palette,
  surfaces: {
    steel: { name: 'weathering-steel', slot: 'wall', roughness: 0.8, metallic: 0.3 },
    footing: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
    bronze: { name: 'cast-bronze', slot: 'trim', roughness: 0.53, metallic: 0.64 },
  },
  maxRelief: 0.4,
  hostPlacement: {
    overrideSize: [8, 8],
    surface: 'grass',
    notes:
      'Align the garden walking path along X through the opening at Z=0. The two footings flank the path.',
  },
  limits: 'Static sculpture. The host supplies the lawn and path through the opening.',
  qaCameras: [
    { name: 'eye-30m', position: [30, 1.7, 0], lookAt: [0, 2.3, 0] },
    { name: 'walk-through', position: [3.8, 1.7, 5], lookAt: [0, 2.25, 0] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 2, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
