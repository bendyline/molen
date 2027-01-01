// Bradford Cathedral: Bradford Cathedral: a church of golden-brown sandstone with a square battlemented west tower carrying four tall pinnacles, a slate-roofed nave with low aisles, and the 1960s east end with a square lantern over the crossing and chapels.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bradford_cathedral',
  title: 'Bradford Cathedral',
  anchor: [-1.7477064,53.79542769],
  heading: 70.64100582,
  description: 'Bradford Cathedral: a church of golden-brown sandstone with a square battlemented west tower carrying four tall pinnacles, a slate-roofed nave with low aisles, and the 1960s east end with a square lantern over the crossing and chapels.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23.8,
    z: -38.7,
    step: 6,
    nx: 10,
    h: [3.2,3,2.7,2.5,2.2,1.9,1.8,1.6,1.5,1.4,2.8,2.6,2.4,2.1,1.8,1.5,1.3,1.1,1,0.8,2.4,2.2,2,1.7,1.4,1.1,0.9,0.7,0.4,0.3,2.1,1.9,1.7,1.4,1.1,0.8,0.5,0.2,0,-0.2,1.8,1.6,1.3,1,0.7,0.4,0.1,-0.2,-0.5,-0.7,1.5,1.3,1.1,0.7,0.4,0.1,-0.3,-0.7,-1,-1.2,1.2,1,0.8,0.4,0.1,-0.2,-0.6,-1,-1.4,-1.7,0.8,0.7,0.4,0.2,-0.2,-0.5,-0.9,-1.3,-1.8,-2.2,0.4,0.2,0.1,-0.2,-0.5,-0.8,-1.2,-1.7,-2.2,-2.7,-0.1,-0.2,-0.3,-0.6,-0.9,-1.2,-1.6,-2,-2.5,-3,-0.9,-0.9,-1,-1.1,-1.3,-1.7,-2.1,-2.5,-2.9,-3.4,-1.7,-1.7,-1.8,-1.9,-2.1,-2.3,-2.6,-3,-3.5,-4,-2.8,-2.7,-2.7,-2.8,-2.9,-3.1,-3.4,-3.7,-4.2,-4.7,-3.9,-3.8,-3.8,-3.8,-3.9,-4,-4.2,-4.5,-5,-5.4,-5.2,-5.1,-5,-5,-5.1,-5.2,-5.3,-5.6,-5.9,-6.2]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a89270', trim: 'bca884', roof: '50555c', base: '87755c', glass: '343c44', door: '4a3422' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.4,7,9.4,27,0] },
      h: 11,
      floors: [6.4,4.6],
      face: { style: 'gothic', bay: 4.2, w: 1.8, h: 0.55, sillAt: 0.22, frame: 'bca884', trim: 'bca884', rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.2, gableColor: 'a89270', verge: 'coped' }
    },
    {
      of: { rect: [-7,7,5.8,24,0] },
      y: 0.02,
      h: 6.2,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 2.2, h: 0.62, sillAt: 0.22, frame: 'bca884', trim: 'bca884' },
      cornice: 'corbel',
      roof: { type: 'shed', down: 180, pitch: 20 }
    },
    {
      of: { rect: [7.8,7,5.8,24,0] },
      y: 0.02,
      h: 6.2,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 2.2, h: 0.62, sillAt: 0.22, frame: 'bca884', trim: 'bca884' },
      cornice: 'corbel',
      roof: { type: 'shed', down: 0, pitch: 20 }
    },
    {
      of: { rect: [-0.4,-13.6,31,9.6,0] },
      y: 0.02,
      h: 10,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 2.2, h: 0.7, sillAt: 0.22, frame: 'bca884', trim: 'bca884' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.2, gableColor: 'a89270', verge: 'coped' }
    },
    {
      of: { rect: [-1.2,-26,17,17,0] },
      y: 0.02,
      h: 11.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.7, h: 0.66, sillAt: 0.22, frame: 'bca884', trim: 'bca884' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-0.6,-13.6,10,10,0] },
      y: 10,
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 2.4, w: 0.9, h: 0.5, sillAt: 0.3, frame: 'bca884' },
      base: false,
      cornice: 'band',
      roof: { type: 'pyramid', rise: 3, over: 0.2 }
    },
    {
      of: { rect: [-12.4,29.2,14,10.4,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 2, h: 0.62, frame: 'bca884' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [12,29.2,13.6,10.4,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 2, h: 0.62, frame: 'bca884' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.2,25.4],
      w: 9.8,
      h: 27,
      stages: [1.2,1.1,1],
      belfry: { n: 2, w: 1.5, h: 0.66, head: 'pointed' },
      clock: { r: 0.9 },
      buttress: true,
      crenel: true,
      pinnacles: true,
      top: 'crenel'
    },
    { t: 'box', at: [-4.4,27,21.2], size: [0.8,3.4,0.8], color: 'bca884' },
    { t: 'turned', at: [-4.4,21.2], layers: [[30.4,0.6],[33,0.04]], color: 'bca884', n: 4 },
    { t: 'box', at: [4.8,27,21.2], size: [0.8,3.4,0.8], color: 'bca884' },
    { t: 'turned', at: [4.8,21.2], layers: [[30.4,0.6],[33,0.04]], color: 'bca884', n: 4 },
    { t: 'box', at: [-4.4,27,29.6], size: [0.8,3.4,0.8], color: 'bca884' },
    { t: 'turned', at: [-4.4,29.6], layers: [[30.4,0.6],[33,0.04]], color: 'bca884', n: 4 },
    { t: 'box', at: [4.8,27,29.6], size: [0.8,3.4,0.8], color: 'bca884' },
    { t: 'turned', at: [4.8,29.6], layers: [[30.4,0.6],[33,0.04]], color: 'bca884', n: 4 },
    { t: 'flag', at: [0.2,25.4], y: 27, h: 7 },
    { t: 'bay', mass: 7, edge: 1, u: 0.5, w: 4.4, depth: 1.8, h: 7.6, shape: 'cant', floors: 2, roof: 'flat' },
    { t: 'window', mass: 4, edge: 2, y: 3, w: 5, h: 7, head: 'pointed' },
    { t: 'box', at: [9.2,0,-33.4], size: [2.6,16,2.6], color: 'a89270' },
    { t: 'finial', at: [9.2,-33.4], y: 16, kind: 'cross', h: 1.4 },
    { t: 'finial', at: [-0.6,-13.6], y: 21, kind: 'cross', h: 2.4 },
    { t: 'door', mass: 7, edge: 0, w: 2, h: 3.2, head: 'pointed', surround: 'arch', steps: 2 }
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
