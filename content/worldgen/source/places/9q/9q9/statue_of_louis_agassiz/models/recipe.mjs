// Statue of Louis Agassiz: White marble figure of a bearded scholar in a long coat on a carved sandstone corbel; it stood on the front of Jordan Hall at Stanford until 2020.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'statue_of_louis_agassiz',
  title: 'Statue of Louis Agassiz',
  anchor: [-122.170758,37.428787],
  heading: 0,
  description: 'White marble figure of a bearded scholar in a long coat on a carved sandstone corbel; it stood on the front of Jordan Hall at Stanford until 2020.',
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
    {
      t: 'turned',
      at: [0,0],
      layers: [[0,0.16],[0.25,0.22],[0.42,0.34],[0.55,0.52],[0.66,0.5]],
      color: '96856c',
      slot: 'trim',
      n: 8
    },
    { t: 'box', at: [0,0.66,0], size: [1.15,0.16,1], color: 'a8977a', slot: 'trim' },
    { t: 'box', at: [0,0.82,0], size: [0.9,0.14,0.78], color: 'b4a589', slot: 'trim' },
    {
      t: 'statue',
      at: [0,0],
      y: 0.96,
      h: 2.3,
      pedestal: [0,0],
      wear: 'coat',
      color: 'e6e2d8',
      hair: 'long',
      beard: true,
      pose: 'walk',
      detail: 3,
      arms: [
        [[0.165,0.62,-0.02],[0.16,0.49,0.05],[0.155,0.45,0.07]],
        [[0.19,0.64,0.02],[0.07,0.66,0.12],[0.035,0.68,0.125]]
      ],
      hold: [null,"book"],
      add: [{"skirt":[-0.15,-0.05],"y":[0,0.3],"low":[0.09,0.08],"top":[0.035,0.035],"folds":6,"depth":0.22}]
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
