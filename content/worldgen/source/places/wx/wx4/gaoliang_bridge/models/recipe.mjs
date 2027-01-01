// Gaoliang Bridge: Gaoliang Bridge: a short gently humped bridge of one shallow round arch with pale stone balustrades. No photograph of the bridge was available (the pictures show the neighbourhood); arch size and balustrade are estimates from the recorded description and the 26 m length.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gaoliang_bridge',
  title: 'Gaoliang Bridge',
  anchor: [116.345274,39.942201],
  heading: -40,
  description: 'Gaoliang Bridge: a short gently humped bridge of one shallow round arch with pale stone balustrades. No photograph of the bridge was available (the pictures show the neighbourhood); arch size and balustrade are estimates from the recorded description and the 26 m length.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  masses: [],
  tone: { base: 'aeaa9f', wall: 'aeaa9f', trim: 'cbc8bd' },
  mat: { base: 'stone_marble', wall: 'stone_marble', trim: 'stone_marble' },
  parts: [
    {
      t: 'archbridge',
      path: [[-13,0,0],[-4.5,0.95,0],[0,1.2,0],[4.5,0.95,0],[13,0,0]],
      w: 5.9,
      drop: 7,
      spans: [[0,9.4,3.2,0.55]],
      ring: 0.6,
      ringColor: 'c6c3b8',
      course: { h: 0.25, out: 0.22 },
      deck: '8f8c84',
      parapet: { style: 'solid', h: 0.6, t: 0.22, color: 'c2bfb4' }
    },
    {
      t: 'boxes',
      at: [[-13,0,-2.82,0.26,1.1,0.26,0],[-11.38,0.18,-2.82,0.26,1.1,0.26,0],[-9.75,0.36,-2.82,0.26,1.1,0.26,0],[-8.13,0.54,-2.82,0.26,1.1,0.26,0],[-6.5,0.73,-2.82,0.26,1.1,0.26,0],[-4.88,0.91,-2.82,0.26,1.1,0.26,0],[-3.25,1.02,-2.82,0.26,1.1,0.26,0],[-1.63,1.11,-2.82,0.26,1.1,0.26,0],[0,1.2,-2.82,0.26,1.1,0.26,0],[1.63,1.11,-2.82,0.26,1.1,0.26,0],[3.25,1.02,-2.82,0.26,1.1,0.26,0],[4.88,0.91,-2.82,0.26,1.1,0.26,0],[6.5,0.73,-2.82,0.26,1.1,0.26,0],[8.13,0.54,-2.82,0.26,1.1,0.26,0],[9.75,0.36,-2.82,0.26,1.1,0.26,0],[11.38,0.18,-2.82,0.26,1.1,0.26,0],[13,0,-2.82,0.26,1.1,0.26,0],[-13,0,2.82,0.26,1.1,0.26,0],[-11.38,0.18,2.82,0.26,1.1,0.26,0],[-9.75,0.36,2.82,0.26,1.1,0.26,0],[-8.13,0.54,2.82,0.26,1.1,0.26,0],[-6.5,0.73,2.82,0.26,1.1,0.26,0],[-4.88,0.91,2.82,0.26,1.1,0.26,0],[-3.25,1.02,2.82,0.26,1.1,0.26,0],[-1.63,1.11,2.82,0.26,1.1,0.26,0],[0,1.2,2.82,0.26,1.1,0.26,0],[1.63,1.11,2.82,0.26,1.1,0.26,0],[3.25,1.02,2.82,0.26,1.1,0.26,0],[4.88,0.91,2.82,0.26,1.1,0.26,0],[6.5,0.73,2.82,0.26,1.1,0.26,0],[8.13,0.54,2.82,0.26,1.1,0.26,0],[9.75,0.36,2.82,0.26,1.1,0.26,0],[11.38,0.18,2.82,0.26,1.1,0.26,0],[13,0,2.82,0.26,1.1,0.26,0]],
      color: 'cfccc1',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-13,0.92,-2.82],[-4.5,1.87,-2.82],0.1],
        [[-4.5,1.87,-2.82],[0,2.12,-2.82],0.1],
        [[0,2.12,-2.82],[4.5,1.87,-2.82],0.1],
        [[4.5,1.87,-2.82],[13,0.92,-2.82],0.1],
        [[-13,0.92,2.82],[-4.5,1.87,2.82],0.1],
        [[-4.5,1.87,2.82],[0,2.12,2.82],0.1],
        [[0,2.12,2.82],[4.5,1.87,2.82],0.1],
        [[4.5,1.87,2.82],[13,0.92,2.82],0.1]
      ],
      color: 'cfccc1',
      near: 1
    },
    {
      t: 'boxes',
      at: [[-13,1.1,-2.82,0.195,0.25,0.195,0],[-11.38,1.28,-2.82,0.195,0.25,0.195,0],[-9.75,1.46,-2.82,0.195,0.25,0.195,0],[-8.13,1.64,-2.82,0.195,0.25,0.195,0],[-6.5,1.83,-2.82,0.195,0.25,0.195,0],[-4.88,2.01,-2.82,0.195,0.25,0.195,0],[-3.25,2.12,-2.82,0.195,0.25,0.195,0],[-1.63,2.21,-2.82,0.195,0.25,0.195,0],[0,2.3,-2.82,0.195,0.25,0.195,0],[1.63,2.21,-2.82,0.195,0.25,0.195,0],[3.25,2.12,-2.82,0.195,0.25,0.195,0],[4.88,2.01,-2.82,0.195,0.25,0.195,0],[6.5,1.83,-2.82,0.195,0.25,0.195,0],[8.13,1.64,-2.82,0.195,0.25,0.195,0],[9.75,1.46,-2.82,0.195,0.25,0.195,0],[11.38,1.28,-2.82,0.195,0.25,0.195,0],[13,1.1,-2.82,0.195,0.25,0.195,0],[-13,1.1,2.82,0.195,0.25,0.195,0],[-11.38,1.28,2.82,0.195,0.25,0.195,0],[-9.75,1.46,2.82,0.195,0.25,0.195,0],[-8.13,1.64,2.82,0.195,0.25,0.195,0],[-6.5,1.83,2.82,0.195,0.25,0.195,0],[-4.88,2.01,2.82,0.195,0.25,0.195,0],[-3.25,2.12,2.82,0.195,0.25,0.195,0],[-1.63,2.21,2.82,0.195,0.25,0.195,0],[0,2.3,2.82,0.195,0.25,0.195,0],[1.63,2.21,2.82,0.195,0.25,0.195,0],[3.25,2.12,2.82,0.195,0.25,0.195,0],[4.88,2.01,2.82,0.195,0.25,0.195,0],[6.5,1.83,2.82,0.195,0.25,0.195,0],[8.13,1.64,2.82,0.195,0.25,0.195,0],[9.75,1.46,2.82,0.195,0.25,0.195,0],[11.38,1.28,2.82,0.195,0.25,0.195,0],[13,1.1,2.82,0.195,0.25,0.195,0]],
      color: 'cfccc1',
      near: 2
    }
  ],
  ground: false,
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
