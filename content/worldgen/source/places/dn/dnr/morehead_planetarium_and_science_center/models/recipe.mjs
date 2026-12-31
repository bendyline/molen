// Morehead Planetarium and Science Center: The Morehead Planetarium at Chapel Hill: symmetrical red brick wings, a tall portico of six pale columns under a pediment with broad steps, and a low green copper dome on a brick drum behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'morehead_planetarium_and_science_center',
  title: 'Morehead Planetarium and Science Center',
  anchor: [-79.05050835,35.91390208],
  heading: -26.565,
  description: 'The Morehead Planetarium at Chapel Hill: symmetrical red brick wings, a tall portico of six pale columns under a pediment with broad steps, and a low green copper dome on a brick drum behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-47.07,5.8],[-33.76,6.24],[-34.09,19.32],[-19.06,19.54],[-18.63,7.86],[-14.84,7.86],[-14.95,10.78],[8.52,11.43],[8.73,6.67],[16.19,6.88],[16.09,8.73],[18.9,9.05],[18.47,22.88],[32.96,23.11],[33.07,7.75],[46.47,7.96],[46.69,-7.07],[35.77,-7.39],[35.77,-9.02],[33.39,-9.12],[33.82,-22.97],[19.33,-23.18],[19.23,-9.45],[17.07,-9.45],[16.95,-7.61],[8.73,-7.93],[8.73,-12.26],[-14.74,-12.9],[-14.84,-10.53],[-18.3,-10.64],[-18.2,-22.21],[-33.12,-22.64],[-33.34,-9.77],[-46.75,-9.99]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 26,
  tone: { wall: '8f4c3d', trim: 'e2dbca', roof: '7e8a86', base: 'bfb8a8', glass: '33414c', door: '3a342e' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 10.4,
      floors: [5.4,5],
      face: { style: 'georgian', bay: 3.5, w: 1.6, h: 0.62, lights: [3,4], surround: 'lintel', frame: 'eeeade' },
      faces: { "26": 'blank' },
      base: { h: 1.2, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e2dbca',
      dentils: true,
      roof: { type: 'flat', parapet: 1.1, coping: true }
    },
    {
      of: { rect: [-3,-0.5,23,23,0] },
      y: 10.4,
      h: 3.2,
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceColor: 'e2dbca',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [-3,-1.5,9.2,24] },
      y: 13.6,
      h: 2.2,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: 'e2dbca',
      roof: { type: 'saucer', rise: 5.2, color: '8fae9e', finial: 'ball' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 26,
      w: 19.5,
      depth: 5.2,
      h: 10.4,
      n: 6,
      r: 0.55,
      order: 'ionic',
      ped: 3.4,
      y: 1.6,
      color: 'e2dbca'
    },
    { t: 'steps', mass: 0, edge: 26, w: 22, n: 10, h: 1.6, out: 0.42 },
    { t: 'door', mass: 0, edge: 26, y: 1.6, w: 2.6, h: 3.8 },
    {
      t: 'window',
      mass: 0,
      edge: 26,
      y: 6.2,
      w: 3.2,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      frame: 'eeeade',
      lights: [4,3]
    },
    { t: 'door', mass: 0, edge: 26, u: 0.16, y: 1.6, w: 1.6, h: 3.2 },
    { t: 'door', mass: 0, edge: 26, u: 0.84, y: 1.6, w: 1.6, h: 3.2 },
    {
      t: 'window',
      mass: 0,
      edge: 26,
      u: 0.16,
      y: 6.6,
      w: 1.6,
      h: 2.6,
      head: 'flat',
      surround: 'lintel',
      frame: 'eeeade',
      lights: [3,4]
    },
    {
      t: 'window',
      mass: 0,
      edge: 26,
      u: 0.32,
      y: 6.6,
      w: 1.6,
      h: 2.6,
      head: 'flat',
      surround: 'lintel',
      frame: 'eeeade',
      lights: [3,4]
    },
    {
      t: 'window',
      mass: 0,
      edge: 26,
      u: 0.68,
      y: 6.6,
      w: 1.6,
      h: 2.6,
      head: 'flat',
      surround: 'lintel',
      frame: 'eeeade',
      lights: [3,4]
    },
    {
      t: 'window',
      mass: 0,
      edge: 26,
      u: 0.84,
      y: 6.6,
      w: 1.6,
      h: 2.6,
      head: 'flat',
      surround: 'lintel',
      frame: 'eeeade',
      lights: [3,4]
    }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
