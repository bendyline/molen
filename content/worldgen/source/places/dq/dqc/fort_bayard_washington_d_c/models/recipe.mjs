// Fort Bayard (Washington, D.C.): Only a park sign marks the vanished Civil War earthwork: a wide brown National Park Service board between a post and a taller dark pillar.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_bayard_washington_d_c',
  title: 'Fort Bayard (Washington, D.C.)',
  anchor: [-77.0912195,38.9562159],
  heading: 3.141593,
  description: 'Only a park sign marks the vanished Civil War earthwork: a wide brown National Park Service board between a post and a taller dark pillar.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '5b4a3e', trim: 'e8e2d0', base: '3a342e' },
  mat: { wall: 'metal_painted', base: 'metal_painted' },
  masses: [],
  parts: [
    { t: 'boxes', color: '5b4a3e', at: [[-1.55,0,0,0.18,2,0.16,0],[0,0.85,0,2.9,1.1,0.09,0]] },
    { t: 'boxes', color: '332e2a', at: [[1.75,0,0,0.55,2.35,0.3,0]] },
    {
      t: 'boxes',
      color: 'e8e2d0',
      at: [[0.45,1.55,0.06,1.5,0.2,0.02,0],[0.3,1.28,0.06,1.2,0.08,0.02,0],[0.35,1.1,0.06,1.3,0.05,0.02,0],[-0.55,1.05,0.06,0.04,0.75,0.02,0]]
    },
    { t: 'boxes', color: '8a3c2a', at: [[-1,1.15,0.065,0.45,0.55,0.02,0]] },
    { t: 'boxes', color: '8fa0a0', at: [[1.75,1.55,0.17,0.4,0.55,0.02,0]] }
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
