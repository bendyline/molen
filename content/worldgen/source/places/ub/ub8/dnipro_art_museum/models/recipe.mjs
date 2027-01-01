// Dnipro Art Museum: A three-storey pale green brick house on a tall grey granite base, with white window surrounds, stepped attic gables over both end bays and a canopied wooden door up a flight of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dnipro_art_museum',
  title: 'Dnipro Art Museum',
  anchor: [35.05502862,48.45715672],
  heading: 39.472,
  description: 'A three-storey pale green brick house on a tall grey granite base, with white window surrounds, stepped attic gables over both end bays and a canopied wooden door up a flight of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[18.7,10.53],[18.8,-10.84],[-18.75,-10.96],[-18.85,10.42]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'bfc0a2', trim: 'e2e0d2', roof: '6e7274', base: '6a6a6c', glass: '4a6478', door: '6a4026' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'plaster_lime', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 14.2,
      floors: [2.4,4,4,3.6],
      face: {
        style: 'classical',
        bay: 2.85,
        w: 1.15,
        h: 0.62,
        lights: [2,3],
        frame: 'eeeeea',
        surround: 'flat',
        trim: 'e8e6da',
        glass: '4a6f8c',
        rows: { "0": { style: 'cottage', w: 1, h: 0.4, bay: 2.85 } }
      },
      base: { h: 2.6, out: 0.18, color: '6a6a6c' },
      courses: [1,3],
      cornice: 'classical',
      corniceColor: 'e2e0d2',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'front',
      edge: 3,
      u: 0.075,
      shape: 'stepped',
      w: 5.4,
      h: 2.8,
      thick: 0.6,
      finial: true,
      holes: [{"x":0,"y":0.5,"w":1,"h":1.3,"head":"round"}]
    },
    {
      t: 'front',
      edge: 3,
      u: 0.925,
      shape: 'stepped',
      w: 5.4,
      h: 2.8,
      thick: 0.6,
      finial: true,
      holes: [{"x":0,"y":0.5,"w":1,"h":1.3,"head":"round"}]
    },
    { t: 'front', edge: 3, u: 0.5, shape: 'raised', w: 6.4, h: 1.5, thick: 0.5 },
    { t: 'box', at: [18.3735,2.6,10.55], size: [0.55,11.6,0.4], color: 'd6d5c2', deg: 0 },
    { t: 'box', at: [12.725999999999999,2.6,10.55], size: [0.55,11.6,0.4], color: 'd6d5c2', deg: 0 },
    { t: 'box', at: [-12.875999999999998,2.6,10.55], size: [0.55,11.6,0.4], color: 'd6d5c2', deg: 0 },
    { t: 'box', at: [-18.5235,2.6,10.55], size: [0.55,11.6,0.4], color: 'd6d5c2', deg: 0 },
    { t: 'door', edge: 3, u: 0.5, y: 2.3, w: 2.2, h: 3.2, steps: 0 },
    { t: 'canopy', edge: 3, u: 0.5, y: 5.9, w: 4.2, depth: 1.4, color: '3a3632' },
    { t: 'steps', edge: 3, u: 0.5, w: 4, h: 2.3, n: 12, out: 0.25 }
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
