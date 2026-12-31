// Merseyside Maritime Museum: The Merseyside Maritime Museum in an Albert Dock warehouse in Liverpool: five storeys of dark red brick with rows of small segment-headed windows, thick red iron columns along the dock side, and the museum name in raised letters over arched doors on the landward side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'merseyside_maritime_museum',
  title: 'Merseyside Maritime Museum',
  anchor: [-2.99291077,53.40130714],
  heading: -22.166,
  description: 'The Merseyside Maritime Museum in an Albert Dock warehouse in Liverpool: five storeys of dark red brick with rows of small segment-headed windows, thick red iron columns along the dock side, and the museum name in raised letters over arched doors on the landward side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-40.54,14.11],[40.15,14.7],[40.46,-14.4],[9.49,-14.33],[9.51,-1.63],[-12.15,-1.81],[-12.12,-14.11],[-40.56,-14.16]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 4,
  tone: { wall: '8c4a3a', trim: 'b9ada0', roof: '5a5e64', base: '8a847a', glass: '2e3a42', door: '262a2e' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      y: 5.4,
      h: 12.6,
      floors: 4,
      face: { bay: 3.6, w: 1.35, h: 0.56, head: 'segment', lights: [2,3], surround: 'none', frame: '4a4e52' },
      base: false,
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 17, over: 0.1 }
    },
    {
      of: { ring: [[-40.5,11],[40.1,11.6],[40.5,-14.4],[9.5,-14.3],[9.5,-1.6],[-12.2,-1.8],[-12.1,-14.1],[-40.6,-14.2]] },
      h: 5.4,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 2.4, h: 0.72, frame: '32363a' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'none' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-38.4,13.5],
      color: 'a2402e',
      layers: [[0,0.95],[0.4,0.95],[0.5,0.72],[4.6,0.66],[4.8,0.95],[5.45,0.95]]
    },
    {
      t: 'turned',
      at: [-30.689999999999998,13.5],
      color: 'a2402e',
      layers: [[0,0.95],[0.4,0.95],[0.5,0.72],[4.6,0.66],[4.8,0.95],[5.45,0.95]]
    },
    {
      t: 'turned',
      at: [-22.979999999999997,13.5],
      color: 'a2402e',
      layers: [[0,0.95],[0.4,0.95],[0.5,0.72],[4.6,0.66],[4.8,0.95],[5.45,0.95]]
    },
    {
      t: 'turned',
      at: [-15.27,13.5],
      color: 'a2402e',
      layers: [[0,0.95],[0.4,0.95],[0.5,0.72],[4.6,0.66],[4.8,0.95],[5.45,0.95]]
    },
    {
      t: 'turned',
      at: [-7.559999999999999,13.5],
      color: 'a2402e',
      layers: [[0,0.95],[0.4,0.95],[0.5,0.72],[4.6,0.66],[4.8,0.95],[5.45,0.95]]
    },
    {
      t: 'turned',
      at: [0.14999999999999858,13.5],
      color: 'a2402e',
      layers: [[0,0.95],[0.4,0.95],[0.5,0.72],[4.6,0.66],[4.8,0.95],[5.45,0.95]]
    },
    {
      t: 'turned',
      at: [7.859999999999999,13.5],
      color: 'a2402e',
      layers: [[0,0.95],[0.4,0.95],[0.5,0.72],[4.6,0.66],[4.8,0.95],[5.45,0.95]]
    },
    {
      t: 'turned',
      at: [15.57,13.5],
      color: 'a2402e',
      layers: [[0,0.95],[0.4,0.95],[0.5,0.72],[4.6,0.66],[4.8,0.95],[5.45,0.95]]
    },
    {
      t: 'turned',
      at: [23.28,13.5],
      color: 'a2402e',
      layers: [[0,0.95],[0.4,0.95],[0.5,0.72],[4.6,0.66],[4.8,0.95],[5.45,0.95]]
    },
    {
      t: 'turned',
      at: [30.990000000000002,13.5],
      color: 'a2402e',
      layers: [[0,0.95],[0.4,0.95],[0.5,0.72],[4.6,0.66],[4.8,0.95],[5.45,0.95]]
    },
    {
      t: 'turned',
      at: [38.699999999999996,13.5],
      color: 'a2402e',
      layers: [[0,0.95],[0.4,0.95],[0.5,0.72],[4.6,0.66],[4.8,0.95],[5.45,0.95]]
    },
    { t: 'box', at: [-0.2,5.15,12.8], size: [80.2,0.35,2.9], color: '8c4a3a' },
    {
      t: 'sign',
      mass: 0,
      edge: 4,
      text: 'MERSEYSIDE MARITIME MUSEUM',
      h: 0.95,
      y: 0.25,
      w: 19.5,
      color: 'e4c87a',
      board: '4a2a22'
    },
    { t: 'door', mass: 1, edge: 4, x: 4.449999999999999, w: 3.6, h: 4.2, head: 'round', surround: 'b9ada0' },
    { t: 'door', mass: 1, edge: 4, x: 10.85, w: 3.6, h: 4.2, head: 'round', surround: 'b9ada0' },
    { t: 'door', mass: 1, edge: 4, x: 17.25, w: 3.6, h: 4.2, head: 'round', surround: 'b9ada0' },
    { t: 'turned', at: [8,-3.3], color: '24262a', layers: [[0,0.25],[17.6,0.25]] },
    { t: 'turned', near: 2, at: [8,-3.3], color: '24262a', layers: [[1.8,1.35],[2.1,1.35]] },
    { t: 'turned', near: 2, at: [8,-3.3], color: '24262a', layers: [[3.7,1.35],[4,1.35]] },
    { t: 'turned', near: 2, at: [8,-3.3], color: '24262a', layers: [[5.6,1.35],[5.9,1.35]] },
    { t: 'turned', near: 2, at: [8,-3.3], color: '24262a', layers: [[7.499999999999999,1.35],[7.799999999999999,1.35]] },
    { t: 'turned', near: 2, at: [8,-3.3], color: '24262a', layers: [[9.4,1.35],[9.7,1.35]] },
    { t: 'turned', near: 2, at: [8,-3.3], color: '24262a', layers: [[11.3,1.35],[11.6,1.35]] },
    { t: 'turned', near: 2, at: [8,-3.3], color: '24262a', layers: [[13.2,1.35],[13.499999999999998,1.35]] },
    { t: 'turned', near: 2, at: [8,-3.3], color: '24262a', layers: [[15.1,1.35],[15.399999999999999,1.35]] },
    { t: 'turned', near: 2, at: [8,-3.3], color: '24262a', layers: [[17,1.35],[17.3,1.35]] },
    {
      t: 'rods',
      color: '26282a',
      lines: [
        [[-5,0.3,-9.5],[4,0.9,-9.5],0.28],
        [[-5,0.3,-9.5],[-4,1.7,-9.5],0.22],
        [[-5,0.3,-9.5],[-3.6,0.3,-11.3],0.22],
        [[3,0.8,-11],[3,0.9,-8],0.18]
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
