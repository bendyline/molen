// Fujita Art Museum: Fujita Art Museum in its new building: a tall white gallery block, a glazed entrance hall under a long, thin, sloping eave on the street, and the two-tier copper-roofed pagoda in the garden.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fujita_art_museum',
  title: 'Fujita Art Museum',
  anchor: [135.5252145,34.69489039],
  heading: 48.814,
  description: 'Fujita Art Museum in its new building: a tall white gallery block, a glazed entrance hall under a long, thin, sloping eave on the street, and the two-tier copper-roofed pagoda in the garden.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e9e9e6', trim: 'd8d9d6', base: '9c9c98', roof: 'b9bdbf', glass: '2e404a', door: '3a3f44' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted' },
  masses: [
    {
      of: { ring: [[21,-19],[-31.9,-19],[-31.9,12],[21,12]] },
      h: 12.6,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', pitch: 4, down: 180, over: 0 }
    },
    {
      of: { ring: [[29,-20.2],[21,-20.2],[21,13.9],[29,13.9]] },
      h: 5.2,
      floors: 1,
      y: 0.02,
      face: { style: 'curtain', bay: 1.8 },
      faces: { "1": 'blank' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[20,-21.3],[-31.9,-21.3],[-31.9,-19.1],[20,-19.1]] },
      h: 4.2,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[16,12.1],[-31.9,12.1],[-31.9,14.3],[16,14.3]] },
      h: 4.2,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-24.4,21.8],[-29.6,21.8],[-29.6,26.8],[-24.4,26.8]] },
      h: 3.4,
      y: 0.02,
      color: '6a4a36',
      face: { style: 'shoji', bay: 1.7, frame: '3a2a1e' },
      cornice: 'eaves',
      base: { h: 0.6, out: 0.5 },
      roof: { type: 'flared', pitch: 28, over: 1.6, lift: 0.5, color: '5f9480' }
    },
    {
      of: { circle: [-27,24.3,1.5,12] },
      y: 4.6,
      h: 1.6,
      color: 'e8e4d8',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-25.3,22.6],[-28.7,22.6],[-28.7,26],[-25.3,26]] },
      y: 6.1,
      h: 1.2,
      color: '6a4a36',
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'flared', pitch: 34, over: 1.5, lift: 0.55, color: '5f9480' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b9bdbf',
      faces: [
        [[18,9.6,-21.2],[18,9.6,14.4],[36,5.6,14.4],[36,5.6,-21.2]],
        [[36,5.5,-21.2],[36,5.5,14.4],[29,5.25,14.4],[29,5.25,-21.2]],
        [[18,9.6,14.4],[18,5.25,14.4],[29,5.25,14.4],[36,5.55,14.4]],
        [[18,5.25,-21.2],[18,9.6,-21.2],[36,5.55,-21.2],[29,5.25,-21.2]],
        [[18,5.25,14.4],[18,9.6,14.4],[18,9.6,-21.2],[18,5.25,-21.2]]
      ]
    },
    {
      t: 'rods',
      color: '8a8e90',
      lines: [
        [[31.5,0,-19],[31.5,5.4,-19],0.09],
        [[31.5,0,-12],[31.5,5.4,-12],0.09],
        [[31.5,0,-5],[31.5,5.4,-5],0.09],
        [[31.5,0,2],[31.5,5.4,2],0.09],
        [[31.5,0,9],[31.5,5.4,9],0.09],
        [[31.5,0,13],[31.5,5.4,13],0.09]
      ]
    },
    { t: 'door', mass: 1, edge: 3, u: 0.5, w: 2.4, h: 2.8, steps: 0, head: 'flat' },
    { t: 'boxes', slot: 'trim', color: '7a9a94', at: [[31.2,0,6,1,1.6,7]] },
    {
      t: 'turned',
      at: [-27,24.3],
      slot: 'trim',
      color: '55605a',
      layers: [[8.2,0.45],[9,0.2],[9.4,0.14],[11.8,0.1],[12.2,0.04]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '55605a',
      at: [[-27,9.3,24.3,0.75,0.1,0.75],[-27,9.8,24.3,0.75,0.1,0.75],[-27,10.3,24.3,0.75,0.1,0.75],[-27,10.8,24.3,0.75,0.1,0.75],[-27,11.3,24.3,0.75,0.1,0.75]]
    }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
