// Hidayet Mosque: The Hidayet Mosque in Eminonu: a tall grey-brown stone block with a great arched window in each face, shaped gable crests, a lead dome ringed with small arched windows, a slender minaret and an arched gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hidayet_mosque',
  title: 'Hidayet Mosque',
  anchor: [28.9738333,41.01666747],
  heading: 147.09475708,
  description: 'The Hidayet Mosque in Eminonu: a tall grey-brown stone block with a great arched window in each face, shaped gable crests, a lead dome ringed with small arched windows, a slender minaret and an arched gate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'aa9a80', trim: 'cbbfa6', roof: '7b8288', base: '9b907c', glass: '333a42', door: '34483a' },
  mat: { wall: 'stone_ashlar', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  ground: false,
  masses: [
    {
      of: { ring: [[6.01,-9.7],[-5.94,-9.92],[-6.02,2.2],[5.9,2.3]] },
      h: 12,
      floors: [5,7],
      face: { style: 'arched', bay: 4, w: 1.1, h: 0.5, rows: { "1": 'blank' } },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { ring: [[5.9,2.3],[-6.02,2.2],[-6.1,9.83],[5.84,10.04]] },
      y: 0.02,
      h: 9,
      floors: [4.5,4.5],
      face: { style: 'arched', bay: 3.2, w: 1.1, h: 0.62 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 18, over: 0.4, color: '8a5a46' }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0,-3.8],
      y: 12,
      r: 5.3,
      n: 'round',
      drum: 2.6,
      rise: 4.2,
      wins: 20,
      ribs: 20,
      dome: '878e94',
      finial: 'crescent',
      finialH: 2.4
    },
    { t: 'window', mass: 0, edge: 0, y: 5.6, w: 3, h: 4.9, head: 'pointed', lights: [4,4], surround: 'arch' },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: [[0,1],[0.18,0.9],[0.3,0.45],[0.45,0.3],[0.46,0]],
      h: 2,
      thick: 0.45,
      out: 0.1
    },
    { t: 'window', mass: 0, edge: 1, y: 5.6, w: 3, h: 4.9, head: 'pointed', lights: [4,4], surround: 'arch' },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      shape: [[0,1],[0.18,0.9],[0.3,0.45],[0.45,0.3],[0.46,0]],
      h: 2,
      thick: 0.45,
      out: 0.1
    },
    { t: 'window', mass: 0, edge: 3, y: 5.6, w: 3, h: 4.9, head: 'pointed', lights: [4,4], surround: 'arch' },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      shape: [[0,1],[0.18,0.9],[0.3,0.45],[0.45,0.3],[0.46,0]],
      h: 2,
      thick: 0.45,
      out: 0.1
    },
    { t: 'relief', mass: 0, edge: 3, x: 1.9000000000000004, w: 1.9, y: 6, h: 4.2, d: 0.07, color: 'b9aa90' },
    { t: 'relief', mass: 0, edge: 3, x: 10.1, w: 1.9, y: 6, h: 4.2, d: 0.07, color: 'b9aa90' },
    { t: 'portal', mass: 1, edge: 3, w: 3.6, h: 3.9, d: 0.9, doorW: 2, doorH: 3, rise: 1, roofColor: '8a5a46' },
    { t: 'box', at: [-5.2,0,8.6], size: [2.375,4.2,2.375], slot: 'wall', color: 'b9ac94' },
    { t: 'turned', at: [-5.2,8.6], n: 12, color: 'b9ac94', layers: [[4.2,0.988],[17,0.95]], capBottom: false },
    {
      t: 'turned',
      at: [-5.2,8.6],
      n: 12,
      color: 'd9d2c2',
      layers: [[17,0.95],[17.25,1.121],[17.5,1.349],[17.75,1.5959999999999999],[18,1.8524999999999998],[18.16,1.8524999999999998]]
    },
    { t: 'turned', at: [-5.2,8.6], n: 12, color: 'cfc8b8', layers: [[18.16,1.767],[19.05,1.767]], capBottom: false },
    { t: 'turned', at: [-5.2,8.6], n: 12, color: 'b9ac94', layers: [[18.16,0.7789999999999999],[23,0.76],[23.2,0.95]] },
    {
      t: 'turned',
      at: [-5.2,8.6],
      n: 12,
      slot: 'roof',
      color: '6b737a',
      layers: [[23.2,0.9309999999999999],[28.2,0.05]]
    },
    { t: 'finial', at: [-5.2,8.6], y: 28.15, h: 1.1, kind: 'crescent', color: 'c9a648' }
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
