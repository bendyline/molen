// The Mo Sheringham Museum: The Mo, Sheringham Museum on the promenade: a blue-grey clad block with THE MO cut into its wall, red pantile roofs over flint and brick ranges on the sea side, and a red brick drum carrying a round glazed lookout.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_mo_sheringham_museum',
  title: 'The Mo Sheringham Museum',
  anchor: [1.21348212,52.94514944],
  heading: 86.309,
  description: 'The Mo, Sheringham Museum on the promenade: a blue-grey clad block with THE MO cut into its wall, red pantile roofs over flint and brick ranges on the sea side, and a red brick drum carrying a round glazed lookout.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '7b97a8', wall2: '8b8676', trim: 'c9ccc8', roof: 'a5533b', base: '9a5844', glass: '3d5a68', door: '34302c' },
  mat: { wall: 'wood_painted_lap', wall2: 'stone_drywall', roof: 'tile_ceramic', trim: 'metal_painted', base: 'brick' },
  masses: [
    {
      of: { ring: [[-13,2.05],[15.75,2.05],[15.84,13.09],[-15.57,13.77]] },
      h: 6,
      floors: 1,
      face: 'blank',
      base: { h: 1.2, out: 0.12, color: '9a5844' },
      roof: { type: 'flat', parapet: 0.3, coping: 'aab4b8', color: '878b8c' }
    },
    {
      of: { ring: [[-10.37,-2.66],[-0.1,-13.72],[15.58,-13.62],[15.7,-5.8],[-7.5,-5.8]] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.36, sillAt: 0.4, surround: 'flat' },
      base: { h: 0.6, out: 0.08, color: '9a5844' },
      quoins: '9a5844',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 0.35 }
    },
    {
      of: { ring: [[-13,1.95],[-10.37,-2.66],[-7.5,-5.75],[15.7,-5.75],[15.75,1.95]] },
      h: 4.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      quoins: '9a5844',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.35, gableColor: '9a5844' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [-4.5,3.4], slot: 'base', color: '9a5844', layers: [[0,2.5],[10.2,2.4]] },
    { t: 'turned', at: [-4.5,3.4], color: '5f7482', layers: [[10.2,2.6],[10.55,3.9],[11.1,4]] },
    { t: 'turned', at: [-4.5,3.4], slot: 'glass', color: '4f7486', layers: [[11.1,3.8],[13.9,3.95]] },
    {
      t: 'rods',
      color: 'd6dadb',
      lines: [
        [[-0.6400000000000001,11.1,3.4],[-0.4900000000000002,13.9,3.4],0.07],
        [[-0.9338250045064331,11.1,4.877158048929246],[-0.7952430746297403,13.9,4.93456056378401],0.07],
        [[-1.7705678246199263,11.1,6.129432175380073],[-1.6645018074419444,13.9,6.235498192558055],0.07],
        [[-3.0228419510707534,11.1,6.966174995493567],[-2.96543943621599,13.9,7.10475692537026],0.07],
        [[-4.5,11.1,7.26],[-4.5,13.9,7.41],0.07],
        [[-5.977158048929247,11.1,6.966174995493567],[-6.03456056378401,13.9,7.10475692537026],0.07],
        [[-7.229432175380073,11.1,6.129432175380074],[-7.335498192558055,13.9,6.2354981925580555],0.07],
        [[-8.066174995493567,11.1,4.877158048929247],[-8.20475692537026,13.9,4.93456056378401],0.07],
        [[-8.36,11.1,3.4000000000000004],[-8.51,13.9,3.4000000000000004],0.07],
        [[-8.066174995493567,11.1,1.9228419510707537],[-8.20475692537026,13.9,1.8654394362159905],0.07],
        [[-7.229432175380074,11.1,0.6705678246199267],[-7.335498192558056,13.9,0.5645018074419448],0.07],
        [[-5.977158048929248,11.1,-0.16617499549356607],[-6.034560563784012,13.9,-0.3047569253702589],0.07],
        [[-4.500000000000001,11.1,-0.45999999999999996],[-4.500000000000001,13.9,-0.6099999999999999],0.07],
        [[-3.0228419510707525,11.1,-0.1661749954935665],[-2.9654394362159895,13.9,-0.30475692537025934],0.07],
        [[-1.7705678246199272,11.1,0.6705678246199258],[-1.6645018074419453,13.9,0.5645018074419439],0.07],
        [[-0.933825004506434,11.1,1.922841951070751],[-0.7952430746297412,13.9,1.8654394362159876],0.07]
      ]
    },
    { t: 'turned', at: [-4.5,3.4], color: '9aa2a6', layers: [[13.9,4],[13.95,4.6],[14.25,4.55],[14.3,3.4],[14.75,0.3]] },
    { t: 'rods', color: 'e6e6e2', lines: [[[-4.5,14.7,3.4],[-4.5,17,3.4],0.05],[[-14.6,0,14.6],[-14.6,8.6,14.6],0.06]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: '28407c',
      faces: [[[-14.6,8.5,14.6],[-12.6,8.3,14.6],[-12.6,7.1,14.6],[-14.6,7.3,14.6]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b23a34',
      faces: [[[-14.6,8.02,14.63],[-12.6,7.82,14.63],[-12.6,7.55,14.63],[-14.6,7.75,14.63]]]
    },
    { t: 'sign', text: 'THE\nMO', at: [-6.5,13.63], deg: -1.24, y: 1.7, h: 1.6, color: 'd8d2c2' },
    { t: 'window', head: 'flat', at: [6,13.36], deg: -1.24, y: 2.9, w: 6, h: 0.9, lights: [6,1] },
    { t: 'window', head: 'flat', at: [-13.5,13.77], deg: -1.24, y: 1.3, w: 2.6, h: 4, lights: [3,4] },
    { t: 'sheet', slot: 'base', color: '9a5844', faces: [[[0.6,4.6,-13.9],[8.6,4.6,-13.9],[4.6,7.3,-13.9]]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a5533b',
      faces: [
        [[0.3,4.55,-14.1],[4.6,7.5,-14.1],[4.6,7.5,-9],[0.3,4.55,-9]],
        [[4.6,7.5,-14.1],[8.9,4.55,-14.1],[8.9,4.55,-9],[4.6,7.5,-9]]
      ]
    },
    { t: 'door', at: [4.6,-13.72], deg: 180, w: 4.2, h: 3.4, head: 'segment', color: '34302c', surround: true },
    { t: 'sign', text: 'MUSEUM', at: [4.6,-13.98], deg: 180, y: 4.75, h: 0.6, color: 'f4f2ea' }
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
