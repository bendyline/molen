// Ardnamurchan Lighthouse: Ardnamurchan Lighthouse at the western tip of mainland Scotland: a tall tapering tower of bare grey-pink granite with a deep arched corbel table under the gallery and a black domed lantern, above low white buildings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ardnamurchan_lighthouse',
  title: 'Ardnamurchan Lighthouse',
  anchor: [-6.2259504,56.7270933],
  heading: -45,
  description: 'Ardnamurchan Lighthouse at the western tip of mainland Scotland: a tall tapering tower of bare grey-pink granite with a deep arched corbel table under the gallery and a black domed lantern, above low white buildings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a89e92', trim: 'e6e4dc', roof: '5c6065', base: '8d857a', glass: '2f3a42', door: '4a5a66' },
  mat: { wall: 'stone_granite', trim: 'stucco', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,2.2,8.5,7,-45] },
      h: 3.6,
      color: 'a89e92',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4c8' },
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'b8afa2' }
    },
    {
      of: { rect: [-6.5,15,17,9,-45] },
      h: 5.6,
      color: 'eeede8',
      floors: 2,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: '4a5a66' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: '4a5a66',
      roof: { type: 'gable', pitch: 26, over: 0.3, color: '5c6065' }
    },
    {
      of: { rect: [-11,2,6,6,-45] },
      h: 3.2,
      color: 'eeede8',
      floors: 1,
      face: 'blank',
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'eeede8' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 29,
      r: 4.1,
      top: 2.75,
      color: 'a89e92',
      door: false,
      windows: { n: 5, deg: 315, from: 8, to: 24.5, w: 0.65, h: 1.3, frame: 'e6e4dc' },
      gallery: { out: 1, style: 'corbel', color: 'deddd6', deck: 'b3aa9d' },
      watch: { r: 1.9, h: 1.3, out: 0, color: '2a2d31' },
      lantern: { r: 1.85, h: 2.2, sill: 0.6, n: 12, color: '1f2226', roof: '1f2226', top: 'dome', rise: 1.3, vane: true }
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'b8afa2',
      layers: [[25.2,3.0500000000000003],[25.22,3.2],[25.55,3.2],[25.57,3.0500000000000003]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'wall',
      color: 'b8afa2',
      at: [[0,26.1,3.17,0.3,1.7,0.5,0],[1.2131064805973346,26.1,2.9286981180607787,0.3,1.7,0.5,-22.5],[2.2415284963613553,26.1,2.2415284963613558,0.3,1.7,0.5,-45],[2.9286981180607787,26.1,1.2131064805973348,0.3,1.7,0.5,-67.5],[3.17,26.1,1.9410651766485548e-16,0.3,1.7,0.5,90],[2.9286981180607787,26.1,-1.2131064805973344,0.3,1.7,0.5,-112.5],[2.2415284963613558,26.1,-2.2415284963613553,0.3,1.7,0.5,-135],[1.2131064805973348,26.1,-2.9286981180607787,0.3,1.7,0.5,-157.5],[3.8821303532971097e-16,26.1,-3.17,0.3,1.7,0.5,180],[-1.2131064805973342,26.1,-2.928698118060779,0.3,1.7,0.5,-202.49999999999997],[-2.2415284963613553,26.1,-2.241528496361356,0.3,1.7,0.5,-225],[-2.9286981180607783,26.1,-1.2131064805973364,0.3,1.7,0.5,-247.49999999999997],[-3.17,26.1,-5.823195529945664e-16,0.3,1.7,0.5,270],[-2.9286981180607787,26.1,1.2131064805973353,0.3,1.7,0.5,-292.50000000000006],[-2.241528496361356,26.1,2.241528496361355,0.3,1.7,0.5,-315],[-1.2131064805973366,26.1,2.9286981180607783,0.3,1.7,0.5,-337.49999999999994]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '6e665c',
      at: [[0.5755164499475783,26.1,2.8933165771895295,0.6,1.2,0.5,11.25],[1.6389321874078262,26.1,2.4528353562925083,0.6,1.2,0.5,33.75],[2.4528353562925083,26.1,1.6389321874078266,0.6,1.2,0.5,56.25],[2.8933165771895295,26.1,0.5755164499475786,0.6,1.2,0.5,78.75],[2.8933165771895295,26.1,-0.5755164499475781,0.6,1.2,0.5,101.24999999999999],[2.4528353562925087,26.1,-1.6389321874078255,0.6,1.2,0.5,123.74999999999999],[1.6389321874078262,26.1,-2.4528353562925087,0.6,1.2,0.5,146.25000000000003],[0.5755164499475793,26.1,-2.8933165771895295,0.6,1.2,0.5,168.74999999999997],[-0.5755164499475786,26.1,-2.8933165771895295,0.6,1.2,0.5,191.25000000000003],[-1.6389321874078255,26.1,-2.4528353562925087,0.6,1.2,0.5,213.74999999999997],[-2.4528353562925083,26.1,-1.6389321874078262,0.6,1.2,0.5,236.25000000000003],[-2.893316577189529,26.1,-0.5755164499475796,0.6,1.2,0.5,258.75],[-2.8933165771895295,26.1,0.5755164499475784,0.6,1.2,0.5,281.25],[-2.4528353562925087,26.1,1.6389321874078253,0.6,1.2,0.5,303.75],[-1.6389321874078262,26.1,2.4528353562925083,0.6,1.2,0.5,326.25],[-0.5755164499475797,26.1,2.893316577189529,0.6,1.2,0.5,348.75]]
    },
    { t: 'wall', path: [[-14,-5],[-16,8],[-13,19]], h: 1.4, thick: 0.45, color: 'e6e4dc', slot: 'trim' }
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
