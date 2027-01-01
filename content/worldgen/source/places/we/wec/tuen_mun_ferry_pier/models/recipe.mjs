// Tuen Mun Ferry Pier: Tuen Mun Ferry Pier: a long pale terminal standing over the water, three levels with rows of square dark windows, blue lines along the floors, structures on the flat roof, piles below and a name board at the landward end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tuen_mun_ferry_pier',
  title: 'Tuen Mun Ferry Pier',
  anchor: [113.96601943,22.37167],
  heading: -74,
  description: 'Tuen Mun Ferry Pier: a long pale terminal standing over the water, three levels with rows of square dark windows, blue lines along the floors, structures on the flat roof, piles below and a name board at the landward end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-74.11,-10.53],[-44.19,-9.35],[-38,-0.79],[-37.96,4.37],[-43.99,4.38],[-44.1,9],[30.66,8.25],[36.2,11.55],[55.42,11.49],[55.51,17.79],[64.68,17.74],[64.58,-22.73],[55.4,-22.68],[54.83,-21.65],[37.11,-22.32],[27.83,-15.64],[16.91,-15.67],[16.94,-14.52],[-74.23,-13.95]]
    }
  ],
  parts: []
};

const design = {
  front: 10,
  ground: false,
  bury: 4,
  tone: { wall: 'd3d5d2', trim: 'e4e6e3', roof: 'c3c1ba', base: '6f6f6a', glass: '33414a', door: '3b4246', wall2: '2f5f9e' },
  mat: { wall: 'plaster_lime', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 10.6,
      floors: [4.4,3.1,3.1],
      face: {
        bay: 4.2,
        w: 1.5,
        h: 1.3,
        sillAt: 0.3,
        lights: [2,1],
        surround: 'none',
        rows: { "0": { w: 3.2, h: 3.1, sillAt: 0.04, lights: [3,1], glass: '23292c' } }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, coping: '2f5f9e' }
    },
    {
      of: { rect: [-12,-2.5,34,11,0] },
      y: 10.6,
      h: 3,
      floors: 1,
      face: { bay: 3.8, w: 1.4, h: 1.2 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [34,-2,14,12,0] },
      y: 10.6,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-36,-2,11,7,0] },
      y: 10.6,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [4.25], h: 0.55, d: 0.18, color: '2f5f9e' },
    { near: 1, t: 'bands', mass: 0, ys: [7.45], h: 0.14, d: 0.12, color: '2f5f9e' },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '33302b',
      at: [[-60,-4,-13.4,0.8,4.1,0.8],[-48,-4,-13.4,0.8,4.1,0.8],[-36,-4,-13.4,0.8,4.1,0.8],[-24,-4,-13.4,0.8,4.1,0.8],[-12,-4,-13.4,0.8,4.1,0.8],[0,-4,-13.4,0.8,4.1,0.8],[12,-4,-13.4,0.8,4.1,0.8],[24,-4,-13.4,0.8,4.1,0.8],[44,-4,-21,0.8,4.1,0.8],[56,-4,-21.4,0.8,4.1,0.8],[-72,-4,-13.4,0.8,4.1,0.8],[-72,-4,-10.8,0.8,4.1,0.8],[-60,-4,-13,0.8,4.1,0.8],[-30,-4,8.4,0.8,4.1,0.8],[-18,-4,8.4,0.8,4.1,0.8],[-6,-4,8.4,0.8,4.1,0.8],[6,-4,8.4,0.8,4.1,0.8],[18,-4,8.4,0.8,4.1,0.8],[30,-4,8.4,0.8,4.1,0.8],[42,-4,11,0.8,4.1,0.8],[58,-4,17,0.8,4.1,0.8],[64,-4,17,0.8,4.1,0.8],[64,-4,-22,0.8,4.1,0.8],[-72,-0.55,-13.8,0.35,1.6,0.25],[-67.7,-0.55,-13.8,0.35,1.6,0.25],[-63.4,-0.55,-13.8,0.35,1.6,0.25],[-59.1,-0.55,-13.8,0.35,1.6,0.25],[-54.8,-0.55,-13.8,0.35,1.6,0.25],[-50.5,-0.55,-13.8,0.35,1.6,0.25],[-46.2,-0.55,-13.8,0.35,1.6,0.25],[-41.9,-0.55,-13.8,0.35,1.6,0.25],[-37.6,-0.55,-13.8,0.35,1.6,0.25],[-33.3,-0.55,-13.8,0.35,1.6,0.25],[-29,-0.55,-13.8,0.35,1.6,0.25],[-24.7,-0.55,-13.8,0.35,1.6,0.25],[-20.4,-0.55,-13.8,0.35,1.6,0.25],[-16.1,-0.55,-13.8,0.35,1.6,0.25],[-11.8,-0.55,-13.8,0.35,1.6,0.25],[-7.5,-0.55,-13.8,0.35,1.6,0.25],[-3.2,-0.55,-13.8,0.35,1.6,0.25],[1.1,-0.55,-13.8,0.35,1.6,0.25],[5.4,-0.55,-13.8,0.35,1.6,0.25],[9.7,-0.55,-13.8,0.35,1.6,0.25],[14,-0.55,-13.8,0.35,1.6,0.25],[18.3,-0.55,-13.8,0.35,1.6,0.25],[22.6,-0.55,-13.8,0.35,1.6,0.25],[26.9,-0.55,-13.8,0.35,1.6,0.25],[31.2,-0.55,-13.8,0.35,1.6,0.25],[35.5,-0.55,-13.8,0.35,1.6,0.25],[39.8,-0.55,-13.8,0.35,1.6,0.25],[44.1,-0.55,-13.8,0.35,1.6,0.25],[48.4,-0.55,-13.8,0.35,1.6,0.25],[52.7,-0.55,-13.8,0.35,1.6,0.25],[57,-0.55,-13.8,0.35,1.6,0.25],[-43,-0.55,9.2,0.35,1.6,0.25],[-38.7,-0.55,9.2,0.35,1.6,0.25],[-34.4,-0.55,9.2,0.35,1.6,0.25],[-30.1,-0.55,9.2,0.35,1.6,0.25],[-25.8,-0.55,9.2,0.35,1.6,0.25],[-21.5,-0.55,9.2,0.35,1.6,0.25],[-17.2,-0.55,9.2,0.35,1.6,0.25],[-12.9,-0.55,9.2,0.35,1.6,0.25],[-8.6,-0.55,9.2,0.35,1.6,0.25],[-4.3,-0.55,9.2,0.35,1.6,0.25],[0,-0.55,9.2,0.35,1.6,0.25],[4.3,-0.55,9.2,0.35,1.6,0.25],[8.6,-0.55,9.2,0.35,1.6,0.25],[12.9,-0.55,9.2,0.35,1.6,0.25],[17.2,-0.55,9.2,0.35,1.6,0.25],[21.5,-0.55,9.2,0.35,1.6,0.25],[25.8,-0.55,9.2,0.35,1.6,0.25]]
    },
    { t: 'box', slot: 'trim', color: 'ecece8', at: [64.3,11.2,-3], size: [0.3,4.2,22] },
    {
      near: 1,
      t: 'sign',
      at: [64.52,-3],
      deg: -90,
      text: 'TUEN MUN FERRY PIER',
      h: 1.1,
      y: 12.9,
      w: 20,
      color: '2f5f9e'
    },
    { near: 1, t: 'boxes', slot: 'trim', color: 'c23a32', at: [[64.5,11.6,-3,0.06,0.5,21]] },
    {
      near: 1,
      t: 'rods',
      color: '5a5e62',
      lines: [
        [[64.1,9.8,-12],[64.1,11.3,-12],0.15],
        [[64.2,15.4,-12],[65.1,15.9,-12],0.08],
        [[64.1,9.8,-6],[64.1,11.3,-6],0.15],
        [[64.2,15.4,-6],[65.1,15.9,-6],0.08],
        [[64.1,9.8,0],[64.1,11.3,0],0.15],
        [[64.2,15.4,0],[65.1,15.9,0],0.08],
        [[64.1,9.8,6],[64.1,11.3,6],0.15],
        [[64.2,15.4,6],[65.1,15.9,6],0.08]
      ]
    },
    { near: 1, t: 'box', slot: 'trim', color: '2f5f9e', at: [67.2,3.4,-2], size: [4.6,0.35,30] },
    {
      near: 1,
      t: 'rods',
      color: '9aa0a4',
      lines: [
        [[69,0,-15],[69,3.45,-15],0.14],
        [[69,0,-9.4],[69,3.45,-9.4],0.14],
        [[69,0,-3.8000000000000007],[69,3.45,-3.8000000000000007],0.14],
        [[69,0,1.7999999999999972],[69,3.45,1.7999999999999972],0.14],
        [[69,0,7.399999999999999],[69,3.45,7.399999999999999],0.14],
        [[69,0,13],[69,3.45,13],0.14]
      ]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
