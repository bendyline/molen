// Hoover Institution Library and Archives: The Herbert Hoover Memorial Building at Stanford, a long three-storey block beside Hoover Tower that holds the library and archives of the Hoover Institution. Pale walls over a ground-floor arcade and a low tiled roof follow the older buildings of the campus.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hoover_institution_library_and_archives',
  title: 'Hoover Institution Library and Archives',
  anchor: [-122.1663272,37.427243],
  heading: -0.258923,
  description: 'The Herbert Hoover Memorial Building at Stanford, a long three-storey block beside Hoover Tower that holds the library and archives of the Hoover Institution. Pale walls over a ground-floor arcade and a low tiled roof follow the older buildings of the campus.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[29.87,11.84],[30,-11.74],[-30.11,-11.77],[-30,11.75]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'd6c5a2', trim: 'c6b48f', roof: '99594a', base: 'b3a07d', glass: '38434a', door: '5a4634' },
  mat: { wall: 'stucco', trim: 'stone_sandstone', roof: 'tile_ceramic', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      grow: -2.6,
      h: 4.4,
      floors: 1,
      face: { style: 'modern', bay: 5, w: 3.4, h: 0.7, sillAt: 0.1, lights: [3,1] },
      base: { h: 0.3 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 4.4,
      h: 7.2,
      floors: 2,
      face: { style: 'modern', bay: 5, w: 2.6, h: 0.56, sillAt: 0.24, lights: [3,1], surround: 'none' },
      pilasters: { bay: 5, w: 0.7, d: 0.3, caps: false, slot: 'wall', color: 'd6c5a2', under: 0.35 },
      courses: true,
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 1.3 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edges: [0,1,2,3],
      depth: 0,
      y: -4.4,
      h: 4.45,
      open: 3.75,
      bay: 5,
      w: 3.7,
      thick: 0.55,
      head: 'segment',
      roof: 0,
      color: 'd6c5a2'
    },
    { t: 'door', mass: 0, edge: 1, w: 3, h: 3, surround: 'flat', lights: [3,1] },
    { t: 'door', mass: 0, edge: 3, w: 3, h: 3, surround: 'flat', lights: [3,1] },
    { t: 'steps', mass: 1, edge: 1, n: 2, w: 7, h: -4.1, out: 0.4 }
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
