// Wolf Rock Lighthouse: Wolf Rock Lighthouse off Land’s End: a lone grey granite tower with a trumpet-shaped foot, stained dark near the sea, rising from a low wave-washed rock and crowned by a flat helicopter deck on struts above the lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wolf_rock_lighthouse',
  title: 'Wolf Rock Lighthouse',
  anchor: [-5.8080369,49.9455964],
  heading: 0,
  description: 'Wolf Rock Lighthouse off Land’s End: a lone grey granite tower with a trumpet-shaped foot, stained dark near the sea, rising from a low wave-washed rock and crowned by a flat helicopter deck on struts above the lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b4b1a8', trim: 'a4a198', roof: '2c2e32', base: '56504a', glass: '2b343b', door: '3a2f28' },
  mat: { wall: 'stone_granite', trim: 'metal_painted', base: 'stone_granite' },
  masses: [],
  parts: [
    { t: 'rock', at: [3,1], w: 26, d: 17, h: 2.4, shape: 'table', rough: 0.12, seed: 9, color: '56504a' },
    { t: 'box', at: [6.5,0,0], size: [6,3.6,5], slot: 'base', color: '7a756c' },
    {
      t: 'beacon',
      at: [0,0],
      y: 0.6,
      h: 30.4,
      r: 4.7,
      top: 2.55,
      curve: 0.45,
      flare: 0.9,
      color: 'bcb9b0',
      marks: [[0,5.6,"635d52"],[5.6,8,"87827a"]],
      door: { deg: 90, w: 1.1, h: 2.2, y: 4 },
      windows: { n: 5, deg: [20,200], from: 10, to: 26, w: 0.65, h: 0.9 },
      gallery: { out: 0.85, style: 'corbel', color: '34373b' },
      lantern: {
        r: 1.8,
        h: 2.5,
        sill: 0.9,
        n: 12,
        bars: 'diamond',
        color: '34373b',
        roof: '34373b',
        top: 'dome',
        rise: 1,
        vane: false
      }
    },
    {
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: '6d7276',
      layers: [[36.9,0.6],[37.4,4.6],[38.1,4.6],[38.12,0.2]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '3c4045',
      lines: [
        [[2.95,31,0],[4.3,37.5,0],0.11],
        [[3.1,34,0],[2.19,34,2.19],0.07],
        [[4.6,39,0],[3.25,39,3.25],0.05],
        [[4.55,38,0],[4.6,39,0],0.05],
        [[2.09,31,2.09],[3.04,37.5,3.04],0.11],
        [[2.19,34,2.19],[0,34,3.1],0.07],
        [[3.25,39,3.25],[0,39,4.6],0.05],
        [[3.22,38,3.22],[3.25,39,3.25],0.05],
        [[0,31,2.95],[0,37.5,4.3],0.11],
        [[0,34,3.1],[-2.19,34,2.19],0.07],
        [[0,39,4.6],[-3.25,39,3.25],0.05],
        [[0,38,4.55],[0,39,4.6],0.05],
        [[-2.09,31,2.09],[-3.04,37.5,3.04],0.11],
        [[-2.19,34,2.19],[-3.1,34,0],0.07],
        [[-3.25,39,3.25],[-4.6,39,0],0.05],
        [[-3.22,38,3.22],[-3.25,39,3.25],0.05],
        [[-2.95,31,0],[-4.3,37.5,0],0.11],
        [[-3.1,34,0],[-2.19,34,-2.19],0.07],
        [[-4.6,39,0],[-3.25,39,-3.25],0.05],
        [[-4.55,38,0],[-4.6,39,0],0.05],
        [[-2.09,31,-2.09],[-3.04,37.5,-3.04],0.11],
        [[-2.19,34,-2.19],[0,34,-3.1],0.07],
        [[-3.25,39,-3.25],[0,39,-4.6],0.05],
        [[-3.22,38,-3.22],[-3.25,39,-3.25],0.05],
        [[0,31,-2.95],[0,37.5,-4.3],0.11],
        [[0,34,-3.1],[2.19,34,-2.19],0.07],
        [[0,39,-4.6],[3.25,39,-3.25],0.05],
        [[0,38,-4.55],[0,39,-4.6],0.05],
        [[2.09,31,-2.09],[3.04,37.5,-3.04],0.11],
        [[2.19,34,-2.19],[3.1,34,0],0.07],
        [[3.25,39,-3.25],[4.6,39,0],0.05],
        [[3.22,38,-3.22],[3.25,39,-3.25],0.05]
      ]
    },
    { t: 'rods', slot: 'trim', color: '3c4045', near: 1, lines: [[[9,3.4,1.6],[9,9.5,1.6],0.12]] }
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
