// Château of the Dukes of Bourbon: The ducal lodge on the castle mound at Montlucon: a long front with tall stone piers carrying an open timber gallery, a huge steep brown roof with small gabled dormers, a square clock tower with an octagonal lantern and a turreted block at the far end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chateau_of_the_dukes_of_bourbon',
  title: 'Château of the Dukes of Bourbon',
  anchor: [2.60355,46.3400461],
  heading: 85,
  description: 'The ducal lodge on the castle mound at Montlucon: a long front with tall stone piers carrying an open timber gallery, a huge steep brown roof with small gabled dormers, a square clock tower with an octagonal lantern and a turreted block at the far end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'bcae92', wall2: 'b09a78', trim: 'd8ccb0', roof: '4d4139', base: '98896e', glass: '30383f', door: '573a26' },
  mat: { wall: 'stone_limestone', wall2: 'stone_drywall', roof: 'tile_flat', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-1.5,-4,37,12,0.4] },
      h: 8.8,
      floors: [4.8,4],
      face: { style: 'cottage', bay: 4.1, w: 1.2, h: 0.55, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 52, over: 0.5 }
    },
    {
      of: { rect: [-21,-1.6,7.6,13.6,0] },
      h: 13,
      floors: 3,
      face: { style: 'cottage', bay: 4, w: 1.1, h: 0.45, surround: 'flat' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 52, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [20.6,-2,10,15.4,0] },
      h: 8.8,
      floors: 3,
      face: { style: 'cottage', bay: 3.4, w: 1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [13.2,5.6,5.2,5.6,0] },
      h: 20,
      floors: [4.8,4,4,4,3.2],
      face: { style: 'cottage', bay: 4, w: 0.8, h: 0.42, surround: 'flat' },
      quoins: true,
      courses: false,
      cornice: 'classical',
      roof: { type: 'flat' },
      y: 0.04
    },
    {
      of: { circle: [13.2,5.6,2,8,22.5] },
      y: 20,
      h: 3.6,
      floors: 1,
      face: { style: 'arched', bay: 1.6, w: 0.8, h: 0.75, glass: '1c1a18' },
      cornice: 'classical',
      roof: { type: 'bell', rise: 2.4, finial: 'vane' }
    },
    {
      of: { circle: [-23.8,4.6,1.7,12,0] },
      y: 7,
      h: 9,
      floors: 2,
      face: { style: 'slits', bay: 3, w: 0.4, h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4.6, finial: 'spire' }
    },
    { of: { rect: [-3.75,3.7,26.5,3.6,0] }, h: 8.8, hidden: true }
  ],
  parts: [
    { t: 'colonnade', near: 1, mass: 6, edges: [0], depth: 0, h: 4.6, bay: 3.3, r: 0.42, order: 'square', roof: 0 },
    {
      t: 'boxes',
      color: '6a4c34',
      at: [[-3.75,4.95,3.8,26.6,0.35,3.8,0],[-3.75,5.5,5.5,26.6,0.18,0.16,0],[-3.75,8.3,5.5,26.6,0.45,0.26,0]]
    },
    {
      t: 'rods',
      near: 1,
      color: '6a4c34',
      lines: [
        [[-17,4.8,5.5],[-17,8.5,5.5],0.09],
        [[-17,4.9,5.5],[-15.344,5.55,5.5],0.05],
        [[-17,5.55,5.5],[-15.344,4.9,5.5],0.05],
        [[-15.344,4.8,5.5],[-15.344,8.5,5.5],0.09],
        [[-15.344,4.9,5.5],[-13.688,5.55,5.5],0.05],
        [[-15.344,5.55,5.5],[-13.688,4.9,5.5],0.05],
        [[-13.688,4.8,5.5],[-13.688,8.5,5.5],0.09],
        [[-13.688,4.9,5.5],[-12.032,5.55,5.5],0.05],
        [[-13.688,5.55,5.5],[-12.032,4.9,5.5],0.05],
        [[-12.032,4.8,5.5],[-12.032,8.5,5.5],0.09],
        [[-12.032,4.9,5.5],[-10.376000000000001,5.55,5.5],0.05],
        [[-12.032,5.55,5.5],[-10.376000000000001,4.9,5.5],0.05],
        [[-10.376000000000001,4.8,5.5],[-10.376000000000001,8.5,5.5],0.09],
        [[-10.376000000000001,4.9,5.5],[-8.72,5.55,5.5],0.05],
        [[-10.376000000000001,5.55,5.5],[-8.72,4.9,5.5],0.05],
        [[-8.72,4.8,5.5],[-8.72,8.5,5.5],0.09],
        [[-8.72,4.9,5.5],[-7.064,5.55,5.5],0.05],
        [[-8.72,5.55,5.5],[-7.064,4.9,5.5],0.05],
        [[-7.064,4.8,5.5],[-7.064,8.5,5.5],0.09],
        [[-7.064,4.9,5.5],[-5.408000000000001,5.55,5.5],0.05],
        [[-7.064,5.55,5.5],[-5.408000000000001,4.9,5.5],0.05],
        [[-5.408000000000001,4.8,5.5],[-5.408000000000001,8.5,5.5],0.09],
        [[-5.408000000000001,4.9,5.5],[-3.7520000000000007,5.55,5.5],0.05],
        [[-5.408000000000001,5.55,5.5],[-3.7520000000000007,4.9,5.5],0.05],
        [[-3.7520000000000007,4.8,5.5],[-3.7520000000000007,8.5,5.5],0.09],
        [[-3.7520000000000007,4.9,5.5],[-2.096,5.55,5.5],0.05],
        [[-3.7520000000000007,5.55,5.5],[-2.096,4.9,5.5],0.05],
        [[-2.096,4.8,5.5],[-2.096,8.5,5.5],0.09],
        [[-2.096,4.9,5.5],[-0.4400000000000013,5.55,5.5],0.05],
        [[-2.096,5.55,5.5],[-0.4400000000000013,4.9,5.5],0.05],
        [[-0.4400000000000013,4.8,5.5],[-0.4400000000000013,8.5,5.5],0.09],
        [[-0.4400000000000013,4.9,5.5],[1.2159999999999975,5.55,5.5],0.05],
        [[-0.4400000000000013,5.55,5.5],[1.2159999999999975,4.9,5.5],0.05],
        [[1.2159999999999975,4.8,5.5],[1.2159999999999975,8.5,5.5],0.09],
        [[1.2159999999999975,4.9,5.5],[2.872,5.55,5.5],0.05],
        [[1.2159999999999975,5.55,5.5],[2.872,4.9,5.5],0.05],
        [[2.872,4.8,5.5],[2.872,8.5,5.5],0.09],
        [[2.872,4.9,5.5],[4.527999999999999,5.55,5.5],0.05],
        [[2.872,5.55,5.5],[4.527999999999999,4.9,5.5],0.05],
        [[4.527999999999999,4.8,5.5],[4.527999999999999,8.5,5.5],0.09],
        [[4.527999999999999,4.9,5.5],[6.1839999999999975,5.55,5.5],0.05],
        [[4.527999999999999,5.55,5.5],[6.1839999999999975,4.9,5.5],0.05],
        [[6.1839999999999975,4.8,5.5],[6.1839999999999975,8.5,5.5],0.09],
        [[6.1839999999999975,4.9,5.5],[7.84,5.55,5.5],0.05],
        [[6.1839999999999975,5.55,5.5],[7.84,4.9,5.5],0.05],
        [[7.84,4.8,5.5],[7.84,8.5,5.5],0.09],
        [[7.84,4.9,5.5],[9.495999999999999,5.55,5.5],0.05],
        [[7.84,5.55,5.5],[9.495999999999999,4.9,5.5],0.05],
        [[9.495999999999999,4.8,5.5],[9.495999999999999,8.5,5.5],0.09]
      ]
    },
    { t: 'sheet', color: '4d4139', faces: [[[-17.2,9,5.9],[9.6,9,5.9],[9.6,10.4,2],[-17.2,10.4,2]]] },
    { t: 'dormers', mass: 0, edge: 0, n: 5, w: 1.5, h: 1.7, roof: 'gable', in: 1.2 },
    { t: 'clock', at: [13.2,8.45], deg: 0, y: 17.6, r: 1.1 },
    { t: 'clock', at: [15.85,5.6], deg: -90, y: 17.6, r: 1.1 },
    { t: 'door', at: [13.2,8.45], deg: 0, w: 1.6, h: 2.8, head: 'round', surround: 'arch' },
    { t: 'chimneys', at: [[-9,-5,17.5,1,1,0],[6,-4,17.5,1,1,0],[-20,-5,21,1.4,1,0]], pots: 2 }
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
