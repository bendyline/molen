// Brunswick Nuclear Generating Station: Brunswick Nuclear Generating Station: three tall white box buildings in a row with blue-grey bases, long low white halls in front and a tall thin stack.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brunswick_nuclear_generating_station',
  title: 'Brunswick Nuclear Generating Station',
  anchor: [-78.0105572,33.9583876],
  heading: -45,
  description: 'Brunswick Nuclear Generating Station: three tall white box buildings in a row with blue-grey bases, long low white halls in front and a tall thin stack.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e8eaec', trim: 'aab4bd', base: '8497ab', roof: 'c4c6c6' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-27,0,46,40,0] },
      h: 48,
      color: 'e8eaec',
      face: 'blank',
      base: { h: 6, out: 0.25, color: '8497ab' },
      pilasters: { bay: 9.2, w: 0.5, d: 0.3, color: 'cfd3d6' },
      cornice: 'band',
      corniceColor: 'aab4bd',
      roof: { type: 'flat', parapet: 1.2, color: 'c4c6c6' }
    },
    {
      of: { rect: [27,1,46,42,0] },
      h: 52,
      color: 'e8eaec',
      face: 'blank',
      base: { h: 6, out: 0.25, color: '8497ab' },
      pilasters: { bay: 9.2, w: 0.5, d: 0.3, color: 'cfd3d6' },
      cornice: 'band',
      corniceColor: 'aab4bd',
      roof: { type: 'flat', parapet: 1.2, color: 'c4c6c6' }
    },
    {
      of: { rect: [98,1,48,40,0] },
      h: 50,
      color: 'e8eaec',
      face: 'blank',
      base: { h: 6, out: 0.25, color: '8497ab' },
      pilasters: { bay: 9.6, w: 0.5, d: 0.3, color: 'cfd3d6' },
      cornice: 'band',
      corniceColor: 'aab4bd',
      roof: { type: 'flat', parapet: 1.2, color: 'c4c6c6' }
    },
    {
      of: { rect: [62,0,26,30,0] },
      h: 22,
      color: 'e8eaec',
      face: 'blank',
      base: { h: 6, out: 0.2, color: '8497ab' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-33.4,38.5],[13.6,39.6],[14.1,100.7],[-32.3,100.5]] },
      h: 15,
      color: 'e8eaec',
      face: 'blank',
      courses: false,
      base: { h: 2.5, out: 0.15, color: '8497ab' },
      cornice: 'band',
      corniceColor: '8497ab',
      roof: { type: 'flat', parapet: 0.6, color: 'd6d8d8' }
    },
    {
      of: { ring: [[13.6,63.7],[87.1,65.5],[88.5,94.2],[13.8,93.3]] },
      h: 11,
      color: 'e8eaec',
      face: 'blank',
      courses: false,
      base: { h: 2.5, out: 0.15, color: '8497ab' },
      cornice: 'band',
      corniceColor: '8497ab',
      roof: { type: 'flat', parapet: 0.6, color: 'd6d8d8' }
    },
    {
      of: { ring: [[13.6,39.6],[85.9,42.9],[87.1,65.5],[13.6,63.7]] },
      h: 9,
      color: 'e8eaec',
      face: 'blank',
      courses: false,
      base: { h: 2.5, out: 0.15, color: '8497ab' },
      cornice: 'band',
      corniceColor: '8497ab',
      roof: { type: 'flat', parapet: 0.6, color: 'd6d8d8' }
    },
    {
      of: { ring: [[-61.2,124.1],[-59.4,32.4],[-40.7,32.9],[-42.6,124.5]] },
      h: 8,
      color: 'e8eaec',
      face: 'blank',
      courses: false,
      base: { h: 2.5, out: 0.15, color: '8497ab' },
      cornice: 'band',
      corniceColor: '8497ab',
      roof: { type: 'flat', parapet: 0.6, color: 'd6d8d8' }
    },
    {
      of: { ring: [[-115,-32.9],[-82.9,-32.8],[-83.1,-7.7],[-115,-7.7]] },
      h: 9,
      color: 'e8eaec',
      face: 'blank',
      courses: false,
      base: { h: 2.5, out: 0.15, color: '8497ab' },
      cornice: 'band',
      corniceColor: '8497ab',
      roof: { type: 'flat', parapet: 0.6, color: 'd6d8d8' }
    },
    {
      of: { ring: [[-64,-37.3],[-34.4,-36.4],[-34.9,-20.2],[-64.5,-21]] },
      h: 12,
      color: 'e8eaec',
      face: 'blank',
      courses: false,
      base: { h: 2.5, out: 0.15, color: '8497ab' },
      cornice: 'band',
      corniceColor: '8497ab',
      roof: { type: 'flat', parapet: 0.6, color: 'd6d8d8' }
    }
  ],
  parts: [
    { t: 'turned', at: [135,45], layers: [[0,3.4],[102,2.38]], color: 'b9b6ae', slot: 'wall', n: 6 },
    { t: 'turned', at: [112,62], layers: [[0,4.5],[9,4.5],[10.4,0.1]], color: 'e3e4e2', slot: 'wall', n: 14 },
    { t: 'turned', at: [122,66], layers: [[0,4.5],[9,4.5],[10.4,0.1]], color: 'e3e4e2', slot: 'wall', n: 14 },
    { t: 'turned', at: [112,76], layers: [[0,4.5],[9,4.5],[10.4,0.1]], color: 'e3e4e2', slot: 'wall', n: 14 }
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
