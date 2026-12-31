// Nathanael Greene Monument: A slender white marble obelisk on a tall paneled pedestal with bronze tablets, in Johnson Square.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nathanael_greene_monument',
  title: 'Nathanael Greene Monument',
  anchor: [-81.09157273,32.07993463],
  heading: 0,
  description: 'A slender white marble obelisk on a tall paneled pedestal with bronze tablets, in Johnson Square.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  tone: { base: '8f8a7e', trim: 'cfccc3', metal: '3a3b36' },
  mat: { base: 'stone_granite', trim: 'stone_marble' },
  parts: [
    { t: 'box', at: [0,0,0], size: [5.3,0.22,5.3], color: 'a9a59b', slot: 'trim' },
    { t: 'box', at: [0,0.22,0], size: [4.2,0.26,4.2], color: 'c6c3ba', slot: 'trim' },
    { t: 'box', at: [0,0.48,0], size: [2.85,0.55,2.85], color: 'dad7ce', slot: 'trim' },
    { t: 'box', at: [0,1.03,0], size: [2.55,0.25,2.55], color: 'cfccc3', slot: 'trim' },
    { t: 'box', at: [0,1.28,0], size: [2.28,3.05,2.28], color: 'dad7ce', slot: 'trim' },
    { t: 'box', at: [0,4.33,0], size: [2.55,0.18,2.55], color: 'cfccc3', slot: 'trim' },
    { t: 'box', at: [0,4.51,0], size: [2.95,0.22,2.95], color: 'dad7ce', slot: 'trim' },
    { t: 'box', at: [0,4.73,0], size: [2.3,0.22,2.3], color: 'd3d0c7', slot: 'trim' },
    { t: 'obelisk', at: [0,0], y: 4.95, w: 1.55, h: 10.45, color: 'dad7ce', slot: 'trim' },
    { t: 'box', at: [0,2,1.15], size: [1.32,2,0.07], color: '3b4036', slot: 'trim' },
    { t: 'box', at: [0,2.2,1.192], size: [1,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,2.4000000000000004,1.192], size: [0.86,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,2.6,1.192], size: [0.72,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,2.8000000000000003,1.192], size: [1,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,3,1.192], size: [0.86,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,3.2,1.192], size: [0.72,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,3.4000000000000004,1.192], size: [1,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,3.6000000000000005,1.192], size: [0.86,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    {
      t: 'sculpt',
      at: [0,1.14],
      y: 1.38,
      h: 0.5,
      tall: 0.5,
      color: '3b4036',
      deg: 0,
      near: 1,
      shapes: [{"ball":[0,0.25,0.02],"r":[0.25,0.25,0.05]},{"ball":[0,0.25,0.06],"r":[0.12,0.14,0.04]}]
    },
    { t: 'box', at: [0,2,-1.15], size: [1.32,2,0.07], color: '3b4036', slot: 'trim' },
    { t: 'box', at: [0,2.2,-1.192], size: [1,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,2.4000000000000004,-1.192], size: [0.86,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,2.6,-1.192], size: [0.72,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,2.8000000000000003,-1.192], size: [1,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,3,-1.192], size: [0.86,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,3.2,-1.192], size: [0.72,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,3.4000000000000004,-1.192], size: [1,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    { t: 'box', at: [0,3.6000000000000005,-1.192], size: [0.86,0.06,0.012], color: '8c8a70', slot: 'trim', near: 2 },
    {
      t: 'sculpt',
      at: [0,-1.14],
      y: 1.38,
      h: 0.5,
      tall: 0.5,
      color: '3b4036',
      deg: 180,
      near: 1,
      shapes: [{"ball":[0,0.25,0.02],"r":[0.25,0.25,0.05]},{"ball":[0,0.25,0.06],"r":[0.12,0.14,0.04]}]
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
