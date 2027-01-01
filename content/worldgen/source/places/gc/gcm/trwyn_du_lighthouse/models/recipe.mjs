// Trwyn Du Lighthouse: Trwyn Du lighthouse off Penmon Point, Anglesey: a tower standing in the sea, banded black and white, on a flaring stone foot, with a black castellated gallery and a white lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trwyn_du_lighthouse',
  title: 'Trwyn Du Lighthouse',
  anchor: [-4.04065745,53.3129539],
  heading: 0,
  description: 'Trwyn Du lighthouse off Penmon Point, Anglesey: a tower standing in the sea, banded black and white, on a flaring stone foot, with a black castellated gallery and a white lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'f0efe9', trim: '23262a', roof: 'e8e7e1', base: '9a8c6a', glass: '39454d', door: '8a6a4a' },
  mat: { wall: 'stone_ashlar', trim: 'metal_painted', roof: 'metal_painted', base: 'stone_sandstone' },
  masses: [],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 24,
      slot: 'base',
      layers: [[-7,6.6],[0,5.75],[1.4,5.35],[1.45,5.15],[4,4.6],[4.05,4.3]]
    },
    {
      t: 'beacon',
      at: [0,0],
      y: 4,
      h: 18.2,
      r: 4.45,
      top: 2.75,
      curve: 1.3,
      color: 'f0efe9',
      marks: [[0,4.2,"23262a"],[8.2,12.4,"23262a"]],
      door: false,
      windows: { n: 2, from: 10, to: 14.5, w: 0.6, h: 0.9, deg: [30] },
      gallery: { out: 0.85, style: 'corbel', rail: 'solid', color: '23262a', deck: '23262a' },
      iron: '23262a',
      lantern: { r: 1.9, h: 2.8, n: 12, color: 'eeede7', sillColor: 'eeede7', roof: 'eeede7', top: 'cone', rise: 1.6, vane: true }
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '23262a',
      near: 1,
      at: [[0,23.15,3.45,0.7,0.7,0.4,0],[1.32,23.15,3.19,0.7,0.7,0.4,22.5],[2.44,23.15,2.44,0.7,0.7,0.4,45],[3.19,23.15,1.32,0.7,0.7,0.4,67.5],[3.45,23.15,0,0.7,0.7,0.4,90],[3.19,23.15,-1.32,0.7,0.7,0.4,112.5],[2.44,23.15,-2.44,0.7,0.7,0.4,135],[1.32,23.15,-3.19,0.7,0.7,0.4,157.5],[0,23.15,-3.45,0.7,0.7,0.4,180],[-1.32,23.15,-3.19,0.7,0.7,0.4,202.5],[-2.44,23.15,-2.44,0.7,0.7,0.4,225],[-3.19,23.15,-1.32,0.7,0.7,0.4,247.5],[-3.45,23.15,0,0.7,0.7,0.4,270],[-3.19,23.15,1.32,0.7,0.7,0.4,292.5],[-2.44,23.15,2.44,0.7,0.7,0.4,315],[-1.32,23.15,3.19,0.7,0.7,0.4,337.5]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'c8c8c2',
      near: 1,
      lines: [
        [[0,23.7,3.2],[0.99,23.7,3.04],0.05],
        [[0,22.2,3.2],[0,23.7,3.2],0.045],
        [[0.99,23.7,3.04],[1.88,23.7,2.59],0.05],
        [[0.99,22.2,3.04],[0.99,23.7,3.04],0.045],
        [[1.88,23.7,2.59],[2.59,23.7,1.88],0.05],
        [[1.88,22.2,2.59],[1.88,23.7,2.59],0.045],
        [[2.59,23.7,1.88],[3.04,23.7,0.99],0.05],
        [[2.59,22.2,1.88],[2.59,23.7,1.88],0.045],
        [[3.04,23.7,0.99],[3.2,23.7,0],0.05],
        [[3.04,22.2,0.99],[3.04,23.7,0.99],0.045],
        [[3.2,23.7,0],[3.04,23.7,-0.99],0.05],
        [[3.2,22.2,0],[3.2,23.7,0],0.045],
        [[3.04,23.7,-0.99],[2.59,23.7,-1.88],0.05],
        [[3.04,22.2,-0.99],[3.04,23.7,-0.99],0.045],
        [[2.59,23.7,-1.88],[1.88,23.7,-2.59],0.05],
        [[2.59,22.2,-1.88],[2.59,23.7,-1.88],0.045],
        [[1.88,23.7,-2.59],[0.99,23.7,-3.04],0.05],
        [[1.88,22.2,-2.59],[1.88,23.7,-2.59],0.045],
        [[0.99,23.7,-3.04],[0,23.7,-3.2],0.05],
        [[0.99,22.2,-3.04],[0.99,23.7,-3.04],0.045],
        [[0,23.7,-3.2],[-0.99,23.7,-3.04],0.05],
        [[0,22.2,-3.2],[0,23.7,-3.2],0.045],
        [[-0.99,23.7,-3.04],[-1.88,23.7,-2.59],0.05],
        [[-0.99,22.2,-3.04],[-0.99,23.7,-3.04],0.045],
        [[-1.88,23.7,-2.59],[-2.59,23.7,-1.88],0.05],
        [[-1.88,22.2,-2.59],[-1.88,23.7,-2.59],0.045],
        [[-2.59,23.7,-1.88],[-3.04,23.7,-0.99],0.05],
        [[-2.59,22.2,-1.88],[-2.59,23.7,-1.88],0.045],
        [[-3.04,23.7,-0.99],[-3.2,23.7,0],0.05],
        [[-3.04,22.2,-0.99],[-3.04,23.7,-0.99],0.045],
        [[-3.2,23.7,0],[-3.04,23.7,0.99],0.05],
        [[-3.2,22.2,0],[-3.2,23.7,0],0.045],
        [[-3.04,23.7,0.99],[-2.59,23.7,1.88],0.05],
        [[-3.04,22.2,0.99],[-3.04,23.7,0.99],0.045],
        [[-2.59,23.7,1.88],[-1.88,23.7,2.59],0.05],
        [[-2.59,22.2,1.88],[-2.59,23.7,1.88],0.045],
        [[-1.88,23.7,2.59],[-0.99,23.7,3.04],0.05],
        [[-1.88,22.2,2.59],[-1.88,23.7,2.59],0.045],
        [[-0.99,23.7,3.04],[0,23.7,3.2],0.05],
        [[-0.99,22.2,3.04],[-0.99,23.7,3.04],0.045]
      ]
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
