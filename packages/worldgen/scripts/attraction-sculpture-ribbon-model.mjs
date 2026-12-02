/**
 * 'attraction_sculpture_ribbon' is Loop, a signal-red steel ribbon for TourCo's sculpture
 * garden. The band rises from a single dark foot plate and turns over once around an open,
 * forward-leaning oval. Its rounded edges catch the light where the broad face turns away.
 */
import './install-deterministic-math.mjs';
import { lathe, linear } from './attraction-structure-kit.mjs';
import { cross, normalize } from './authored-structure-mesh.mjs';
import { quad } from './structure-mesh.mjs';

const palette = { ribbon: '#c8262c', plate: '#3b3f44', concrete: '#bdb8ae' };
const red = linear(palette.ribbon);
const steel = linear(palette.plate);
const STATIONS = 64;
const lean = Math.PI / 12;

// Half the perimeter of a 700 x 50 mm strip, from the right edge to the left.
// The intermediate points on the broad face follow its changing slope through the twist.
const upperProfile = [
  [0.35, 0.015],
  [0.347, 0.022],
  [0.34, 0.025],
  [0.17, 0.025],
  [0, 0.025],
  [-0.17, 0.025],
  [-0.34, 0.025],
  [-0.347, 0.022],
  [-0.35, 0.015],
];
const profile = [...upperProfile, ...upperProfile.map(([w, h]) => [-w, -h])];

function section(angle) {
  const s = Math.sin(angle);
  const c = Math.cos(angle);
  // Broaden the shoulders above the waist and pull one slightly ahead of the other.
  const radius = 1.4 - 0.14 * c;
  const center = [radius * s, 1.9 * (1 - c), 0.26 * s * (1 - c)];
  const tangent = normalize([radius * c + 0.14 * s * s, 1.9 * s, 0.26 * (c * (1 - c) + s * s)]);
  const radial = normalize([tangent[1], -tangent[0], 0]);
  const forward = cross(radial, tangent);
  const twist = angle / 2 - 1;
  return profile.map(([width, depth]) => {
    const r = width * Math.cos(twist) - depth * Math.sin(twist);
    const f = width * Math.sin(twist) + depth * Math.cos(twist);
    const [x, y, z] = center.map((v, axis) => v + r * radial[axis] + f * forward[axis]);
    return [x, y * Math.cos(lean) - z * Math.sin(lean), y * Math.sin(lean) + z * Math.cos(lean)];
  });
}

function ribbon(out) {
  const rings = Array.from({ length: STATIONS }, (_, i) => section((2 * Math.PI * i) / STATIONS));
  // Seat the lowest edge 6 mm into the plate for a continuous welded contact.
  const lift = 0.114 - Math.min(...rings.flatMap((ring) => ring.map((point) => point[1])));
  for (const ring of rings) for (const point of ring) point[1] += lift;

  for (let i = 0; i < STATIONS; i++) {
    const here = rings[i];
    const next = rings[(i + 1) % STATIONS];
    // After half a turn the next section is the first one with opposite profile coordinates.
    const shift = i === STATIONS - 1 ? upperProfile.length : 0;
    for (let j = 0; j < profile.length; j++) {
      const k = (j + 1) % profile.length;
      const a = here[j],
        b = next[(j + shift) % profile.length];
      const c = next[(k + shift) % profile.length],
        d = here[k];
      const ac = c.map((v, axis) => v - a[axis]);
      const bd = d.map((v, axis) => v - b[axis]);
      quad(out, 'enamel', [a, b, c, d], normalize(cross(ac, bd)), red);
    }
  }
}

function build(out) {
  // Trace the exposed pad and plate as one closed profile, including their eased rims.
  lathe(
    out,
    'pad',
    [
      [0, -0.4],
      [0.8, -0.4],
      [0.8, 0.069],
      [0.789, 0.08],
      [0.6, 0.08],
      [0.6, 0.117, 'enamel', steel],
      [0.597, 0.12, 'enamel', steel],
      [0, 0.12, 'enamel', steel],
    ],
    24,
    linear(palette.concrete),
  );
  ribbon(out);
}

export const sculptureRibbon = {
  id: 'attraction_sculpture_ribbon',
  recipe: 'attraction-sculpture-ribbon-model.mjs',
  title: 'Loop',
  category: 'sculpture',
  brief:
    'A glossy red ribbon rises from a dark disk, turns edge-on at one shoulder and rolls its broad face over the crown in a single half-twist.',
  origin:
    'Y=0 is the center of the round pad at garden grade. The footing reaches -0.4 m and the crown leans toward the +Z approach.',
  scaleBasis:
    'The loop is about 4.2 m tall and 3.2 m across, formed from a 0.70 m wide, 0.05 m thick band. The 1.2 m steel plate stands 0.04 m above a 1.6 m concrete pad with 0.08 m of exposed height.',
  palette,
  surfaces: {
    enamel: { name: 'red-enamel', slot: 'trim', roughness: 0.25, metallic: 0.2 },
    pad: {
      graph: 'concrete_plain',
      slot: 'foundation',
      roughness: 0.9,
      metallic: 0,
      projection: 'cylindrical',
    },
  },
  maxRelief: 0.4,
  hostPlacement: {
    overrideSize: [7, 7],
    surface: 'grass',
    notes:
      'Set the pad at lawn level and leave room to circle the work. The opening faces the +Z approach.',
  },
  limits: 'Static garden sculpture. The weld is represented by the band entering the plate.',
  qaCameras: [
    { name: 'eye-30m', position: [0, 1.7, 30], lookAt: [0, 2.15, 0.5] },
    { name: 'under-the-loop', position: [-1.8, 1.7, 2.4], lookAt: [0, 2.85, 0.55] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 2.1, 0.5], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
