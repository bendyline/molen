// Laguna Diversion Dam: Laguna: a very low, wide rock weir, its paved top along the upstream side and a long gentle apron below it, running across the valley, and at its north-west end a gate house of concrete piers and hoists beside a small pavilion with a red hip roof. Pavilion position is estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'laguna_diversion_dam',
  title: 'Laguna Diversion Dam',
  anchor: [-114.49432164,32.82334578],
  heading: 45.15,
  description: 'Laguna: a very low, wide rock weir, its paved top along the upstream side and a long gentle apron below it, running across the valley, and at its north-west end a gate house of concrete piers and hoists beside a small pavilion with a red hip roof. Pavilion position is estimated.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -784.1,
    z: -55.5,
    step: 27,
    nx: 58,
    h: [3,2,2.6,4,2.9,2.2,2.2,2.2,2.2,2.2,2.3,2.3,2.2,2.2,2.2,2.2,2.3,2.3,2.4,2,1.7,1.9,2,2,2,2,1.9,1.8,1.8,2,2.1,2.3,2.5,2.5,2.6,2.7,2.7,2.7,2.7,2.7,2.7,2.7,2.6,2.6,2.4,2.5,2.6,2.7,2.8,2.7,2.7,2.7,2.6,2.8,2.8,2.8,2.8,2.8,3.3,2.1,3.4,4,2.7,2.1,2,1.9,1.9,1.9,1.9,1.9,1.9,2,2,2.1,2.3,2.2,1.8,1.2,1,1.2,1.3,1.3,1.3,1.1,1,1,1,1.2,1.3,1.4,1.6,1.8,2,2.1,2.2,2.4,2.5,2.4,2.3,2.1,1.9,1.7,1.7,1.8,1.9,2.1,2.3,2.5,2.6,2.6,2.7,2.7,2.7,2.7,2.7,2.9,2.6,0,4,3.5,-1,-1.3,-1.3,-1.4,-1.4,-1.4,-1.4,-1.4,-0.9,-1,-1.4,-0.8,-1.2,-1.5,-1.4,-0.9,-1,-0.9,-0.7,-0.7,-1.2,-1.3,-1.4,-1.3,-1.3,-1.4,-1,-1.3,-1.4,-1.4,-0.6,-0.1,-0.2,-0.2,-0.4,-1,-1.1,-1.2,-1.2,-1.3,-1.1,-1.1,-1.1,-1.1,-1,-1,-0.9,-0.9,-0.8,-0.8,-0.8,-0.1,2.2,2.8,1.4,-2.2,5.8,1.5,-1,-1.3,-1.3,-1.4,-1.4,-1.4,-1.4,-1.4,-0.9,-1,-1.4,-0.8,-1.2,-1.5,-1.4,-0.9,-1,-0.9,-0.7,-0.7,-1.2,-1.3,-1.4,-1.3,-1.3,-1.4,-1,-1.3,-1.4,-1.4,-0.6,-0.1,-0.2,-0.2,-0.4,-1,-1.1,-1.2,-1.2,-1.3,-1.1,-1.1,-1.1,-1.1,-1,-1,-0.9,-0.9,-0.8,-0.8,-0.8,-0.1,2.1,3,-0.8,-2.3,4.6,-0.8,-1.7,-1.6,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.5,-1.4,-1.8,-1.6,-1.6,-1.7,-1.7,-1.6,-1.6,-1.6,-1.6,-1.5,-1.7,-1.7,-1.7,-1.7,-1.7,-1.8,-1.5,-1.7,-1.7,-1.8,-1.3,-1,-1.3,-1.4,-1.6,-1.7,-1.8,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.8,-1.7,-1.7,-1.7,-1.7,-1,2.7,3.9,-1.2,-2.4,-0.2,-1.5,-1.1,-1.4,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-0.7,2.8,4,-1.3,-2.6,0,-0.1,-0.8,-1.2,-1.5,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-0.8,2.2,3,-1.3,-2.5,-1,-0.5,-0.7,-1.1,-1.4,-1.5,-1.7,-1.8,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-0.9,0.3,-0.1]
  }
};

const design = {
  masses: [
    {
      h: 4.5,
      floors: 1,
      face: { style: 'modern', bay: 3, w: 2 },
      roof: { type: 'hip', pitch: 28, over: 1, color: 'a94f38' },
      color: 'd8d2c0',
      of: { ring: [[-745.4,-24.9],[-739,-35.5],[-728.4,-29.2],[-734.7,-18.6]] }
    }
  ],
  parts: [
    {
      t: 'dam',
      type: 'embankment',
      path: [[-690.1,-21.4],[8.5,-17.5],[729.7,-22.3]],
      down: [0.7,282.8],
      y: 2.5,
      h: 8,
      walk: 16,
      batter: 14,
      up: 2.5,
      color: 'a89c86',
      road: 'b3a996',
      parapet: false
    },
    {
      t: 'dam',
      type: 'gravity',
      path: [[-779.9,2.7],[-734,0.5]],
      down: [-749.3,101],
      y: 6,
      h: 12,
      walk: 8,
      batter: 0.25,
      color: 'bdb6a0',
      spill: [
        {
          at: 23,
          w: 38,
          bays: 3,
          gate: 5.5,
          pier: 2.6,
          gateColor: '3f4a44',
          chute: false,
          rise: 0.4,
          hoist: { h: 5, d: 4, color: 'a8ab95' }
        }
      ]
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
