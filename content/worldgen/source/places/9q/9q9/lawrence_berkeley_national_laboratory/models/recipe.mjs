// Lawrence Berkeley National Laboratory: The Advanced Light Source at Lawrence Berkeley National Laboratory: a low round hall with pink walls and two rows of windows, a flat gray roof, a gray window drum and the broad brown segmented dome of the old cyclotron with a green lantern on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lawrence_berkeley_national_laboratory',
  title: 'Lawrence Berkeley National Laboratory',
  anchor: [-122.24857697,37.87577943],
  heading: -13,
  description: 'The Advanced Light Source at Lawrence Berkeley National Laboratory: a low round hall with pink walls and two rows of windows, a flat gray roof, a gray window drum and the broad brown segmented dome of the old cyclotron with a green lantern on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[1.43,-45.05],[-11.13,-44.08],[-24.03,-39.56],[-35.38,-32.27],[-43.67,-22.56],[-47.52,-14.27],[-45.2,22.8],[-37.99,23.01],[-24.45,44.04],[-23.56,43.27],[-18.38,51.24],[2.97,49.89],[2.96,52.06],[34.88,49.99],[34.6,47.03],[32.04,44.5],[40.5,35.08],[46.46,22.92],[49.35,9.31],[48.44,-3.48],[44.14,-16.32],[37.93,-28.16],[29.27,-38.86],[17.15,-48.2],[2.07,-54.09]]
    }
  ],
  parts: []
};

const design = {
  front: 17,
  ground: false,
  tone: { wall: 'a98a8c', trim: 'b9bab2', roof: '9a9c98', base: '8c8480', glass: '2c4648', door: '34464a' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 10,
      floors: 2,
      face: { style: 'modern', bay: 3, w: 2.2, h: 1.6, sillAt: 0.35, lights: [3,1] },
      faces: { "11": { style: 'curtain', bay: 2.4 }, "12": { style: 'curtain', bay: 2.4 } },
      base: { h: 0.8, out: 0.1 },
      cornice: 'band',
      corniceColor: 'b9bab2',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { circle: [1,-1,25.5,24,0] },
      y: 10,
      h: 1.2,
      color: 'b9bab2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { circle: [1,-1,23.5,24,0] },
      y: 11.2,
      h: 5.2,
      color: 'c6c8c0',
      floors: 1,
      face: { style: 'modern', bay: 3.05, w: 2.2, h: 2.2, sillAt: 0.28, lights: [3,1] },
      cornice: 'band',
      corniceColor: 'b9bab2',
      roof: { type: 'dome', rise: 10.5, ribs: '7c5f54', color: '98786a' }
    },
    {
      of: { circle: [46.5,15,3.4,12,0] },
      h: 13.4,
      y: 0.02,
      floors: 4,
      color: '93aa98',
      face: { style: 'curtain', bay: 1.6 },
      cornice: 'band',
      corniceColor: 'b9bab2',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'turned', at: [1,-1], color: '8aa6a4', layers: [[25.6,7.2],[27.4,7.2],[27.6,6.6]] },
    { t: 'turned', at: [1,-1], color: '93aa98', layers: [[27.6,5.4],[28.6,5.4],[28.8,5.9],[30.2,0.3]] },
    { t: 'box', at: [-30,10.55,-24], size: [14,3,5], color: '93aa98' },
    { t: 'box', at: [33,10.55,24], size: [6,3,6], color: '93aa98' },
    { t: 'box', at: [-33,10.55,20], size: [5,3,5], color: '93aa98' },
    { t: 'turned', at: [-30,2], color: 'c8c8c0', layers: [[10,0.9],[10.9,0.9],[11.2,0.2]], near: 1 },
    { t: 'turned', at: [-22,-30], color: 'c8c8c0', layers: [[10,0.9],[10.9,0.9],[11.2,0.2]], near: 1 },
    { t: 'turned', at: [8,36], color: 'c8c8c0', layers: [[10,0.9],[10.9,0.9],[11.2,0.2]], near: 1 },
    { t: 'turned', at: [30,-20], color: 'c8c8c0', layers: [[10,0.9],[10.9,0.9],[11.2,0.2]], near: 1 },
    { t: 'turned', at: [-8,40], color: 'c8c8c0', layers: [[10,0.9],[10.9,0.9],[11.2,0.2]], near: 1 },
    { t: 'turned', at: [38,4], color: 'c8c8c0', layers: [[10,0.9],[10.9,0.9],[11.2,0.2]], near: 1 },
    { t: 'door', mass: 0, edge: 12, u: 0.5, w: 3.4, h: 3.2, lights: [3,1] }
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
