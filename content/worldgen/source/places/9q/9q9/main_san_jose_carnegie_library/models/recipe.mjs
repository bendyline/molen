// Main San Jose Carnegie Library: The former Carnegie library at Fourth and San Fernando Streets in San José, since demolished. A one-storey classical building of stone and brick on a high basement, with a columned entrance, a broad flight of steps and a low ribbed dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'main_san_jose_carnegie_library',
  title: 'Main San Jose Carnegie Library',
  anchor: [-121.88496,37.33545],
  heading: 0,
  description: 'The former Carnegie library at Fourth and San Fernando Streets in San José, since demolished. A one-storey classical building of stone and brick on a high basement, with a columned entrance, a broad flight of steps and a low ribbed dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  deg: 34,
  tone: { wall: 'd3c6ab', wall2: 'a5785a', trim: 'e2d8c2', roof: '7d7f7c', base: 'c2b598', glass: '3a434a', door: '5a3d28' },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'brick',
    trim: 'stone_sandstone',
    roof: 'metal_standing_seam',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: { rect: [0,-2.5,37,14,34] },
      h: 7.7,
      floors: [2.5,5.2],
      face: {
        style: 'classical',
        bay: 3.4,
        w: 2.2,
        h: 0.6,
        lights: [2,2],
        sillAt: 0.18,
        rows: { "0": { w: 1.1, h: 0.42, bay: 3.4, surround: 'none', lights: [1,1] } }
      },
      courses: [1],
      base: { h: 0.5 },
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', pitch: 17, over: 0.2, top: 1.9 }
    },
    {
      of: { apse: [-13.69050156182489,-12.249904774555198,5.6,214,8,1] },
      h: 7.7,
      floors: [2.5,5.2],
      face: {
        style: 'classical',
        bay: 3,
        n: 1,
        w: 1.5,
        h: 0.6,
        lights: [2,2],
        sillAt: 0.18,
        rows: { "0": { w: 0.9, h: 0.42, surround: 'none', lights: [1,1] } }
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', pitch: 17, over: 0.2 }
    },
    {
      of: { apse: [16.486466079178626,8.104716911779988,5.6,34,8,1] },
      h: 7.7,
      floors: [2.5,5.2],
      face: {
        style: 'classical',
        bay: 3,
        n: 1,
        w: 1.5,
        h: 0.6,
        lights: [2,2],
        sillAt: 0.18,
        rows: { "0": { w: 0.9, h: 0.42, surround: 'none', lights: [1,1] } }
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.75,
      roof: { type: 'hip', pitch: 17, over: 0.2 }
    },
    {
      of: { rect: [1.5657401297180913,-2.3213052031541164,14.6,17,34] },
      h: 9.6,
      floors: [2.5,5.2,1.9],
      face: 'blank',
      faces: {
        "2": {
          style: 'classical',
          bay: 3.6,
          w: 1.8,
          h: 0.6,
          lights: [2,2],
          sillAt: 0.18,
          rows: { "0": { w: 1, h: 0.42, surround: 'none' }, "2": { none: true } }
        }
      },
      cornice: 'classical',
      corniceScale: 0.85,
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [-8.78063789199176,3.0033977774711254,3.6,4.4,34] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.85,
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [0.5045829206247054,9.26635829634349,3.6,4.4,34] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.85,
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [-4.082108195336453,6.0519742796518035,7.7,4.4,34] },
      y: 7.92,
      h: 1.68,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'relief',
      mass: 0,
      edge: 0,
      x: 2.9000000000000004,
      w: 1.05,
      y: 2.9,
      h: 3.9,
      d: 0.05,
      slot: 'wall2',
      color: 'a5785a'
    },
    { t: 'relief', mass: 0, edge: 0, x: 8.1, w: 1.05, y: 2.9, h: 3.9, d: 0.05, slot: 'wall2', color: 'a5785a' },
    { t: 'relief', mass: 0, edge: 0, x: 28.9, w: 1.05, y: 2.9, h: 3.9, d: 0.05, slot: 'wall2', color: 'a5785a' },
    { t: 'relief', mass: 0, edge: 0, x: 34.1, w: 1.05, y: 2.9, h: 3.9, d: 0.05, slot: 'wall2', color: 'a5785a' },
    {
      t: 'box',
      at: [-4.138027485683527,0,6.134878036907308],
      size: [7.8,2.42,4.6],
      slot: 'trim',
      color: 'd3c6ab',
      deg: 34
    },
    { t: 'balustrade', mass: 6, edges: [0], kind: 'stone', d: -0.4 },
    {
      t: 'column',
      at: [-6.259874721819746,6.151135542899551],
      y: 2.42,
      h: 5.5,
      r: 0.42,
      order: 'ionic',
      color: 'e2d8c2',
      deg: 34
    },
    {
      t: 'column',
      at: [-3.3582432178771002,8.108310705047165],
      y: 2.42,
      h: 5.5,
      r: 0.42,
      order: 'ionic',
      color: 'e2d8c2',
      deg: 34
    },
    { t: 'door', mass: 3, edge: 0, y: 2.42, w: 2.2, h: 3.7, surround: 'flat', lights: [2,3] },
    {
      t: 'dome',
      at: [0.8947086455531951,-1.3264601160880667],
      y: 9.8,
      r: 5.2,
      drum: 1.2,
      rise: 2.7,
      wins: 0,
      ribs: 28,
      ribColor: '8d8f8b',
      lantern: false,
      finial: false
    },
    {
      t: 'turned',
      at: [0.8947086455531951,-1.3264601160880667],
      slot: 'trim',
      layers: [[13.3,2.3],[13.95,2.3],[13.95,1.9]]
    },
    { t: 'finial', at: [2.994708645553195,13.9,-1.3264601160880667], h: 0.8, kind: 'ball', color: 'e2d8c2' },
    { t: 'finial', at: [2.7133619935005164,13.9,-0.27646011608806687], h: 0.8, kind: 'ball', color: 'e2d8c2' },
    { t: 'finial', at: [1.9447086455531952,13.9,0.49219323185925434], h: 0.8, kind: 'ball', color: 'e2d8c2' },
    { t: 'finial', at: [0.8947086455531952,13.9,0.7735398839119334], h: 0.8, kind: 'ball', color: 'e2d8c2' },
    { t: 'finial', at: [-0.15529135444680453,13.9,0.49219323185925457], h: 0.8, kind: 'ball', color: 'e2d8c2' },
    { t: 'finial', at: [-0.9239447023941262,13.9,-0.27646011608806687], h: 0.8, kind: 'ball', color: 'e2d8c2' },
    { t: 'finial', at: [-1.2052913544468051,13.9,-1.3264601160880665], h: 0.8, kind: 'ball', color: 'e2d8c2' },
    { t: 'finial', at: [-0.923944702394126,13.9,-2.376460116088067], h: 0.8, kind: 'ball', color: 'e2d8c2' },
    { t: 'finial', at: [-0.15529135444680586,13.9,-3.1451134640353873], h: 0.8, kind: 'ball', color: 'e2d8c2' },
    { t: 'finial', at: [0.8947086455531947,13.9,-3.4264601160880668], h: 0.8, kind: 'ball', color: 'e2d8c2' },
    { t: 'finial', at: [1.9447086455531952,13.9,-3.1451134640353877], h: 0.8, kind: 'ball', color: 'e2d8c2' },
    { t: 'finial', at: [2.7133619935005155,13.9,-2.376460116088068], h: 0.8, kind: 'ball', color: 'e2d8c2' },
    { t: 'balustrade', mass: 3, edges: [1,2,3], y: 9.75, d: -0.25 },
    {
      t: 'box',
      at: [-9.675346537544954,10.7,4.329857893559192],
      size: [2.6,0.9,1.2],
      slot: 'trim',
      color: 'e2d8c2',
      deg: 34
    },
    {
      t: 'box',
      at: [-0.39012572492848907,10.7,10.592818412431557],
      size: [2.6,0.9,1.2],
      slot: 'trim',
      color: 'e2d8c2',
      deg: 34
    },
    {
      t: 'box',
      at: [-5.541601673395102,-0.3,8.215762344020463],
      size: [11.2,2.6681428571428567,0.42],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-5.6590321831239585,-0.3,8.389860234257021],
      size: [11.2,2.495285714285714,0.84],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-5.7764626928528156,-0.3,8.56395812449358],
      size: [11.2,2.322428571428571,1.26],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-5.893893202581672,-0.3,8.738056014730137],
      size: [11.2,2.1495714285714285,1.68],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-6.01132371231053,-0.3,8.912153904966697],
      size: [11.2,1.9767142857142856,2.1],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-6.128754222039386,-0.3,9.086251795203255],
      size: [11.2,1.8038571428571428,2.52],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-6.246184731768243,-0.3,9.260349685439815],
      size: [11.2,1.631,2.94],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-6.363615241497099,-0.3,9.434447575676373],
      size: [11.2,1.458142857142857,3.36],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-6.481045751225957,-0.3,9.608545465912933],
      size: [11.2,1.2852857142857141,3.78],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-6.598476260954813,-0.3,9.78264335614949],
      size: [15.6,1.112428571428571,4.2],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-6.71590677068367,-0.3,9.95674124638605],
      size: [15.6,0.9395714285714285,4.62],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-6.833337280412526,-0.3,10.130839136622608],
      size: [15.6,0.7667142857142857,5.04],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-6.950767790141384,-0.3,10.304937026859168],
      size: [15.6,0.5938571428571426,5.46],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-7.06819829987024,-0.3,10.479034917095726],
      size: [15.6,0.4209999999999998,5.88],
      slot: 'trim',
      color: 'ddd3bf',
      deg: 34
    },
    {
      t: 'box',
      at: [-11.875381901868433,-0.3,5.982081969078628],
      size: [1.7,2.9,3.6],
      slot: 'trim',
      color: 'd3c6ab',
      deg: 34
    },
    {
      t: 'turned',
      at: [-12.714171257074554,7.22563832791119],
      slot: 'trim',
      color: '4a5054',
      n: 8,
      layers: [[2.6,0.22],[2.8,0.1],[4.4,0.07]]
    },
    {
      t: 'turned',
      at: [-12.714171257074554,7.22563832791119],
      slot: 'trim',
      color: 'f2ecd8',
      n: 10,
      layers: [[4.4,0.12],[4.6,0.27],[4.85,0.27],[5.05,0.08]]
    },
    {
      t: 'box',
      at: [-1.0978934586528935,-0.3,13.251589714198339],
      size: [1.7,2.9,3.6],
      slot: 'trim',
      color: 'd3c6ab',
      deg: 34
    },
    {
      t: 'turned',
      at: [-1.9366828138590142,14.4951460730309],
      slot: 'trim',
      color: '4a5054',
      n: 8,
      layers: [[2.6,0.22],[2.8,0.1],[4.4,0.07]]
    },
    {
      t: 'turned',
      at: [-1.9366828138590142,14.4951460730309],
      slot: 'trim',
      color: 'f2ecd8',
      n: 10,
      layers: [[4.4,0.12],[4.6,0.27],[4.85,0.27],[5.05,0.08]]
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
