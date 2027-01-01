// Burton Abbey: St Modwen's, the church on the site of Burton Abbey: an 18th-century building of dark red sandstone with tall round-headed windows under a balustraded parapet, a polygonal apse and a square west tower with clock faces, balustrade and corner urns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'burton_abbey',
  title: 'Burton Abbey',
  anchor: [-1.6291626,52.8014288],
  heading: 99,
  description: 'St Modwen\'s, the church on the site of Burton Abbey: an 18th-century building of dark red sandstone with tall round-headed windows under a balustraded parapet, a polygonal apse and a square west tower with clock faces, balustrade and corner urns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[4.31,-14.54],[4.48,-15.85],[3.06,-17.82],[-0.05,-18.97],[-2.66,-18.19],[-4.67,-15.86],[-4.65,-14.58],[-10.14,-14.63],[-10.08,18.08],[-5.15,18.03],[-5.05,19.83],[4.27,19.83],[4.35,17.98],[9.84,18.02],[9.98,-14.53]]
    }
  ],
  parts: []
};

const design = {
  front: 10,
  tone: { wall: '7e5c50', trim: '93705f', roof: '5c6066', base: '5e463d', door: '3c2a22' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 10.5,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 2.1, h: 0.7, sillAt: 0.16, lights: [3,6], surround: 'arch' },
      cornice: 'classical',
      quoins: true,
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [0,-1,14,27,0] },
      y: 10.5,
      h: 0.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 0.4 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', y: 10.8, h: 1.1 },
    {
      t: 'tower',
      at: [-0.35,15.5],
      w: 8.6,
      d: 8.6,
      h: 26,
      stages: [1.6,1,1.2],
      belfry: { n: 1, w: 2, h: 3.8 },
      clock: { r: 1.3 },
      quoins: '93705f',
      top: 'flat'
    },
    { t: 'box', at: [-0.35,26,15.5], size: [9.3,0.5,9.3], color: '93705f' },
    { t: 'box', at: [-4.85,27.6,15.5], size: [0.3,0.3,9.3], color: '93705f' },
    { t: 'box', at: [-0.35,27.6,11], size: [9.3,0.33,0.3], color: '93705f' },
    { t: 'box', at: [4.15,27.6,15.5], size: [0.3,0.3,9.3], color: '93705f' },
    { t: 'box', at: [-0.35,27.6,20], size: [9.3,0.33,0.3], color: '93705f' },
    { t: 'box', at: [-3.35,26.5,20], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [-3.35,26.5,11], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [-1.85,26.5,20], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [-1.85,26.5,11], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [-0.35,26.5,20], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [-0.35,26.5,11], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [1.15,26.5,20], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [1.15,26.5,11], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [2.65,26.5,20], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [2.65,26.5,11], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [-4.85,26.5,12.5], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [4.15,26.5,12.5], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [-4.85,26.5,14], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [4.15,26.5,14], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [-4.85,26.5,15.5], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [4.15,26.5,15.5], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [-4.85,26.5,17], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [4.15,26.5,17], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [-4.85,26.5,18.5], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    { t: 'box', at: [4.15,26.5,18.5], size: [0.24,1.15,0.24], color: '93705f', near: 1 },
    {
      t: 'turned',
      at: [-4.7,11.2],
      layers: [[26.4,0.35],[26.9,0.2],[27.4,0.55],[28,0.45],[28.299999999999997,0.12],[29.099999999999998,0.04]],
      color: '6e5047',
      n: 6
    },
    {
      t: 'turned',
      at: [4,11.2],
      layers: [[26.4,0.35],[26.9,0.2],[27.4,0.55],[28,0.45],[28.299999999999997,0.12],[29.099999999999998,0.04]],
      color: '6e5047',
      n: 6
    },
    {
      t: 'turned',
      at: [4,19.8],
      layers: [[26.4,0.35],[26.9,0.2],[27.4,0.55],[28,0.45],[28.299999999999997,0.12],[29.099999999999998,0.04]],
      color: '6e5047',
      n: 6
    },
    {
      t: 'turned',
      at: [-4.7,19.8],
      layers: [[26.4,0.35],[26.9,0.2],[27.4,0.55],[28,0.45],[28.299999999999997,0.12],[29.099999999999998,0.04]],
      color: '6e5047',
      n: 6
    },
    { t: 'door', at: [-0.35,19.83], deg: 0, w: 2.2, h: 4, head: 'round', surround: 'pediment' },
    { t: 'window', at: [-0.35,19.84], deg: 0, y: 7, w: 2.4, h: 5, head: 'round', lights: [3,5] }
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
