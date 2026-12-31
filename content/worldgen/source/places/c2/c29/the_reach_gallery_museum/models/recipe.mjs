// The Reach Gallery Museum: The Reach Gallery Museum in Abbotsford: a tall dark red brick block with a hanging banner, a glazed entrance, and a plain grey metal gallery wing with a slanting roof line.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_reach_gallery_museum',
  title: 'The Reach Gallery Museum',
  anchor: [-122.32727192,49.05272389],
  heading: 80.538,
  description: 'The Reach Gallery Museum in Abbotsford: a tall dark red brick block with a hanging banner, a glazed entrance, and a plain grey metal gallery wing with a slanting roof line.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[5.08,14.83],[4.69,11.19],[5.85,11.39],[5.75,11.97],[23.1,15.05],[23.16,14.67],[32.2,16.38],[34.22,4.21],[28.66,3.08],[29.2,0.99],[30.17,1.16],[30.62,-1.55],[29.85,-1.68],[30.82,-7.47],[31.2,-7.4],[31.33,-8.17],[5.65,-12.45],[5.24,-9.94],[2.54,-10.39],[1.96,-16.44],[-20.05,-14.16],[-19.46,-8.11],[-26.6,-9.3],[-26.15,-12],[-28.5,-12.19],[-28.6,-12.81],[-31.88,-13.35],[-32.59,-7.92],[-32.01,-7.82],[-34.62,9],[-30.18,9.74],[-29.99,8.59],[-17.79,10.42],[-17.12,17.08]]
    }
  ],
  parts: []
};

const design = {
  front: 28,
  ground: false,
  tone: { wall: '6e3f38', wall2: '7d858c', trim: '30343a', roof: '6a6e72', base: '4a302c', glass: '2e4248', door: '23282c' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    { of: 'plan', h: 4.4, floors: 1, face: 'blank', cornice: 'band', roof: { type: 'flat', parapet: 0.3 } },
    { of: { rect: [-27,0,13,21,0] }, y: 0.02, h: 10.5, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.4 } },
    {
      of: { rect: [13,2,30,26,0] },
      h: 7,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'shed', down: 270, pitch: 9 },
      y: 0.02
    },
    {
      of: { rect: [-10,11,17,11,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'curtain', bay: 1.8 },
      slot: 'wall2',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'canopy', mass: 3, edge: 0, w: 17, depth: 1.4, y: 3.5, color: '30343a' },
    { t: 'door', mass: 3, edge: 0, w: 3, h: 2.8 },
    { t: 'box', at: [-33.7,4.6,1], size: [0.16,5.4,6], color: 'e8e8ee', deg: 0 },
    { t: 'box', at: [-33.82,4.85,1], size: [0.12,4.9,5.5], color: '3050b0', deg: 0 },
    { t: 'box', at: [-33.92,5.4,1], size: [0.1,1.6,5.5], color: '6a80d0', deg: 0 },
    { t: 'box', at: [-33.7,3.3,-6], size: [0.16,0.6,3.6], color: 'e8e8ee', deg: 0 }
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
