// Grosvenor Museum: The Grosvenor Museum on Grosvenor Street, Chester: a tall red-brick Victorian building of three storeys with stone mullioned windows and banding, shaped gables with finials, a polygonal corner turret with a lead cupola, an arched stone doorway and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grosvenor_museum',
  title: 'Grosvenor Museum',
  anchor: [-2.89213165,53.18723442],
  heading: 18.435,
  description: 'The Grosvenor Museum on Grosvenor Street, Chester: a tall red-brick Victorian building of three storeys with stone mullioned windows and banding, shaped gables with finials, a polygonal corner turret with a lead cupola, an arched stone doorway and tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-26.05,7.39],[-16.09,19.72],[-14.22,14.57],[-11.67,14.85],[-9.52,6.59],[-5.51,8.46],[7.11,-1.21],[10.96,4.66],[22.67,20.57],[29.63,15.42],[19.16,0.99],[16.73,2.18],[14.01,2.52],[11.58,-0.81],[15.03,-2.34],[5.75,-15.47],[3.83,-20.68],[-9.02,-10.55],[-10.72,-9.98],[-13.43,-14.17],[-14.96,-13.09],[-21.86,-19.66],[-29.27,6.76]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 21,
  tone: { wall: '9c5844', trim: 'c59a7c', roof: '6a6260', base: 'a87460', glass: '303c44', door: '3c2a22' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: [4.4,4.6,4],
      face: {
        style: 'victorian',
        bay: 3.3,
        w: 1.6,
        h: 0.66,
        lights: [2,3],
        head: 'flat',
        surround: 'flat',
        frame: 'e8e0d0',
        trim: 'c59a7c'
      },
      faces: { "21": 'blank' },
      base: { h: 1.1, out: 0.12 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 42, over: 0.2, maxGable: 17, gableColor: '9c5844' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 21, x: 4.6, y: 1.5, w: 1.8, h: 2.4, lights: [2,2], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 7.9, y: 1.5, w: 1.8, h: 2.4, lights: [2,2], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 11.2, y: 1.5, w: 1.8, h: 2.4, lights: [2,2], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 17.8, y: 1.5, w: 1.8, h: 2.4, lights: [2,2], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 21.1, y: 1.5, w: 1.8, h: 2.4, lights: [2,2], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 4.6, y: 5.3, w: 1.8, h: 3, lights: [2,3], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 4.6, y: 9.7, w: 1.6, h: 2.5, lights: [2,2], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 7.9, y: 5.3, w: 1.8, h: 3, lights: [2,3], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 7.9, y: 9.7, w: 1.6, h: 2.5, lights: [2,2], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 11.2, y: 5.3, w: 1.8, h: 3, lights: [2,3], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 11.2, y: 9.7, w: 1.6, h: 2.5, lights: [2,2], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 14.5, y: 5.3, w: 1.8, h: 3, lights: [2,3], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 14.5, y: 9.7, w: 1.6, h: 2.5, lights: [2,2], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 17.8, y: 5.3, w: 1.8, h: 3, lights: [2,3], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 17.8, y: 9.7, w: 1.6, h: 2.5, lights: [2,2], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 21.1, y: 5.3, w: 1.8, h: 3, lights: [2,3], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 21.1, y: 9.7, w: 1.6, h: 2.5, lights: [2,2], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 24.4, y: 5.3, w: 1.8, h: 3, lights: [2,3], head: 'flat', color: 'e0d0b8' },
    { t: 'window', mass: 0, edge: 21, x: 24.4, y: 9.7, w: 1.6, h: 2.5, lights: [2,2], head: 'flat', color: 'e0d0b8' },
    { t: 'bands', mass: 0, edges: [21], ys: [4.45,6.9,9,11.3], h: 0.24, out: 0.1, color: 'c59a7c' },
    { t: 'portal', mass: 0, edge: 21, x: 14.5, w: 3.4, h: 4.7, d: 0.5, doorW: 1.9, doorH: 3.2, rise: 1.3 },
    { t: 'bay', mass: 0, edge: 21, x: 25, w: 3, depth: 0.8, h: 4.4, y: 4.4, shape: 'box', roof: 'flat' },
    {
      t: 'front',
      mass: 0,
      edge: 21,
      x: 9.5,
      w: 7.4,
      shape: 'dutch',
      h: 5.4,
      thick: 0.6,
      finial: 'ball',
      holes: [{"x":-1.1,"y":0.8,"w":1.2,"h":1.9,"head":"flat"},{"x":1.1,"y":0.8,"w":1.2,"h":1.9,"head":"flat"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 21,
      x: 21.1,
      w: 6,
      shape: 'dutch',
      h: 4.6,
      thick: 0.6,
      finial: 'ball',
      holes: [{"x":0,"y":0.8,"w":1.6,"h":1.8,"head":"round"}]
    },
    {
      t: 'turned',
      at: [-22.5,-19.2],
      n: 8,
      layers: [[3.4,0.5],[4.8,2.1],[14.8,2.1],[15,2.4],[15.3,2.1]],
      color: 'a0604a'
    },
    { t: 'turned', at: [-22.5,-19.2], n: 8, layers: [[4.7,2.25],[5.05,2.25]], color: 'c59a7c' },
    { t: 'turned', at: [-22.5,-19.2], n: 8, layers: [[9,2.25],[9.35,2.25]], color: 'c59a7c' },
    {
      t: 'turned',
      at: [-22.5,-19.2],
      n: 8,
      layers: [[15.3,2.05],[16.2,1.85],[17.4,0.8],[17.9,0.7],[18.6,0.5],[19.4,0.06]],
      color: '7d8a86'
    },
    { t: 'box', at: [-24.55,5.9,-19.75], size: [0.12,2.2,0.9], color: '303c44', slot: 'glass', deg: -15 },
    { t: 'box', at: [-23.95,5.9,-20.65], size: [0.12,2.2,0.9], color: '303c44', slot: 'glass', deg: 30 },
    { t: 'box', at: [-23.95,5.9,-17.75], size: [0.12,2.2,0.9], color: '303c44', slot: 'glass', deg: -60 },
    { t: 'box', at: [-24.55,10.2,-19.75], size: [0.12,2.2,0.9], color: '303c44', slot: 'glass', deg: -15 },
    { t: 'box', at: [-23.95,10.2,-20.65], size: [0.12,2.2,0.9], color: '303c44', slot: 'glass', deg: 30 },
    { t: 'box', at: [-23.95,10.2,-17.75], size: [0.12,2.2,0.9], color: '303c44', slot: 'glass', deg: -60 },
    {
      t: 'chimneys',
      at: [[-20,-12,21,1,2.2],[-22.5,-1,21,1,2.2],[-17,10,19.5,1,1.8],[2,-12,20,2,1],[22,12,20,1,2]],
      pots: true,
      color: '98503c'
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
