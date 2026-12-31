// Bay Bridge Troll: A small black welded-steel troll striding along a ledge under the Bay Bridge with a spyglass to its eye.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bay_bridge_troll',
  title: 'Bay Bridge Troll',
  anchor: [-122.3601389,37.8146111],
  heading: 0,
  description: 'A small black welded-steel troll striding along a ledge under the Bay Bridge with a spyglass to its eye.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  tone: { base: '8f8a7e', trim: 'cfccc3', metal: '3a3b36' },
  mat: { base: 'stone_granite', trim: 'stone_limestone' },
  parts: [
    { t: 'box', at: [0,0,-0.02], size: [0.72,0.1,0.24], color: '8d8e8a', slot: 'base' },
    {
      t: 'sculpt',
      at: [0,0],
      y: 0.1,
      h: 0.5,
      tall: 0.5,
      color: '17181a',
      detail: 0.8,
      shapes: [
        { limb: [[-0.02,0.2,0,0.028],[0,0.33,0,0.038]], k: 0.01 },
        { ball: [0.035,0.4,0], r: [0.048,0.045,0.043] },
        { limb: [[0.075,0.405,0,0.012],[0.2,0.385,0,0.02]], k: 0.004 },
        { limb: [[0.01,0.31,0.04,0.015],[0.07,0.3,0.065,0.012],[0.11,0.385,0.012,0.012]], k: 0.005 },
        { limb: [[0,0.31,-0.04,0.015],[-0.07,0.27,-0.06,0.012],[-0.13,0.31,-0.05,0.012]], k: 0.005 },
        {
          limb: [[-0.015,0.2,0.02,0.022],[0.06,0.12,0.03,0.017],[0.045,0.012,0.035,0.012],[0.095,0.01,0.035,0.012]],
          k: 0.008
        },
        {
          limb: [[-0.025,0.2,-0.02,0.022],[-0.07,0.11,-0.035,0.017],[-0.18,0.09,-0.04,0.012],[-0.2,0.14,-0.04,0.01]],
          k: 0.008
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
