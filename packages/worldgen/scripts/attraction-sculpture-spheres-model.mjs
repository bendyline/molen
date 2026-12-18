/** 'attraction_sculpture_spheres': Balance is a sculpture for a garden lawn. Three polished
 * steel spheres diminish as they lean first to one side and then back over a square granite plinth. */
import './install-deterministic-math.mjs';
import { circumradius, lathe, linear } from './attraction-structure-kit.mjs';

const palette = {
  steel: '#d4d8dc',
  lowerSteel: '#b9bec3',
  granite: '#4c4f52',
  graniteTop: '#5c6064',
};

const plinthHeight = 0.45;
const contactDepth = 0.02;

function plinth(out) {
  const body = circumradius(1.1, 4);
  const cap = circumradius(1.07, 4);
  const ledgeY = plinthHeight - 0.03;
  const topColor = linear(palette.graniteTop);
  // One closed profile leaves just the visible ledge around the inset top.
  lathe(
    out,
    'plinth',
    [
      [0, -0.3],
      [body, -0.3],
      [body, ledgeY],
      [cap, ledgeY],
      [cap, plinthHeight, 'plinth', topColor],
      [0, plinthHeight, 'plinth', topColor],
    ],
    4,
    linear(palette.granite),
  );
}

function sphere(out, radius, x, y, z, sides = 16) {
  const bands = 10;
  const steel = linear(palette.steel);
  const lowerSteel = linear(palette.lowerSteel);
  const profile = [[0, y - radius]];
  for (let i = 1; i < bands; i++) {
    const latitude = (i / bands - 0.5) * Math.PI;
    const ringY = y + radius * Math.sin(latitude);
    const bandCenterY = (profile[i - 1][1] + ringY) / 2;
    const tint = bandCenterY < y - radius / 3 ? lowerSteel : steel;
    profile.push([radius * Math.cos(latitude), ringY, 'spheres', tint]);
  }
  profile.push([0, y + radius]);
  lathe(out, 'spheres', profile, sides, steel, { center: [x, z], offset: 0 });
}

// Measure the contact along the slanted line between centers.
function rise(lowerRadius, upperRadius, offset) {
  const distance = lowerRadius + upperRadius - contactDepth;
  return Math.sqrt(distance * distance - offset * offset);
}

function build(out) {
  plinth(out);
  const base = 0.75,
    middle = 0.525,
    crown = 0.35;
  const middleX = 0.25,
    crownZ = -0.2;
  const baseY = plinthHeight + base - contactDepth;
  const middleY = baseY + rise(base, middle, middleX);
  sphere(out, base, 0, baseY, 0, 20);
  sphere(out, middle, middleX, middleY, 0);
  sphere(out, crown, middleX, middleY + rise(middle, crown, crownZ), crownZ);
}

export const sculptureSpheres = {
  id: 'attraction_sculpture_spheres',
  recipe: 'attraction-sculpture-spheres-model.mjs',
  title: 'Balance',
  category: 'sculpture',
  brief:
    'Three brushed stainless steel spheres balance on a low square granite plinth. The middle sphere leans right and the crown tips toward the rear.',
  origin:
    'Y=0 is grade at the center of the plinth. The footing reaches Y=-0.3 m and the front faces +Z.',
  scaleBasis:
    'The spheres measure 1.5, 1.05 and 0.7 m in diameter. The 2.2 m square plinth stands 0.45 m above grade, with a 0.03 m step at its upper edge.',
  palette,
  surfaces: {
    plinth: { graph: 'stone_granite', slot: 'foundation', roughness: 0.85, metallic: 0 },
    // Brushed, not mirror: without a reflection map (molen's Earth rig) a fully metallic or
    // polished shared steel renders black, so the light vertex colour carries the steel.
    spheres: { name: 'brushed-steel', slot: 'trim', roughness: 0.35, metallic: 0.35 },
  },
  maxRelief: 0.3,
  hostPlacement: {
    overrideSize: [7, 7],
    surface: 'grass',
    notes: 'Place at true scale with open lawn on all four sides so visitors can circle the stack.',
  },
  limits:
    'Static sculpture for viewing from ground level. The steel reflects the host environment.',
  qaCameras: [
    { name: 'eye-30m', position: [18, 1.7, 24], lookAt: [0, 1.8, 0] },
    { name: 'close', position: [-2.4, 1.6, 3.2], lookAt: [0.1, 1.85, 0] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 1.8, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
