// Malahide Castle: Malahide Castle, a grey stone castle north of Dublin with battlemented round towers at the corners, a taller central block and lattice-paned windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'malahide_castle',
  title: 'Malahide Castle',
  anchor: [-6.16456864,53.44496185],
  heading: -63.43494882,
  description: 'Malahide Castle, a grey stone castle north of Dublin with battlemented round towers at the corners, a taller central block and lattice-paned windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-19.03,-7.83],[-19.03,-4.65],[-18.47,-4.73],[-18.47,2.83],[-19.11,2.75],[-18.95,5.85],[-15.13,5.93],[-15.14,7.92],[-16.56,8.24],[-17.52,9.11],[-17.99,10.15],[-18.08,11.18],[-17.68,12.37],[-17.04,13.25],[-16.01,13.73],[-14.74,13.89],[-13.7,13.57],[-12.75,12.69],[-12.19,11.01],[-2.49,10.94],[-2.41,15.87],[2.12,15.79],[2.12,18.18],[6.1,18.18],[6.1,12.61],[3,12.77],[2.92,7.05],[6.34,7.13],[6.26,0.6],[12.38,7.28],[15.41,4.18],[16.44,4.66],[17.87,4.34],[18.75,3.3],[18.83,1.88],[17.95,0.92],[16.76,0.52],[15.72,0.84],[6.18,-9.5],[6.26,-12.12],[8.09,-12.44],[8.89,-13.24],[9.52,-14.35],[9.6,-15.39],[9.2,-16.57],[8.41,-17.37],[7.29,-18.01],[6.26,-18.09],[5.06,-17.69],[4.28,-16.9],[3.64,-15.78],[3.63,-14.99],[-12.98,-14.83],[-12.99,-15.62],[-13.39,-16.82],[-15.13,-18.33],[-16.33,-18.32],[-17.52,-17.93],[-18.32,-17.14],[-19.03,-14.98],[-18.64,-13.79],[-17.83,-13],[-16.17,-12.44],[-16.09,-7.91]]
    }
  ],
  parts: []
};

const design = {
  front: 19,
  tone: { wall: 'a7a193', trim: 'c4beae', roof: '5d6167', base: '8d8678', glass: '56646e', door: '8a3a2a' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: 3,
      face: { bay: 3.8, w: 1.6, h: 0.55, lights: [4,3], surround: 'hood', frame: 'e8e6df', trim: 'c4beae', glass: '56646e' },
      base: { h: 0.8 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.65, h: 0.85 } }
    },
    {
      of: { rect: [-7,-4,15,12,0] },
      h: 16.5,
      floors: [4,4,4,4.5],
      face: {
        bay: 3.8,
        w: 1.6,
        h: 0.55,
        lights: [4,3],
        surround: 'hood',
        frame: 'e8e6df',
        trim: 'c4beae',
        glass: '56646e',
        rows: { "0": 'blank', "1": 'blank', "2": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.65, h: 0.85 } }
    },
    {
      of: { rect: [1.5,11,8,8,0] },
      h: 13.4,
      floors: 3,
      face: { bay: 3.8, w: 1.6, h: 0.55, lights: [4,3], surround: 'hood', frame: 'e8e6df', trim: 'c4beae', glass: '56646e' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.65, h: 0.85 } }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-14.8,9.8],
      r: 3.9,
      n: 'round',
      h: 18,
      stages: [1,1,1],
      shrink: 1,
      belfry: false,
      face: { style: 'arched', bay: 3.4, w: 0.8, h: 0.5, surround: 'arch', trim: 'c4beae', frame: 'e8e6df', n: 1 },
      cornice: 'corbel',
      top: 'crenel',
      crenel: { w: 0.7, gap: 0.55, h: 0.8 },
      y: 0.02
    },
    {
      t: 'tower',
      at: [-15.8,-15.2],
      r: 3.7,
      n: 'round',
      h: 17,
      stages: [1,1,1],
      shrink: 1,
      belfry: false,
      face: { style: 'arched', bay: 3.4, w: 0.8, h: 0.5, surround: 'arch', trim: 'c4beae', frame: 'e8e6df', n: 1 },
      cornice: 'corbel',
      top: 'crenel',
      crenel: { w: 0.7, gap: 0.55, h: 0.8 },
      y: 0.02
    },
    {
      t: 'tower',
      at: [6.6,-14.3],
      r: 3.9,
      n: 'round',
      h: 17.5,
      stages: [1,1,1],
      shrink: 1,
      belfry: false,
      face: { style: 'arched', bay: 3.4, w: 0.8, h: 0.5, surround: 'arch', trim: 'c4beae', frame: 'e8e6df', n: 1 },
      cornice: 'corbel',
      top: 'crenel',
      crenel: { w: 0.7, gap: 0.55, h: 0.8 },
      y: 0.02
    },
    {
      t: 'tower',
      at: [16.3,2.4],
      r: 2.6,
      n: 'round',
      h: 13.5,
      stages: [1,1,1],
      shrink: 1,
      belfry: false,
      face: { style: 'arched', bay: 3.4, w: 0.8, h: 0.5, surround: 'arch', trim: 'c4beae', frame: 'e8e6df', n: 1 },
      cornice: 'corbel',
      top: 'crenel',
      crenel: { w: 0.7, gap: 0.55, h: 0.8 },
      y: 0.02
    },
    {
      t: 'tower',
      at: [-12,-7],
      w: 3,
      n: 8,
      y: 16,
      h: 5,
      stages: 1,
      belfry: false,
      top: 'crenel',
      crenel: { w: 0.55, gap: 0.4, h: 0.6 }
    },
    { t: 'window', mass: 0, edge: 19, u: 0.55, y: 3.8, w: 4.4, h: 2.8, lights: [6,3], head: 'flat' },
    { t: 'window', mass: 0, edge: 19, u: 0.55, y: 8, w: 4.4, h: 2.2, lights: [6,2], head: 'flat' },
    { t: 'door', mass: 0, edge: 19, u: 0.55, w: 1.7, h: 3, head: 'pointed' },
    { t: 'chimneys', at: [[-4,-10,19,1.8,0.9],[3,-1,18,1.8,0.9],[-11,2,19.5,1.6,0.9]], color: '8d8678' }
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
