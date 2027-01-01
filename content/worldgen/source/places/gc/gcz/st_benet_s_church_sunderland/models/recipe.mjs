// St Benet's Church, Sunderland: Brown sandstone Catholic church of Dunn and Hansom on Roker Avenue: a tall west gable with one large pointed six-light window and a red arched door, low side wings and the presbytery beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_benet_s_church_sunderland',
  title: 'St Benet\'s Church, Sunderland',
  anchor: [-1.37990882,54.91483641],
  heading: 180,
  description: 'Brown sandstone Catholic church of Dunn and Hansom on Roker Avenue: a tall west gable with one large pointed six-light window and a red arched door, low side wings and the presbytery beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8a6e54', wall2: '80604c', trim: 'b9a684', roof: '555b64', base: '665444', glass: '2a2c38', door: '7a2a2a' },
  mat: { wall: 'stone_sandstone', wall2: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-3,0,12.6,40,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.4, h: 0.4, sillAt: 0.55, surround: 'arch', trim: 'b9a684' },
      base: { h: 0.8, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 54, over: 0.35, verge: 'coped', gableColor: '8a6e54' }
    },
    {
      of: { rect: [-10.1,-1,1.7,36,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.4, h: 0.55, sillAt: 0.25, surround: 'arch', trim: 'b9a684' },
      roof: { type: 'shed', pitch: 40, down: 180, over: 0.2 }
    },
    {
      of: { rect: [7.3,2.2,8,34,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.4, h: 0.55, sillAt: 0.25, surround: 'arch', trim: 'b9a684' },
      roof: { type: 'shed', pitch: 28, down: 0, over: 0.25 }
    },
    { of: { ring: [[11.6,19.3],[30,12.4],[39,17.1],[8,28.8],[6,23.5]] }, h: 0.3, hidden: true },
    {
      of: { ring: [[11.3,19.5],[33.6,11.1],[36.8,18],[8.1,28.7]] },
      y: 0.03,
      h: 5.6,
      floors: 2,
      color: '836050',
      face: { style: 'victorian', bay: 3.6, w: 1.1 },
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    },
    {
      of: { ring: [[21.8,6.8],[33.4,2.4],[37.4,13],[25.5,17.2]] },
      y: 0.04,
      h: 5.8,
      floors: 2,
      color: '836050',
      face: { style: 'victorian', bay: 3.6, w: 1.1 },
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    },
    {
      of: { ring: [[3,18.8],[11.3,19.5],[8.1,28.7],[3.8,22.5]] },
      y: 0.05,
      h: 4.4,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.4, h: 0.55, sillAt: 0.25, surround: 'arch', trim: 'b9a684' },
      roof: { type: 'hip', pitch: 34, over: 0.2 }
    }
  ],
  parts: [
    { t: 'window', edge: 0, y: 5.4, w: 4.8, h: 8, head: 'pointed', lights: [6,4] },
    { t: 'door', edge: 0, w: 2.1, h: 3.9, head: 'pointed', surround: true, color: '7a2a2a' },
    { t: 'window', edge: 0, y: 14.4, w: 0.7, h: 1.4, head: 'pointed' },
    { t: 'box', at: [-9.55,0,20.35], size: [1.3,10.4,1.3], color: '80664e', deg: 0 },
    { t: 'turned', at: [-9.55,20.35], n: 4, color: '8a7a66', layers: [[10.4,1.15],[10.7,1.15],[12.6,0.05]] },
    { t: 'box', at: [3.55,0,20.35], size: [1.3,10.4,1.3], color: '80664e', deg: 0 },
    { t: 'turned', at: [3.55,20.35], n: 4, color: '8a7a66', layers: [[10.4,1.15],[10.7,1.15],[12.6,0.05]] },
    { t: 'finial', at: [-3,19.9], y: 17.9, kind: 'cross', h: 1.5 },
    { t: 'chimneys', at: [[22,21,11,1.2,0.7,-20],[33,9,11,1.2,0.7,-20]] },
    { t: 'wall', path: [[-13,24],[4,23.5]], h: 1.2, thick: 0.4, color: '6c5a48' }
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
