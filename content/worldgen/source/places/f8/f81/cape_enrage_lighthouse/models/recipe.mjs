// Cape Enrage Lighthouse: Cape Enrage Lighthouse on the Bay of Fundy: a short square tapering tower of white shingles with a flared cornice, a square gallery with a red rail and a small red-capped octagonal lantern on the end of a high headland.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_enrage_lighthouse',
  title: 'Cape Enrage Lighthouse',
  anchor: [-64.7798692,45.5939382],
  heading: 12,
  description: 'Cape Enrage Lighthouse on the Bay of Fundy: a short square tapering tower of white shingles with a flared cornice, a square gallery with a red rail and a small red-capped octagonal lantern on the end of a high headland.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f1f0ea', trim: 'eceae3', roof: 'b4332a', base: 'a7a297', glass: '36444c', door: 'b4332a' },
  mat: { wall: 'wood_painted_shingle', trim: 'wood_painted_lap', base: 'concrete_plain' },
  masses: [],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 6.4,
      r: 2.6,
      top: 1.75,
      n: 4,
      curve: 0,
      color: 'f2f1eb',
      door: { deg: 270, w: 0.95, h: 2, color: 'b4332a' },
      windows: { n: 1, deg: 0, from: 3, to: 3.8, w: 0.6, h: 0.8 },
      gallery: { out: 0.75, style: 'corbel', color: 'b4332a', deck: 'eceae3' },
      lantern: {
        r: 1.15,
        h: 1.35,
        sill: 0.55,
        n: 8,
        color: 'f0eee8',
        sillColor: 'f0eee8',
        roof: 'b4332a',
        top: 'dome',
        rise: 0.9,
        ball: 0.3,
        vane: false
      }
    },
    {
      t: 'rods',
      color: '8f969a',
      lines: [
        [[-4.5,0.7,-4],[4.5,0.7,-4],0.03],
        [[-4.5,1.3,-4],[4.5,1.3,-4],0.03],
        [[-4.5,-0.2,-4],[-4.5,1.35,-4],0.04],
        [[-2.25,-0.2,-4],[-2.25,1.35,-4],0.04],
        [[0,-0.2,-4],[0,1.35,-4],0.04],
        [[2.25,-0.2,-4],[2.25,1.35,-4],0.04],
        [[4.5,0.7,-4],[4.5,0.7,4],0.03],
        [[4.5,1.3,-4],[4.5,1.3,4],0.03],
        [[4.5,-0.2,-4],[4.5,1.35,-4],0.04],
        [[4.5,-0.2,-2],[4.5,1.35,-2],0.04],
        [[4.5,-0.2,0],[4.5,1.35,0],0.04],
        [[4.5,-0.2,2],[4.5,1.35,2],0.04],
        [[4.5,0.7,4],[-4.5,0.7,4],0.03],
        [[4.5,1.3,4],[-4.5,1.3,4],0.03],
        [[4.5,-0.2,4],[4.5,1.35,4],0.04],
        [[2.25,-0.2,4],[2.25,1.35,4],0.04],
        [[0,-0.2,4],[0,1.35,4],0.04],
        [[-2.25,-0.2,4],[-2.25,1.35,4],0.04],
        [[-4.5,0.7,4],[-4.5,0.7,-4],0.03],
        [[-4.5,1.3,4],[-4.5,1.3,-4],0.03],
        [[-4.5,-0.2,4],[-4.5,1.35,4],0.04],
        [[-4.5,-0.2,2],[-4.5,1.35,2],0.04],
        [[-4.5,-0.2,0],[-4.5,1.35,0],0.04],
        [[-4.5,-0.2,-2],[-4.5,1.35,-2],0.04]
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
