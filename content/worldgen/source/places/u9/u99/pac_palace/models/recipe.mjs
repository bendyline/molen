// Pac Palace: The Pac Palace on Šv. Jono street in Vilnius, now the Polish embassy: two-storey wings under steep red tiled roofs with dormers round a courtyard, with a pale grey classical street front, carved panels between tall upper windows and an arched wooden door with flags.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pac_palace',
  title: 'Pac Palace',
  anchor: [25.28743541,54.68165553],
  heading: 71.56505118,
  description: 'The Pac Palace on Šv. Jono street in Vilnius, now the Polish embassy: two-storey wings under steep red tiled roofs with dormers round a courtyard, with a pale grey classical street front, carved panels between tall upper windows and an arched wooden door with flags.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e3dbc4', trim: 'efe9d8', roof: 'a9543c', base: '8d8a84', glass: '34404a', door: '5a321e', wall2: 'b9b8b0' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_granite', trim: 'plaster_lime', wall2: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[-30.05,-4.52],[-23.45,20.43],[-7.3,17.81],[-2.11,10.44],[-6.86,-4.25]] },
      h: 9.4,
      floors: [4.6,4.8],
      face: { bay: 3.4, w: 1.25, h: 0.55, lights: [2,3], surround: 'flat', trim: 'f0ebda', frame: 'f4f1e8' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    },
    {
      of: { ring: [[-7.3,17.81],[29.01,20.81],[30.37,11.81],[20.55,8.53],[-2.11,10.44]] },
      h: 9.4,
      floors: [4.6,4.8],
      face: { bay: 3.4, w: 1.25, h: 0.55, lights: [2,3], surround: 'flat', trim: 'f0ebda', frame: 'f4f1e8' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    },
    {
      of: { ring: [[30.37,11.81],[28.35,-4.52],[27.53,-20.62],[19.4,-20.78],[19.78,-12.11],[20.55,8.53]] },
      h: 9.4,
      floors: [4.6,4.8],
      face: { bay: 3.4, w: 1.25, h: 0.55, lights: [2,3], surround: 'flat', trim: 'f0ebda', frame: 'f4f1e8' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    },
    {
      of: { ring: [[19.4,-20.78],[9.84,-21.06],[9.41,-16.47],[3.85,-16.69],[-30.05,-4.52],[-6.86,-4.25],[19.78,-12.11]] },
      h: 9.4,
      floors: [4.6,4.8],
      face: { bay: 3.4, w: 1.25, h: 0.55, lights: [2,3], surround: 'flat', trim: 'f0ebda', frame: 'f4f1e8' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    }
  ],
  parts: [
    { t: 'box', at: [-26.87,0,7.98], size: [25.7,9.1,0.22], color: 'b9b8b0', deg: 75.18 },
    { t: 'box', at: [-27.04,4.55,8.03], size: [25.9,0.3,0.2], color: 'd6d4cc', deg: 75.18 },
    { t: 'box', at: [-27.09,9,8.04], size: [26,0.45,0.4], color: 'd6d4cc', deg: 75.18 },
    { t: 'box', at: [-30.26,0.3,-4.15], size: [0.55,8.6,0.18], color: 'cfcdc5', deg: 75.18, near: 1 },
    { t: 'box', at: [-28.65,0.3,1.94], size: [0.55,8.6,0.18], color: 'cfcdc5', deg: 75.18, near: 1 },
    { t: 'box', at: [-27.85,0.3,4.98], size: [0.55,8.6,0.18], color: 'cfcdc5', deg: 75.18, near: 1 },
    { t: 'box', at: [-26.24,0.3,11.07], size: [0.55,8.6,0.18], color: 'cfcdc5', deg: 75.18, near: 1 },
    { t: 'box', at: [-25.43,0.3,14.12], size: [0.55,8.6,0.18], color: 'cfcdc5', deg: 75.18, near: 1 },
    { t: 'box', at: [-23.82,0.3,20.21], size: [0.55,8.6,0.18], color: 'cfcdc5', deg: 75.18, near: 1 },
    { t: 'box', at: [-29.83,5.3,-2.61], size: [1.75,3,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-29.87,5.45,-2.6], size: [1.35,2.7,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-29.92,5.45,-2.59], size: [0.1,2.7,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-29.92,6.9,-2.59], size: [1.35,0.1,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-29.87,8.45,-2.6], size: [2,0.22,0.3], color: 'd6d4cc', deg: 75.18, near: 1 },
    { t: 'box', at: [-29.83,1.1,-2.61], size: [1.75,2.7,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-29.87,1.25,-2.6], size: [1.35,2.4,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-29.02,5.3,0.43], size: [1.75,3,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-29.07,5.45,0.44], size: [1.35,2.7,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-29.12,5.45,0.46], size: [0.1,2.7,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-29.12,6.9,0.46], size: [1.35,0.1,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-29.07,8.45,0.44], size: [2,0.22,0.3], color: 'd6d4cc', deg: 75.18, near: 1 },
    { t: 'box', at: [-29.02,1.1,0.43], size: [1.75,2.7,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-29.07,1.25,0.44], size: [1.35,2.4,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-28.21,5.3,3.48], size: [1.75,3,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-28.26,5.45,3.49], size: [1.35,2.7,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-28.31,5.45,3.5], size: [0.1,2.7,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-28.31,6.9,3.5], size: [1.35,0.1,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-28.26,8.45,3.49], size: [2,0.22,0.3], color: 'd6d4cc', deg: 75.18, near: 1 },
    { t: 'box', at: [-28.21,1.1,3.48], size: [1.75,2.7,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-28.26,1.25,3.49], size: [1.35,2.4,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-27.41,5.3,6.52], size: [1.75,3,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-27.46,5.45,6.53], size: [1.35,2.7,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-27.51,5.45,6.55], size: [0.1,2.7,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-27.51,6.9,6.55], size: [1.35,0.1,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-27.46,8.45,6.53], size: [2,0.22,0.3], color: 'd6d4cc', deg: 75.18, near: 1 },
    { t: 'box', at: [-26.6,5.3,9.57], size: [1.75,3,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-26.65,5.45,9.58], size: [1.35,2.7,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-26.7,5.45,9.59], size: [0.1,2.7,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-26.7,6.9,9.59], size: [1.35,0.1,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-26.65,8.45,9.58], size: [2,0.22,0.3], color: 'd6d4cc', deg: 75.18, near: 1 },
    { t: 'box', at: [-25.8,5.3,12.61], size: [1.75,3,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-25.85,5.45,12.62], size: [1.35,2.7,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-25.89,5.45,12.64], size: [0.1,2.7,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-25.89,6.9,12.64], size: [1.35,0.1,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-25.85,8.45,12.62], size: [2,0.22,0.3], color: 'd6d4cc', deg: 75.18, near: 1 },
    { t: 'box', at: [-25.8,1.1,12.61], size: [1.75,2.7,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-25.85,1.25,12.62], size: [1.35,2.4,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-24.99,5.3,15.66], size: [1.75,3,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-25.04,5.45,15.67], size: [1.35,2.7,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-25.09,5.45,15.68], size: [0.1,2.7,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-25.09,6.9,15.68], size: [1.35,0.1,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-25.04,8.45,15.67], size: [2,0.22,0.3], color: 'd6d4cc', deg: 75.18, near: 1 },
    { t: 'box', at: [-24.99,1.1,15.66], size: [1.75,2.7,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-25.04,1.25,15.67], size: [1.35,2.4,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-24.2,5.3,18.65], size: [1.75,3,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-24.25,5.45,18.67], size: [1.35,2.7,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-24.3,5.45,18.68], size: [0.1,2.7,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-24.3,6.9,18.68], size: [1.35,0.1,0.04], color: 'f4f1e8', deg: 75.18, near: 2 },
    { t: 'box', at: [-24.25,8.45,18.67], size: [2,0.22,0.3], color: 'd6d4cc', deg: 75.18, near: 1 },
    { t: 'box', at: [-24.2,1.1,18.65], size: [1.75,2.7,0.06], color: 'dcdad2', deg: 75.18, near: 1 },
    { t: 'box', at: [-24.25,1.25,18.67], size: [1.35,2.4,0.06], deg: 75.18, slot: 'glass' },
    { t: 'box', at: [-29.45,5.4,-1.06], size: [0.9,2.8,0.08], color: 'a8a69e', deg: 75.18, near: 1 },
    { t: 'box', at: [-27.85,5.4,4.98], size: [0.9,2.8,0.08], color: 'a8a69e', deg: 75.18, near: 1 },
    { t: 'box', at: [-26.24,5.4,11.07], size: [0.9,2.8,0.08], color: 'a8a69e', deg: 75.18, near: 1 },
    { t: 'box', at: [-24.61,5.4,17.21], size: [0.9,2.8,0.08], color: 'a8a69e', deg: 75.18, near: 1 },
    { t: 'box', at: [-27.04,0,8.03], size: [3.4,3.4,0.14], color: 'd6d4cc', deg: 75.18 },
    { t: 'box', at: [-27.14,0,8.05], size: [2.4,2.8,0.1], color: '5a321e', deg: 75.18 },
    { t: 'box', at: [-27.04,3.4,8.03], size: [2.4,0.6,0.18], color: 'd6d4cc', deg: 75.18 },
    { t: 'box', at: [-27.14,2.8,8.05], size: [1.8,0.55,0.1], color: '3a2418', deg: 75.18 },
    {
      t: 'rods',
      color: 'cccccc',
      lines: [
        [[-27.603855094924448,3.9,5.900185974428516],[-29.181731886865556,5.4,5.800418442464162],0.05],
        [[-26.478709802402168,3.9,10.153576133281675],[-27.800871755133667,5.4,11.020488182874855],0.05]
      ]
    },
    { t: 'box', at: [-28.91,4.7,5.83], size: [1.2,0.45,0.06], color: 'e8e6e2', deg: 75.18, near: 1 },
    { t: 'box', at: [-28.91,4.25,5.83], size: [1.2,0.45,0.06], color: 'c42c36', deg: 75.18, near: 1 },
    { t: 'box', at: [-27.58,4.7,10.86], size: [1.2,0.45,0.06], color: '2a4aa0', deg: 75.18, near: 1 },
    { t: 'box', at: [-27.58,4.25,10.86], size: [1.2,0.45,0.06], color: '2a4aa0', deg: 75.18, near: 1 },
    { t: 'dormers', mass: 0, edges: [0], bay: 3.6, w: 1.2, h: 1.3, in: 1.2, roof: 'gable', near: 1 },
    { t: 'dormers', mass: 1, edges: [0], bay: 4.2, w: 1.2, h: 1.3, in: 1.2, roof: 'gable', near: 1 },
    { t: 'dormers', mass: 2, edges: [0], bay: 4.6, w: 1.2, h: 1.3, in: 1.2, roof: 'gable', near: 1 },
    { t: 'dormers', mass: 1, edges: [3], bay: 3.6, w: 1.2, h: 1.3, in: 1.2, roof: 'gable', near: 1 },
    {
      t: 'chimneys',
      at: [[-20,6,16.5,1.2,0.8],[2,15,15.6,1.2,0.8],[25,2,15.6,0.8,1.2],[-4,-9,15.6,1.2,0.8]],
      color: 'd8d0bc'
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
