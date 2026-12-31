// Sanctuary of Artemis Orthia: What shows of the Sanctuary of Artemis Orthia: a short stretch of coursed stone wall and low footing stones in a sandy clearing by the Eurotas.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sanctuary_of_artemis_orthia',
  title: 'Sanctuary of Artemis Orthia',
  anchor: [22.4351126,37.08286525],
  heading: 109,
  description: 'What shows of the Sanctuary of Artemis Orthia: a short stretch of coursed stone wall and low footing stones in a sandy clearing by the Eurotas.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a8987a' },
  mat: { wall: 'stone_limestone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.3,"hidden":true}],
  parts: [
    { t: 'box', at: [-2.3,0,0], size: [1.3299999999999998,0.45,1.5], color: 'a8987a', deg: 0 },
    { t: 'box', at: [-1.1,0,0], size: [0.9299999999999999,0.45,1.5], color: '998a70', deg: 0 },
    { t: 'box', at: [0.04999999999999993,0,0], size: [1.23,0.45,1.5], color: 'b4a488', deg: 0 },
    { t: 'box', at: [1.15,0,0], size: [0.8300000000000001,0.45,1.5], color: 'a8987a', deg: 0 },
    { t: 'box', at: [2.3,0,0], size: [1.3299999999999998,0.45,1.5], color: '998a70', deg: 0 },
    { t: 'box', at: [-2.3,0.46,0.02], size: [0.9299999999999999,0.42,1.35], color: '998a70', deg: 0 },
    { t: 'box', at: [-1.15,0.46,0.02], size: [1.23,0.42,1.35], color: 'b4a488', deg: 0 },
    { t: 'box', at: [-0.04999999999999977,0.46,0.02], size: [0.8300000000000001,0.42,1.35], color: 'a8987a', deg: 0 },
    { t: 'box', at: [1.0000000000000002,0.46,0.02], size: [1.13,0.42,1.35], color: '998a70', deg: 0 },
    { t: 'box', at: [2.1500000000000004,0.46,0.02], size: [1.03,0.42,1.35], color: 'b4a488', deg: 0 },
    { t: 'box', at: [-2,0.89,-0.02], size: [1.13,0.36,1.2], color: '998a70', deg: 0 },
    { t: 'box', at: [-1,0.89,-0.02], size: [0.73,0.36,1.2], color: 'b4a488', deg: 0 },
    { t: 'box', at: [-0.050000000000000044,0.89,-0.02], size: [1.03,0.36,1.2], color: 'a8987a', deg: 0 },
    { t: 'box', at: [0.95,0.89,-0.02], size: [0.8300000000000001,0.36,1.2], color: '998a70', deg: 0 },
    { t: 'box', at: [1.8499999999999999,0.89,-0.02], size: [0.8300000000000001,0.36,1.2], color: 'b4a488', deg: 0 },
    { t: 'box', at: [-5,0,2.5], size: [1.2,0.25,0.72], color: 'a8987a', deg: 0 },
    { t: 'box', at: [-6,0,-3], size: [0.9,0.33,0.54], color: '998a70', deg: 37 },
    { t: 'box', at: [4.6,0,-2.2], size: [1.4,0.41000000000000003,0.84], color: 'b4a488', deg: 74 },
    { t: 'box', at: [6.2,0,2.8], size: [0.8,0.25,0.48], color: 'a8987a', deg: 111 },
    { t: 'box', at: [1.5,0,-4.5], size: [1.1,0.33,0.66], color: '998a70', deg: 148 },
    { t: 'box', at: [-2,0,-5], size: [0.8,0.41000000000000003,0.48], color: 'b4a488', deg: 185 },
    { t: 'box', at: [3,0,4.8], size: [0.9,0.25,0.54], color: 'a8987a', deg: 222 }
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
