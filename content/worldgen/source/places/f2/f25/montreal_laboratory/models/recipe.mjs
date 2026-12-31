// Montreal Laboratory: The main pavilion of the Université de Montréal by Ernest Cormier, where the wartime Montreal Laboratory worked: long buff brick wings with a court, and a tall stepped central tower under a dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'montreal_laboratory',
  title: 'Montreal Laboratory',
  anchor: [-73.6154875,45.5029087],
  heading: -0.352065,
  description: 'The main pavilion of the Université de Montréal by Ernest Cormier, where the wartime Montreal Laboratory worked: long buff brick wings with a court, and a tall stepped central tower under a dome.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-5.7,137.43],[-5.76,146.36],[-1.06,146.41],[-1.14,137.08],[3.96,137],[3.88,114.95],[47.97,114.81],[47.95,103.21],[56.43,103.22],[56.35,96.35],[59.66,96.24],[58.7,75.42],[47.3,75.37],[48.2,58.99],[55.55,58.96],[54.71,26.95],[63.71,24.75],[63.64,20.32],[97.94,20.21],[97.59,-11.1],[63.42,-11.26],[63.35,-15.69],[58.99,-15.43],[58.83,-18.27],[55.79,-18.05],[55.57,-49.62],[48.95,-49.42],[48.8,-52.26],[78,-52.28],[78.19,-59.04],[73.51,-66.91],[63.18,-67.12],[60.3,-72.53],[61.34,-81.83],[56.89,-86.67],[56.47,-93.87],[49.52,-93.99],[49.6,-106.51],[6.57,-106.53],[7.09,-128.78],[3.76,-137.82],[-4.04,-137.85],[-6.02,-128.65],[-53.56,-126.35],[-53.55,-119.66],[-44.09,-117.57],[-44.12,-86.12],[-54.09,-82.9],[-53.95,-75.83],[-46.21,-74.21],[-44.67,-42.68],[-54.55,-39.26],[-54.14,-32.06],[-4.96,-28.05],[-4.95,-18.91],[2.21,-18.87],[5.7,-50.02],[40.21,-49.55],[39.42,-18.93],[37.2,-17.68],[39.02,57.67],[4.51,57.2],[2.12,26.42],[-6.1,25.87],[-6.83,34.83],[-46.61,35.18],[-46.52,37.82],[-50.91,37.43],[-52.01,48.98],[-45.79,48.93],[-45.83,56.07],[-48.22,56.28],[-48.28,80.39],[-51.58,80.48],[-51.4,90.68],[-48.29,90.64],[-47.95,123.74],[-52.19,123.74],[-52.2,134.66]]
    }
  ],
  parts: [],
  ground: {
    x: -58.5,
    z: -141.9,
    step: 13,
    nx: 14,
    h: [-6.5,-5.1,-4.2,-3.5,-2.3,-0.3,2.4,5,6.9,8.3,9.8,11.4,12.7,13.8,-6.4,-5,-3.9,-3.1,-2.2,-0.6,1.7,4.2,6.3,7.8,9.3,10.9,12.1,13.2,-6.3,-5,-3.7,-2.9,-1.9,-0.5,1.4,3.7,5.6,7.2,8.8,10.3,11.5,12.5,-6.2,-4.9,-3.5,-2.6,-1.5,-0.1,1.6,3.4,5.1,6.8,8.2,9.6,10.8,11.8,-6.2,-4.8,-3.4,-2.2,-1,0.3,1.7,3.3,5,6.5,7.7,8.9,10.1,11.1,-6,-4.7,-3.3,-2.1,-0.8,0.7,1.8,3.2,4.9,6.3,7.3,8.3,9.3,10.4,-5.8,-4.6,-3.3,-2,-0.6,0.7,1.9,3.2,4.6,6,7,7.7,8.6,9.6,-5.6,-4.4,-3.1,-1.8,-0.5,0.6,1.8,3,4.3,5.6,6.7,7.4,8.1,9,-5.6,-4.2,-3,-1.6,-0.4,0.6,1.7,2.9,4.1,5.3,6.4,7.2,7.9,8.6,-5.6,-4.1,-3,-1.6,-0.3,0.8,1.7,2.8,4,5.2,6.1,6.9,7.6,8.4,-5.7,-4.2,-3,-1.8,-0.5,0.8,1.7,2.7,3.9,5,6,6.8,7.4,8.1,-5.7,-4.3,-3.1,-1.9,-0.7,0.6,1.6,2.5,3.7,4.9,6.1,6.9,7.3,7.8,-5.9,-4.5,-3.2,-2,-0.8,0.4,1.5,2.5,3.5,4.7,6,7,7.5,7.5,-6.3,-4.8,-3.4,-2.1,-0.9,0.3,1.5,2.6,3.6,4.5,5.8,6.9,7.4,7.5,-6.5,-5.1,-3.6,-2.3,-1.1,0.2,1.4,2.6,3.7,4.9,5.8,6.6,7.2,7.4,-6.7,-5.2,-3.7,-2.5,-1.3,0,1.2,2.4,3.8,5.1,6,6.5,6.9,7.3,-6.8,-5.2,-3.8,-2.6,-1.4,-0.2,1,2.2,3.7,5.2,6.1,6.5,7,7.4,-6.7,-5.3,-4,-2.8,-1.5,-0.3,0.8,2,3.6,5,5.9,6.7,7.2,7.3,-6.7,-5.5,-4.2,-3,-1.8,-0.6,0.6,2.1,3.6,4.9,5.9,6.7,7.3,7.3,-6.9,-5.6,-4.4,-3.2,-2.1,-1.1,0.3,1.8,3.5,5,6,6.8,7.3,7.3,-6.9,-5.5,-4.2,-3.2,-2.4,-1.7,-0.3,1.1,3,4.8,6.1,7,7.3,7.3,-7,-5.4,-4,-3.2,-2.7,-2,-0.9,0.6,2.5,4.5,6.1,7.1,7.3,7.2,-7.2,-5.4,-3.9,-3,-2.7,-2.3,-1.4,0.1,2.1,4.2,6.1,7.1,7.3,7.2,-7.7,-5.7,-4,-2.9,-2.6,-2.5,-2,-0.5,1.9,4.1,5.8,6.8,7.2,7.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'bea070', trim: 'd6ccb4', roof: '8a867c', base: '8c867a', glass: '34404c', door: '3a3026', metal: '7c9488' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 21,
      floors: 5,
      face: { style: 'modern', bay: 3.4, w: 1.3, h: 0.58, sillAt: 0.22, frame: 'd8d0bc' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [49,5,20,40,0] },
      h: 31,
      floors: 7,
      face: { style: 'modern', bay: 2.6, w: 1.1, h: 0.72, sillAt: 0.14, frame: 'd8d0bc' },
      pilasters: { bay: 2.6, w: 0.7, d: 0.3, caps: false, under: -0.2, color: 'bea070', slot: 'wall' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [49,5,21,21,0] },
      h: 56,
      floors: 13,
      y: 0.04,
      face: { style: 'modern', bay: 2.6, w: 1.1, h: 0.72, sillAt: 0.14, frame: 'd8d0bc' },
      pilasters: { bay: 2.6, w: 0.7, d: 0.3, caps: false, under: -0.8, color: 'bea070', slot: 'wall' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [49,5,16,16,0] },
      y: 56,
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 2.6, w: 1.1, h: 0.72, sillAt: 0.14, frame: 'd8d0bc' },
      pilasters: { bay: 2.6, w: 0.7, d: 0.3, caps: false, under: -0.8, color: 'bea070', slot: 'wall' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { circle: [49,5,6.6,8,22.5] },
      y: 65,
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.75, frame: 'd8d0bc' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [49,5,5.4,16,0] },
      y: 72,
      h: 1.6,
      face: 'blank',
      base: false,
      color: 'd6ccb4',
      cornice: 'simple',
      roof: { type: 'dome', rise: 5.6, over: 0.15, color: 'a8aca4', ribs: '8c928a' }
    },
    {
      of: { circle: [49,5,1.4,8,22.5] },
      y: 78.6,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'd6ccb4',
      cornice: 'simple',
      roof: { type: 'dome', rise: 1.6, over: 0.2, color: '8a9a90' }
    }
  ],
  parts: [
    { t: 'box', at: [38.8,30,-5.199999999999999], size: [3.6,20,3.6], color: 'bea070', deg: 0, slot: 'wall' },
    { t: 'box', at: [38.8,30,15.2], size: [3.6,20,3.6], color: 'bea070', deg: 0, slot: 'wall' },
    { t: 'box', at: [59.2,30,-5.199999999999999], size: [3.6,20,3.6], color: 'bea070', deg: 0, slot: 'wall' },
    { t: 'box', at: [59.2,30,15.2], size: [3.6,20,3.6], color: 'bea070', deg: 0, slot: 'wall' },
    { t: 'door', at: [38.65,5], deg: -90, w: 3.4, h: 5.2, surround: 'flat' },
    { t: 'rods', color: '6a6e68', lines: [[[49,82,5],[49,87,5],0.14]] }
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
