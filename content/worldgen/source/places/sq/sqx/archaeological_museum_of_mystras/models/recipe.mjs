// Archaeological Museum of Mystras: The museum in the Metropolis court of Mystras: two-storey rubble stone buildings under low red tiled roofs behind a stone courtyard wall with a round-arched gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_mystras',
  title: 'Archaeological Museum of Mystras',
  anchor: [22.36880448,37.076047],
  heading: 45,
  description: 'The museum in the Metropolis court of Mystras: two-storey rubble stone buildings under low red tiled roofs behind a stone courtyard wall with a round-arched gate.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.2,
    z: -13,
    step: 6,
    nx: 8,
    h: [-2.5,-2.7,-2.9,-3.1,-3.5,-3.8,-4.2,-4.9,-0.8,-1.1,-1.3,-1.6,-2,-2.3,-2.7,-3.1,0.8,0.6,0.3,0,-0.5,-0.9,-1.2,-1.6,2.5,2.3,1.9,1.5,1.1,0.8,0.5,0.1,4.2,3.9,3.6,3.2,2.9,2.6,2.2,1.7,6,5.7,5.3,5.1,4.8,4.5,4,3.5]
  }
};

const design = {
  front: 3,
  tone: { wall: '9a8b74', trim: 'b89a7a', roof: 'a85c42', base: '857865', glass: '2c2a28', door: '4a3424' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [6.1499999999999995,-0.050000000000000266,9.9,14.3,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'romanesque', bay: 3.4, w: 0.8, h: 0.4, sillAt: 0.36, frame: '5a4a3c', trim: 'b89a7a', glass: '2c2a28' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, dir: 90, over: 0.45 }
    },
    {
      of: { rect: [-5.1,0.95,13,9.7,0] },
      h: 6,
      floors: 2,
      face: { style: 'romanesque', bay: 3.4, w: 0.8, h: 0.4, sillAt: 0.36, frame: '5a4a3c', trim: 'b89a7a', glass: '2c2a28' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, dir: 0, over: 0.45 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 3, w: 1.4, h: 2.4, head: 'round' },
    { t: 'wall', path: [[-16.5,-9],[-16.5,-1.6]], h: 3.6, thick: 0.7 },
    { t: 'wall', path: [[-16.5,1.6],[-16.5,9]], h: 3.6, thick: 0.7 },
    {
      t: 'gate',
      at: [-16.5,0],
      deg: 90,
      w: 3.4,
      h: 4.4,
      thick: 0.9,
      arches: [{"w":1.7,"h":2.9,"head":"round"}],
      crenel: false
    },
    { t: 'wall', path: [[-16.5,9],[-5,9.6]], h: 2.6, thick: 0.6 }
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
