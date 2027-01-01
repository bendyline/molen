// Penrhos Feilw Standing Stones: Two tall thin standing stones of greenish grey schist about 3 m high, a few paces apart in a flat field.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'penrhos_feilw_standing_stones',
  title: 'Penrhos Feilw Standing Stones',
  anchor: [-4.6617529,53.2956951],
  heading: -39,
  description: 'Two tall thin standing stones of greenish grey schist about 3 m high, a few paces apart in a flat field.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  mat: { base: 'stone_granite', roof2: 'gravel', wall: 'stone_drywall', trim: 'stone_granite' },
  parts: [
    {
      t: 'rock',
      at: [1.7,0],
      w: 1.2,
      d: 0.46,
      h: 3.15,
      deg: 0,
      color: '7f8670',
      shape: [[0,0.96],[0.2,1.04],[0.44,0.96],[0.62,0.84],[0.8,0.72],[0.93,0.5],[1,0.18]],
      seed: 2,
      rough: 0.085,
      lean: [-0.1,-0.004],
      top: '9a8f3c'
    },
    {
      t: 'rock',
      at: [-1.7,0],
      w: 1,
      d: 0.42,
      h: 2.95,
      deg: 11,
      color: '8a8e7a',
      shape: [[0,1.02],[0.18,0.88],[0.4,0.9],[0.66,0.86],[0.84,0.7],[0.93,0.56],[1,0.26]],
      seed: 9,
      rough: 0.085,
      lean: [0.156,-0.002],
      top: '8f8844'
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
