// Iglesia de Santa Bárbara (Santa Rosalía): The iron church of Santa Rosalía: a white panelled gabled nave with low side aisles, paired pointed windows round a tall dark door and a small bellcote with a red spire on the front gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'iglesia_de_santa_barbara_santa_rosalia',
  title: 'Iglesia de Santa Bárbara (Santa Rosalía)',
  anchor: [-112.2685696,27.3371074],
  heading: 0.530133,
  description: 'The iron church of Santa Rosalía: a white panelled gabled nave with low side aisles, paired pointed windows round a tall dark door and a small bellcote with a red spire on the front gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e4e6e4', trim: '7e3a32', roof: '8e5348', base: 'b9b4aa', glass: '3a3f5a', door: '2c2420' },
  mat: { wall: 'metal_painted', roof: 'metal_painted', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-11,5.6],[11,5.6],[11,-5.6],[-11,-5.6]] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 3.4, w: 1.2, h: 0.5, sillAt: 0.3, surround: 'none', trim: 'f4f4f2', frame: 'f4f4f2' },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 0, pitch: 28, over: 0.55 }
    },
    {
      of: { ring: [[-10.7,8.6],[11,8.6],[11,5.4],[-10.7,5.4]] },
      h: 3.8,
      floors: 1,
      face: { style: 'gothic', bay: 3.6, w: 1.1, h: 0.62, surround: 'none', frame: 'f4f4f2' },
      faces: { "3": 'blank' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 90, pitch: 17, over: 0.3 },
      y: 0.02
    },
    {
      of: { ring: [[-10.7,-5.4],[11,-5.4],[11,-8.6],[-10.7,-8.6]] },
      h: 3.8,
      floors: 1,
      face: { style: 'gothic', bay: 3.6, w: 1.1, h: 0.62, surround: 'none', frame: 'f4f4f2' },
      faces: { "3": 'blank' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 270, pitch: 17, over: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 3, w: 1.3, h: 3, head: 'pointed', color: '2c2420' },
    { t: 'door', mass: 2, edge: 3, w: 1.3, h: 3, head: 'pointed', color: '2c2420' },
    { t: 'door', edge: 3, w: 2.3, h: 4.2, head: 'flat', surround: 'flat' },
    { t: 'window', edge: 3, x: 1.4499999999999995, y: 2, w: 0.95, h: 2.3, head: 'pointed', trim: 'f4f4f2' },
    { t: 'window', edge: 3, x: 2.55, y: 2, w: 0.95, h: 2.3, head: 'pointed', trim: 'f4f4f2' },
    { t: 'window', edge: 3, x: 8.649999999999999, y: 2, w: 0.95, h: 2.3, head: 'pointed', trim: 'f4f4f2' },
    { t: 'window', edge: 3, x: 9.75, y: 2, w: 0.95, h: 2.3, head: 'pointed', trim: 'f4f4f2' },
    { t: 'window', edge: 3, x: 4.85, y: 6.1, w: 0.65, h: 1.6, head: 'pointed' },
    { t: 'window', edge: 3, x: 5.6, y: 6.1, w: 0.65, h: 1.6, head: 'pointed' },
    { t: 'window', edge: 3, x: 6.35, y: 6.1, w: 0.65, h: 1.6, head: 'pointed' },
    { t: 'rose', edge: 3, y: 8.7, r: 0.4 },
    { t: 'box', at: [-11.03,0,-5.57], size: [0.14,6.8,0.22], slot: 'trim', color: 'c8cac8' },
    { t: 'box', at: [-11.03,0,5.57], size: [0.14,6.8,0.22], slot: 'trim', color: 'c8cac8' },
    { t: 'box', at: [-10.3,8.8,0], size: [2.1,1.9,2.1], slot: 'wall' },
    {
      t: 'rods',
      color: 'e4e6e4',
      lines: [
        [[-11.15,10.7,-0.85],[-11.15,12.6,-0.85],0.11],
        [[-9.450000000000001,10.7,-0.85],[-9.450000000000001,12.6,-0.85],0.11],
        [[-9.450000000000001,10.7,0.85],[-9.450000000000001,12.6,0.85],0.11],
        [[-11.15,10.7,0.85],[-11.15,12.6,0.85],0.11]
      ]
    },
    { t: 'box', at: [-10.3,12.6,0], size: [2.2,0.3,2.2], slot: 'trim', color: 'e4e6e4' },
    {
      t: 'turned',
      at: [-10.3,0],
      n: 4,
      deg: 45,
      slot: 'roof',
      color: '9c3b30',
      layers: [[12.9,1.45],[13.4,0.95],[16.2,0.05]]
    },
    { t: 'finial', at: [-10.3,16.1,0], h: 1.3, kind: 'cross', color: 'd8d8d8' },
    { t: 'steps', edge: 3, n: 4, w: 9, h: 0.5, out: 1.6 }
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
