// Southwell Minster: Southwell Minster: two matching Norman west towers with tall pointed lead-covered spires flanking a great traceried window, a square central tower, long low nave, transepts, the pointed-roofed octagonal chapter house and a lancet choir.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'southwell_minster',
  title: 'Southwell Minster',
  anchor: [-0.95407592,53.07684666],
  heading: 90,
  description: 'Southwell Minster: two matching Norman west towers with tall pointed lead-covered spires flanking a great traceried window, a square central tower, long low nave, transepts, the pointed-roofed octagonal chapter house and a lancet choir.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'bca782', trim: 'ccb891', roof: '7d8489', base: '9c8a6a', glass: '33363a', door: '4a3424' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-20.7014,44.577000000000005],[-13.073,46.215],[-10.973,36.435],[-18.6014,34.797000000000004]] },
      h: 30,
      floors: [8,5.5,5,5.5,6],
      face: {
        style: 'arched',
        bay: 2.3,
        w: 1.1,
        h: 0.62,
        surround: 'arch',
        edge: 0.6,
        rows: { "0": 'blank', "1": { n: 1 }, "4": { h: 0.7 } }
      },
      courses: [1,2,3,4],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 17, over: 0.25, color: '9aa2a6', finial: 'spire' },
      y: 0.02
    },
    {
      of: { ring: [[-6.227,47.685],[1.4014000000000006,49.323],[3.5014000000000003,39.543],[-4.127000000000001,37.905]] },
      h: 30,
      floors: [8,5.5,5,5.5,6],
      face: {
        style: 'arched',
        bay: 2.3,
        w: 1.1,
        h: 0.62,
        surround: 'arch',
        edge: 0.6,
        rows: { "0": 'blank', "1": { n: 1 }, "4": { h: 0.7 } }
      },
      courses: [1,2,3,4],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 17, over: 0.25, color: '9aa2a6', finial: 'spire' },
      y: 0.02
    },
    {
      of: { ring: [[-12.7652,45.258],[-6.1148,46.686],[-4.224800000000001,37.884],[-10.8752,36.456]] },
      h: 19,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.6, gap: 0.5, h: 0.6 } }
    },
    {
      of: {
        ring: [[-13.628,36.888000000000005],[-1.8920000000000003,39.408],[7.138,-2.645999999999999],[-4.598000000000001,-5.165999999999999]]
      },
      h: 15,
      floors: [7,4,4],
      face: { style: 'romanesque', bay: 4.4, w: 1.4, h: 0.55, rows: { "0": 'blank', "1": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, color: '7d8489', over: 0.3, gableColor: 'bca782', maxGable: 20, dir: 102 },
      y: 0.02
    },
    {
      of: {
        ring: [[-17.819000000000003,34.965],[-13.026800000000001,35.994],[-4.416800000000001,-4.103999999999997],[-9.209000000000001,-5.132999999999997]]
      },
      h: 7,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.4, h: 0.55 },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, color: '7d8489' },
      y: 0.02
    },
    {
      of: {
        ring: [[-2.073200000000001,38.346000000000004],[2.7189999999999994,39.375],[11.328999999999999,-0.7229999999999972],[6.536799999999999,-1.7519999999999973]]
      },
      h: 7,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.4, h: 0.55 },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, color: '7d8489' },
      y: 0.02
    },
    {
      of: { ring: [[-21.308,25.008000000000003],[-15.44,26.268],[-13.969999999999999,19.422],[-19.838,18.162000000000003]] },
      h: 9,
      floors: 2,
      face: { style: 'romanesque', bay: 4.4, w: 1.4, h: 0.55 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 48, color: '7d8489', over: 0.3, gableColor: 'bca782', maxGable: 20, dir: 12 },
      y: 0.02
    },
    {
      of: {
        ring: [[-15.461000000000002,-6.986999999999995],[17.791,0.15300000000000535],[20.101,-10.604999999999997],[-13.151000000000002,-17.744999999999997]]
      },
      h: 17,
      floors: [7,5,5],
      face: { style: 'romanesque', bay: 4.4, w: 1.4, h: 0.55 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, color: '7d8489', over: 0.3, gableColor: 'bca782', maxGable: 20, dir: 12 },
      y: 0.02
    },
    {
      of: {
        ring: [[-4.808000000000002,-4.187999999999997],[6.927999999999999,-1.6679999999999973],[9.447999999999999,-13.403999999999995],[-2.288000000000002,-15.923999999999994]]
      },
      h: 32,
      floors: [18,6,8],
      face: { style: 'arched', bay: 2, w: 1.1, h: 0.68, surround: 'arch', rows: { "0": 'blank' } },
      courses: [1,2],
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.8, gap: 0.6, h: 0.7 } },
      y: 0.02
    },
    {
      of: {
        ring: [[-2.1068000000000007,-14.861999999999993],[8.846799999999998,-12.509999999999993],[16.1968,-46.739999999999995],[5.243200000000001,-49.092]]
      },
      h: 15,
      floors: [7,8],
      face: { style: 'lancet', bay: 3.6, w: 1.2, h: 0.66 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, color: '7d8489', over: 0.3, gableColor: 'bca782', maxGable: 20, dir: 102 },
      y: 0.02
    },
    {
      of: {
        ring: [[-6.689000000000002,-16.868999999999993],[-1.3100000000000014,-15.713999999999995],[3.5199999999999987,-38.208],[-1.8590000000000018,-39.363]]
      },
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.2, h: 0.66 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 28 },
      y: 0.02
    },
    {
      of: {
        ring: [[8.469999999999999,-13.613999999999994],[13.848999999999998,-12.458999999999994],[18.679,-34.953],[13.299999999999997,-36.108000000000004]]
      },
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.2, h: 0.66 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 28 },
      y: 0.02
    },
    {
      of: {
        ring: [[-15.488000000000001,-25.91999999999999],[-3.7520000000000007,-23.39999999999999],[-2.912000000000001,-27.311999999999998],[-14.648000000000001,-29.831999999999997]]
      },
      h: 6,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.2, h: 0.66 },
      roof: { type: 'hip', pitch: 35 },
      y: 0.02
    },
    {
      of: { circle: [-18.98,-28.715999999999994,6.6,8,34.5] },
      h: 12,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 2.6, h: 0.68 },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 11, over: 0.3, color: '9aa2a6', finial: 'ball' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'window', mass: 2, edge: 0, y: 7.5, w: 5.4, h: 10.5, head: 'pointed' },
    { t: 'door', mass: 2, edge: 0, w: 3.4, h: 5, head: 'round', surround: 'arch' },
    { t: 'buttresses', mass: 9, edges: [1,3], bay: 6, w: 1.1, d: 1.2, h: 13, pinnacle: 2 },
    { t: 'buttresses', mass: 13, edges: 'all', bay: 5, w: 0.9, d: 1.2, h: 11, pinnacle: 2.6 },
    { t: 'box', at: [-4.4864,32,-4.732800000000001], size: [1.1,3.6,1.1], slot: 'trim', deg: 12 },
    { t: 'box', at: [-2.218400000000001,32,-15.295199999999998], size: [1.1,3.6,1.1], slot: 'trim', deg: 12 },
    { t: 'box', at: [6.8584,32,-2.296800000000001], size: [1.1,3.6,1.1], slot: 'trim', deg: 12 },
    { t: 'box', at: [9.126399999999999,32,-12.859199999999998], size: [1.1,3.6,1.1], slot: 'trim', deg: 12 }
  ],
  bury: 1.05
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
