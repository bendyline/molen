// Berlin Mosque: The mosque of Berlin-Wilmersdorf, a white Mughal-style prayer house with a pointed entrance arch in a green frame, pointed battlements, small domed turrets, a gray-blue onion dome, two tall white minarets and the battlemented house beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'berlin_mosque',
  title: 'Berlin Mosque',
  anchor: [13.3115342,52.487509],
  heading: 108,
  description: 'The mosque of Berlin-Wilmersdorf, a white Mughal-style prayer house with a pointed entrance arch in a green frame, pointed battlements, small domed turrets, a gray-blue onion dome, two tall white minarets and the battlemented house beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'e8e5da', wall2: 'e2dac2', trim: 'f3f1ea', roof: '8f9498', base: 'b9b4a8', glass: '34393e', door: '2f6150' },
  mat: { wall: 'plaster_lime', wall2: 'plaster_lime', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,-0.3,16,14.6,0] },
      h: 10.4,
      floors: [10.4],
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.45, gap: 0.35, h: 0.65, style: 'pointed' } }
    },
    {
      of: { rect: [0,0,11.6,11.4,0] },
      y: 10.4,
      h: 3.4,
      floors: 1,
      face: { style: 'gothic', bay: 1.9, w: 0.6, h: 0.6, lights: [1,2] },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.45, gap: 0.35, h: 0.65, style: 'pointed' } }
    },
    {
      of: { circle: [0,0,5.1,8,22.5] },
      y: 13.8,
      h: 3,
      floors: 1,
      face: { style: 'gothic', bay: 2, w: 0.8, h: 0.66, n: 1, edge: 0.2 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.2, crenel: { w: 0.35, gap: 0.3, h: 0.5, style: 'pointed' } }
    },
    {
      of: { rect: [-20.3,3.8,10.8,8.4,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.45, gap: 0.35, h: 0.65, style: 'pointed' } }
    },
    {
      of: { rect: [7,21.3,18,12.4,0] },
      h: 8.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.2, h: 0.55, surround: 'none' },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.45, gap: 0.35, h: 0.65, style: 'pointed' } }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0,0],
      y: 16.8,
      r: 4.7,
      drum: 0,
      rise: 7.6,
      shape: 'onion',
      n: 12,
      dome: '838e98',
      roofSlot: 'metal',
      wins: 0,
      finialH: 2.6,
      ribs: 16,
      ribColor: '737e88'
    },
    {
      t: 'turned',
      near: 1,
      at: [-5.2,-5.2],
      color: 'e8e5da',
      layers: [[13.8,0.7124999999999999],[15.32,0.7124999999999999],[15.415000000000001,0.95],[15.700000000000001,0.95],[15.795,0.6649999999999999],[16.84,0.6649999999999999],[17.03,0.9025]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-5.2,-5.2],
      color: '838e98',
      slot: 'metal',
      layers: [[17.03,0.76],[17.505,0.9025],[18.075,0.57],[18.55,0.11399999999999999],[19.405,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.2,-5.2],
      color: 'e8e5da',
      layers: [[13.8,0.7124999999999999],[15.32,0.7124999999999999],[15.415000000000001,0.95],[15.700000000000001,0.95],[15.795,0.6649999999999999],[16.84,0.6649999999999999],[17.03,0.9025]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.2,-5.2],
      color: '838e98',
      slot: 'metal',
      layers: [[17.03,0.76],[17.505,0.9025],[18.075,0.57],[18.55,0.11399999999999999],[19.405,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-5.2,5.2],
      color: 'e8e5da',
      layers: [[13.8,0.7124999999999999],[15.32,0.7124999999999999],[15.415000000000001,0.95],[15.700000000000001,0.95],[15.795,0.6649999999999999],[16.84,0.6649999999999999],[17.03,0.9025]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-5.2,5.2],
      color: '838e98',
      slot: 'metal',
      layers: [[17.03,0.76],[17.505,0.9025],[18.075,0.57],[18.55,0.11399999999999999],[19.405,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.2,5.2],
      color: 'e8e5da',
      layers: [[13.8,0.7124999999999999],[15.32,0.7124999999999999],[15.415000000000001,0.95],[15.700000000000001,0.95],[15.795,0.6649999999999999],[16.84,0.6649999999999999],[17.03,0.9025]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.2,5.2],
      color: '838e98',
      slot: 'metal',
      layers: [[17.03,0.76],[17.505,0.9025],[18.075,0.57],[18.55,0.11399999999999999],[19.405,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-7.6,-7.1],
      color: 'e8e5da',
      layers: [[10.4,0.6375],[11.76,0.6375],[11.845,0.85],[12.1,0.85],[12.185,0.595],[13.120000000000001,0.595],[13.29,0.8075]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-7.6,-7.1],
      color: '838e98',
      slot: 'metal',
      layers: [[13.29,0.68],[13.715,0.8075],[14.225,0.51],[14.65,0.102],[15.415000000000001,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.6,-7.1],
      color: 'e8e5da',
      layers: [[10.4,0.6375],[11.76,0.6375],[11.845,0.85],[12.1,0.85],[12.185,0.595],[13.120000000000001,0.595],[13.29,0.8075]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.6,-7.1],
      color: '838e98',
      slot: 'metal',
      layers: [[13.29,0.68],[13.715,0.8075],[14.225,0.51],[14.65,0.102],[15.415000000000001,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-7.6,6.6],
      color: 'e8e5da',
      layers: [[10.4,0.6375],[11.76,0.6375],[11.845,0.85],[12.1,0.85],[12.185,0.595],[13.120000000000001,0.595],[13.29,0.8075]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-7.6,6.6],
      color: '838e98',
      slot: 'metal',
      layers: [[13.29,0.68],[13.715,0.8075],[14.225,0.51],[14.65,0.102],[15.415000000000001,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.6,6.6],
      color: 'e8e5da',
      layers: [[10.4,0.6375],[11.76,0.6375],[11.845,0.85],[12.1,0.85],[12.185,0.595],[13.120000000000001,0.595],[13.29,0.8075]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.6,6.6],
      color: '838e98',
      slot: 'metal',
      layers: [[13.29,0.68],[13.715,0.8075],[14.225,0.51],[14.65,0.102],[15.415000000000001,0.04]]
    },
    { t: 'relief', near: 1, mass: 0, edge: 2, w: 7.4, y: 0, h: 10.2, d: 0.2, color: 'e8e5da' },
    { t: 'relief', near: 1, mass: 0, edge: 2, w: 6.6, y: 0, h: 9.4, d: 0.26, color: '4f8a70' },
    { t: 'relief', near: 1, mass: 0, edge: 2, w: 5.9, y: 0, h: 8.9, d: 0.32, color: 'e8e5da' },
    {
      t: 'sheet',
      near: 1,
      color: 'a9bfaa',
      slot: 'trim',
      faces: [
        [[-2.4,0,-7.98],[-2.4,5.16,-7.98],[-1.92,6.456,-7.98],[-0.864,7.176,-7.98],[0,7.8,-7.98],[0.864,7.176,-7.98],[1.92,6.456,-7.98],[2.4,5.16,-7.98],[2.4,0,-7.98]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      color: 'dcdccf',
      slot: 'trim',
      faces: [
        [[-2,0,-8.02],[-2,4.8999999999999995,-8.02],[-1.6,5.9799999999999995,-8.02],[-0.72,6.579999999999999,-8.02],[0,7.1,-8.02],[0.72,6.579999999999999,-8.02],[1.6,5.9799999999999995,-8.02],[2,4.8999999999999995,-8.02],[2,0,-8.02]]
      ]
    },
    { t: 'door', near: 1, at: [0,-8.06], deg: 180, w: 1.5, h: 3.3, head: 'pointed', surround: 'arch', color: '2f6150' },
    {
      t: 'window',
      near: 1,
      at: [-1.35,-8.06],
      deg: 180,
      w: 0.8,
      y: 0.6,
      h: 2.3,
      head: 'pointed',
      glass: '1c2a24',
      surround: 'arch'
    },
    {
      t: 'window',
      near: 1,
      at: [1.35,-8.06],
      deg: 180,
      w: 0.8,
      y: 0.6,
      h: 2.3,
      head: 'pointed',
      glass: '1c2a24',
      surround: 'arch'
    },
    {
      t: 'window',
      near: 1,
      mass: 0,
      edge: 2,
      x: 2.4000000000000004,
      w: 1,
      y: 1.2,
      h: 1.8,
      head: 'pointed',
      surround: 'hood'
    },
    {
      t: 'window',
      near: 1,
      mass: 0,
      edge: 2,
      x: 2.4000000000000004,
      w: 0.8,
      y: 5.6,
      h: 1.6,
      head: 'pointed',
      surround: 'arch'
    },
    { t: 'window', near: 1, mass: 0, edge: 2, x: 13.6, w: 1, y: 1.2, h: 1.8, head: 'pointed', surround: 'hood' },
    { t: 'window', near: 1, mass: 0, edge: 2, x: 13.6, w: 0.8, y: 5.6, h: 1.6, head: 'pointed', surround: 'arch' },
    {
      t: 'window',
      near: 1,
      mass: 0,
      edge: 1,
      u: 0.5,
      w: 2,
      y: 2,
      h: 5,
      head: 'pointed',
      lights: [3,4],
      surround: 'arch'
    },
    {
      t: 'window',
      near: 1,
      mass: 0,
      edge: 3,
      u: 0.5,
      w: 2,
      y: 2,
      h: 5,
      head: 'pointed',
      lights: [3,4],
      surround: 'arch'
    },
    {
      t: 'window',
      near: 1,
      mass: 0,
      edge: 0,
      u: 0.5,
      w: 2,
      y: 2,
      h: 5,
      head: 'pointed',
      lights: [3,4],
      surround: 'arch'
    },
    { t: 'window', near: 1, mass: 0, edge: 1, u: 0.2, w: 1.2, y: 2, h: 3.6, head: 'pointed', surround: 'arch' },
    { t: 'window', near: 1, mass: 0, edge: 1, u: 0.8, w: 1.2, y: 2, h: 3.6, head: 'pointed', surround: 'arch' },
    { t: 'window', near: 1, mass: 0, edge: 3, u: 0.2, w: 1.2, y: 2, h: 3.6, head: 'pointed', surround: 'arch' },
    { t: 'window', near: 1, mass: 0, edge: 3, u: 0.8, w: 1.2, y: 2, h: 3.6, head: 'pointed', surround: 'arch' },
    { t: 'window', near: 1, mass: 0, edge: 0, u: 0.2, w: 1.2, y: 2, h: 3.6, head: 'pointed', surround: 'arch' },
    { t: 'window', near: 1, mass: 0, edge: 0, u: 0.8, w: 1.2, y: 2, h: 3.6, head: 'pointed', surround: 'arch' },
    { t: 'bands', near: 1, mass: 0, ys: [9], h: 0.25, out: 0.15 },
    {
      t: 'turned',
      at: [15.7,-4.4],
      color: 'e8e5da',
      layers: [[0,1.75],[2,1.7],[2.2,1.35],[12,1.15],[12.2,1.7],[12.8,1.7],[13,1.1],[22,0.98],[22.3,1.65],[23,1.65]]
    },
    {
      t: 'turned',
      near: 1,
      at: [15.7,-4.4],
      color: 'e8e5da',
      layers: [[23,0.75],[25.8,0.75],[26,1.4],[26.4,1.4],[26.5,0.9]]
    },
    { t: 'column', near: 1, at: [16.75,-4.4], y: 23, h: 2.8, r: 0.14, order: 'doric', color: 'e8e5da' },
    {
      t: 'column',
      near: 1,
      at: [16.442462120245875,-3.6575378797541256],
      y: 23,
      h: 2.8,
      r: 0.14,
      order: 'doric',
      color: 'e8e5da'
    },
    { t: 'column', near: 1, at: [15.7,-3.3500000000000005], y: 23, h: 2.8, r: 0.14, order: 'doric', color: 'e8e5da' },
    {
      t: 'column',
      near: 1,
      at: [14.957537879754124,-3.657537879754125],
      y: 23,
      h: 2.8,
      r: 0.14,
      order: 'doric',
      color: 'e8e5da'
    },
    { t: 'column', near: 1, at: [14.649999999999999,-4.4], y: 23, h: 2.8, r: 0.14, order: 'doric', color: 'e8e5da' },
    {
      t: 'column',
      near: 1,
      at: [14.957537879754124,-5.142462120245876],
      y: 23,
      h: 2.8,
      r: 0.14,
      order: 'doric',
      color: 'e8e5da'
    },
    { t: 'column', near: 1, at: [15.7,-5.45], y: 23, h: 2.8, r: 0.14, order: 'doric', color: 'e8e5da' },
    {
      t: 'column',
      near: 1,
      at: [16.442462120245875,-5.142462120245876],
      y: 23,
      h: 2.8,
      r: 0.14,
      order: 'doric',
      color: 'e8e5da'
    },
    { t: 'box', near: 2, at: [17.25,23,-4.4], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [16.796015510839148,23,-3.303984489160852], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [15.7,23,-2.8500000000000005], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [14.603984489160851,23,-3.3039844891608516], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [14.149999999999999,23,-4.4], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [14.603984489160851,23,-5.496015510839149], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [15.7,23,-5.95], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [16.796015510839148,23,-5.4960155108391495], size: [0.3,0.9,0.3], color: 'e8e5da' },
    {
      t: 'turned',
      at: [15.7,-4.4],
      color: '838e98',
      slot: 'metal',
      layers: [[26.5,1],[27.2,1.3],[28,1.1],[28.8,0.5],[29.4,0.12],[31,0.05]]
    },
    { t: 'finial', near: 1, at: [15.7,-4.4], y: 30.8, kind: 'ball', h: 1, color: '55606a' },
    {
      t: 'turned',
      at: [-15.2,-4.1],
      color: 'e8e5da',
      layers: [[0,1.75],[2,1.7],[2.2,1.35],[12,1.15],[12.2,1.7],[12.8,1.7],[13,1.1],[22,0.98],[22.3,1.65],[23,1.65]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-15.2,-4.1],
      color: 'e8e5da',
      layers: [[23,0.75],[25.8,0.75],[26,1.4],[26.4,1.4],[26.5,0.9]]
    },
    { t: 'column', near: 1, at: [-14.149999999999999,-4.1], y: 23, h: 2.8, r: 0.14, order: 'doric', color: 'e8e5da' },
    {
      t: 'column',
      near: 1,
      at: [-14.457537879754124,-3.357537879754125],
      y: 23,
      h: 2.8,
      r: 0.14,
      order: 'doric',
      color: 'e8e5da'
    },
    { t: 'column', near: 1, at: [-15.2,-3.05], y: 23, h: 2.8, r: 0.14, order: 'doric', color: 'e8e5da' },
    {
      t: 'column',
      near: 1,
      at: [-15.942462120245875,-3.3575378797541244],
      y: 23,
      h: 2.8,
      r: 0.14,
      order: 'doric',
      color: 'e8e5da'
    },
    { t: 'column', near: 1, at: [-16.25,-4.1], y: 23, h: 2.8, r: 0.14, order: 'doric', color: 'e8e5da' },
    {
      t: 'column',
      near: 1,
      at: [-15.942462120245875,-4.842462120245875],
      y: 23,
      h: 2.8,
      r: 0.14,
      order: 'doric',
      color: 'e8e5da'
    },
    { t: 'column', near: 1, at: [-15.2,-5.1499999999999995], y: 23, h: 2.8, r: 0.14, order: 'doric', color: 'e8e5da' },
    {
      t: 'column',
      near: 1,
      at: [-14.457537879754124,-4.842462120245875],
      y: 23,
      h: 2.8,
      r: 0.14,
      order: 'doric',
      color: 'e8e5da'
    },
    { t: 'box', near: 2, at: [-13.649999999999999,23,-4.1], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [-14.103984489160851,23,-3.0039844891608514], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [-15.2,23,-2.55], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [-16.296015510839148,23,-3.003984489160851], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [-16.75,23,-4.1], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [-16.296015510839148,23,-5.196015510839148], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [-15.2,23,-5.6499999999999995], size: [0.3,0.9,0.3], color: 'e8e5da' },
    { t: 'box', near: 2, at: [-14.103984489160851,23,-5.196015510839149], size: [0.3,0.9,0.3], color: 'e8e5da' },
    {
      t: 'turned',
      at: [-15.2,-4.1],
      color: '838e98',
      slot: 'metal',
      layers: [[26.5,1],[27.2,1.3],[28,1.1],[28.8,0.5],[29.4,0.12],[31,0.05]]
    },
    { t: 'finial', near: 1, at: [-15.2,-4.1], y: 30.8, kind: 'ball', h: 1, color: '55606a' },
    { t: 'door', near: 1, mass: 4, edge: 2, u: 0.5, w: 1.5, h: 2.8, head: 'round', surround: 'arch', color: '2f3f4a' }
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
