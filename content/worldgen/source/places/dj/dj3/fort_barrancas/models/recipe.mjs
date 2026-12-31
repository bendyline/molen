// Fort Barrancas: Fort Barrancas: a low angular fort of dark red brick with loopholes and an arched sally port under a thick turf rampart, round a sunken parade, with the white curved walls of the older Spanish water battery beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_barrancas',
  title: 'Fort Barrancas',
  anchor: [-87.2974778,30.3478209],
  heading: 96,
  description: 'Fort Barrancas: a low angular fort of dark red brick with loopholes and an arched sally port under a thick turf rampart, round a sunken parade, with the white curved walls of the older Spanish water battery beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[26.69,-11.02],[-16.32,-40.7],[-30.81,8.76],[-30.62,8.74],[-39.71,40.01],[39.19,41.3]],
      holes: [[[26.07,32.31],[27.65,30.08],[19.19,-6.08],[-8.55,-25.97],[-11.27,-24.65],[-25.08,21.37],[-17.06,31.14]]]
    },
    {
      ring: [[72.38,2.06],[74.52,0.28],[76.61,-2.02],[78.62,-5.08],[80.51,-11.75],[80.45,-17.18],[79.49,-21.49],[69.52,-39.88],[66.02,-43.65],[61.6,-46.29],[55.17,-48.21],[50.28,-47.96],[44.75,-46.34],[31.25,-39.22],[38.36,-25.72],[49.41,-31.54],[52.2,-32.09],[56.98,-31.05],[60.71,-27.55],[63.14,-24.17],[64.96,-19.19],[65.13,-15.06],[63.24,-10.97],[60.6,-8.88],[50.87,-27.55],[40.31,-22.03],[57.16,10.13]]
    }
  ],
  parts: [],
  ground: {
    x: -43.8,
    z: -52.4,
    step: 6,
    nx: 23,
    h: [7.1,6.3,5.2,4.2,3.4,2.6,1.9,0.9,0,-0.9,-1.6,-2.3,-2.9,-3.4,-3.8,-4.2,-4.5,-4.9,-5.5,-6.1,-6.8,-7.5,-8.1,6.5,5.7,4.8,3.9,3.1,2.3,1.6,0.8,0,-0.8,-1.5,-2.2,-2.8,-3.2,-3.6,-3.9,-4.2,-4.4,-5,-5.7,-6.4,-7,-7.7,5.9,5.1,4.3,3.5,2.7,1.9,1.1,0.4,-0.3,-1,-1.6,-2.2,-2.8,-3.1,-3.5,-3.8,-3.9,-4.1,-4.6,-5.3,-6,-6.6,-7.3,5.2,4.4,3.6,2.8,2,1.2,0.5,-0.2,-0.7,-1.2,-1.8,-2.3,-2.7,-3.1,-3.5,-3.7,-3.8,-3.8,-4.2,-4.8,-5.5,-6.1,-6.9,4.6,3.8,3,2.2,1.4,0.6,-0.2,-0.8,-1.2,-1.5,-1.9,-2.3,-2.7,-2.9,-3.1,-3.2,-3.3,-3.3,-3.7,-4.2,-4.7,-5.4,-6.3,4,3.2,2.5,1.7,1,0.3,-0.3,-0.8,-1.2,-1.5,-1.9,-2.3,-2.6,-2.6,-2.5,-2.5,-2.6,-2.8,-3.2,-3.6,-4,-4.7,-5.7,3.7,3,2.2,1.5,0.7,0.2,-0.4,-0.8,-1.1,-1.5,-1.8,-2.2,-2.6,-2.4,-2,-1.7,-2,-2.3,-2.7,-3,-3.4,-4.1,-5,3.5,2.7,2,1.2,0.5,0,-0.4,-0.7,-1,-1.2,-1.5,-1.8,-2.1,-1.9,-1.6,-1.3,-1.6,-1.9,-2.3,-2.6,-3,-3.5,-4.3,3.3,2.6,1.9,1.3,0.7,0.3,0,-0.3,-0.4,-0.6,-0.7,-1.1,-1.4,-1.3,-1.1,-1,-1.2,-1.5,-1.8,-2.2,-2.5,-3,-3.7,3.1,2.6,2.1,1.6,1.1,0.7,0.4,0.1,0.1,0.1,0,-0.3,-0.6,-0.7,-0.6,-0.6,-0.8,-1.1,-1.4,-1.8,-2.1,-2.5,-3.1,3,2.6,2.2,1.8,1.4,1.1,0.9,0.6,0.6,0.6,0.5,0.3,0.1,0,-0.1,-0.2,-0.4,-0.7,-1.1,-1.4,-1.7,-2,-2.5,3,2.6,2.3,2,1.8,1.6,1.5,1.4,1.2,1.1,0.9,0.8,0.7,0.6,0.5,0.3,0,-0.3,-0.7,-1,-1.3,-1.6,-1.9,3.3,2.8,2.3,2.2,2.1,2.1,2.1,2.1,1.9,1.6,1.3,1.3,1.4,1.3,1,0.7,0.4,0.2,-0.1,-0.2,-0.4,-0.5,-0.7,3.6,3,2.4,2.4,2.5,2.5,2.5,2.6,2.4,2.2,2,1.9,1.8,1.7,1.4,1.1,0.8,0.7,0.6,0.6,0.5,0.6,0.4,4,3.4,2.7,2.8,2.8,2.8,2.9,2.9,2.8,2.8,2.7,2.5,2.4,2.2,1.8,1.5,1.2,1.2,1.3,1.4,1.5,1.5,1.3,4.4,3.8,3.1,3.1,3.1,3.2,3.2,3.2,3.3,3.3,3.3,3.2,2.9,2.7,2.5,2.3,2.1,2.2,2.4,2.4,2.4,2.3,2.1,4.9,4.2,3.5,3.4,3.5,3.5,3.6,3.6,3.6,3.7,3.7,3.7,3.5,3.4,3.3,3.3,3.2,3.3,3.5,3.5,3.3,3.1,2.8,5.3,4.6,4,3.8,3.9,3.9,3.9,4,4,4.1,4.1,4.1,4.1,4.1,4.2,4.2,4.3,4.4,4.4,4.4,4.1,3.7,3.4]
  }
};

const design = {
  tone: { wall: '96705a', base: '7a5c4a', trim: 'a89a88', glass: '17120e', roof: '7b7a50' },
  mat: { wall: 'brick', roof: 'gravel', trim: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 3.6, w: 0.45, h: 0.18, sillAt: 0.4 },
      courtFace: { style: 'arched', bay: 4.5, w: 1.6, h: 0.5 },
      cornice: 'band',
      corniceColor: 'a89a88',
      roof: { type: 'flat' }
    },
    { of: 'plan', grow: -1.7, y: 5.6, h: 1.5, face: 'blank', color: '7b7a50', cornice: 'none', roof: { type: 'flat' } },
    {
      of: 'plan:1',
      h: 3.4,
      face: 'blank',
      color: 'e2ded2',
      cornice: 'band',
      corniceColor: 'ece9df',
      roof: { type: 'flat', parapet: 0.6, color: '8c8a70' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, w: 2.8, h: 3.8, head: 'round', surround: true },
    { t: 'box', at: [1.5,0.05,-41.4], size: [3,0.35,0.3], color: '6e604c', deg: 0, near: 2 }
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
