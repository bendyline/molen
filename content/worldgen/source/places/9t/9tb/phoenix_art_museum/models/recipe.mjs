// Phoenix Art Museum: The Phoenix Art Museum: long low blocks of gray-brown stone and pale panels round a sculpture court, a wide thin white canopy over the dark glazed entrance, and a plum-colored name wall on Central Avenue.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'phoenix_art_museum',
  title: 'Phoenix Art Museum',
  anchor: [-112.07267654,33.46677595],
  heading: -90,
  description: 'The Phoenix Art Museum: long low blocks of gray-brown stone and pale panels round a sculpture court, a wide thin white canopy over the dark glazed entrance, and a plum-colored name wall on Central Avenue.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[57.61,-84.37],[57.61,-77.65],[10.29,-77.65],[10.29,-73.16],[-12.13,-73.16],[-12.13,-78.39],[-85.61,-78.39],[-85.61,-61.95],[-70.66,-61.95],[-70.66,-36.55],[-77.64,-36.55],[-77.64,-12.39],[-82.12,-12.39],[-82.12,-1.93],[-60.7,-1.93],[-60.7,5.05],[-67.67,5.05],[-67.67,70.06],[-26.82,70.06],[-26.82,54.61],[-19.6,54.61],[-19.6,35.19],[-26.82,35.19],[-26.82,5.55],[-38.53,5.55],[-38.53,-1.43],[-36.04,-1.43],[-36.04,-8.65],[-39.53,-8.65],[-39.53,-39.79],[-42.02,-39.79],[-42.02,-54.98],[-15.86,-54.98],[-15.86,-48.25],[-7.64,-48.25],[-7.64,-43.77],[0.58,-43.77],[0.58,-26.09],[8.55,-26.09],[8.55,37.18],[-17.86,37.18],[-17.86,73.05],[-8.89,73.05],[-8.89,69.31],[15.77,69.31],[15.77,81.27],[41.67,81.27],[41.67,83.76],[52.38,83.76],[52.38,68.07],[53.88,68.07],[53.88,43.41],[56.37,43.41],[56.37,11.28],[54.13,11.28],[54.13,-27.08],[46.9,-27.08],[46.9,-41.28],[70.07,-41.28],[70.07,-53.73],[85.76,-53.73],[85.76,-84.37]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'cfc8bb',
    wall2: '8b7f73',
    trim: 'efece5',
    roof: 'b1aba0',
    roof2: '7d9457',
    base: '8b7f73',
    glass: '27313a',
    door: '2a2a2a'
  },
  mat: {
    wall: 'concrete_panel',
    wall2: 'stone_sandstone',
    roof: 'membrane',
    base: 'stone_sandstone',
    trim: 'concrete_panel',
    roof2: 'gravel'
  },
  masses: [
    {
      of: 'plan',
      h: 7.6,
      floors: 1,
      face: { style: 'slits', bay: 9, w: 0.9, h: 0.5 },
      color: 'cfc8bb',
      base: { h: 2.6, out: 0.12, color: '8b7f73' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.7, color: 'b1aba0' }
    },
    {
      of: { ring: [[-85.6,-78.4],[-85.6,-62],[-70.7,-62],[-70.7,-55],[-42,-55],[-42,-78.4]] },
      h: 12.6,
      floors: 1,
      face: 'blank',
      color: 'cfc8bb',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b1aba0' },
      grow: 0.055
    },
    {
      of: { ring: [[-84.3,-78.2],[-84.3,-62.2],[-86,-62.2],[-86,-78.2]] },
      h: 12.4,
      floors: 1,
      face: 'blank',
      color: '665c54',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b1aba0' },
      grow: 0.01
    },
    {
      of: { ring: [[-66,32],[-42,32],[-42,66],[-66,66]] },
      h: 11.6,
      floors: 1,
      face: 'blank',
      color: '8b7f73',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b1aba0' },
      grow: -0.035
    },
    {
      of: { ring: [[-36,-76],[6,-76],[6,-51],[-36,-51]] },
      h: 10.6,
      floors: 1,
      face: 'blank',
      color: 'cfc8bb',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b1aba0' },
      grow: -0.08
    },
    {
      of: { ring: [[16,-8],[50,-8],[50,40],[16,40]] },
      h: 11,
      floors: 1,
      face: 'blank',
      color: 'cfc8bb',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b1aba0' },
      grow: -0.125
    },
    {
      of: { ring: [[20,-42],[44,-42],[44,-18],[20,-18]] },
      h: 11.8,
      floors: [8.2,1.6,2],
      face: { style: 'curtain', bay: 2, rows: { "0": 'blank', "2": 'blank' } },
      color: 'b9b8b1',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, color: 'b1aba0' },
      grow: -0.27
    },
    {
      of: { ring: [[60,-82],[83.6,-82],[83.6,-56],[60,-56]] },
      h: 9.8,
      floors: 1,
      face: 'blank',
      color: '8b7f73',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b1aba0' },
      grow: -0.215
    }
  ],
  parts: [
    { t: 'fins', mass: 1, edges: 'all', bay: 3.6, w: 0.08, d: 0.05, y: 0.2, h: 12.6, color: 'a59d90', near: 1 },
    {
      t: 'sculpt',
      at: [-86.32,-67],
      deg: 90,
      y: 7.9,
      h: 1,
      tall: 1,
      detail: 0.7,
      color: 'f4f3ee',
      shapes: [
        { limb: [[-0.85,1.1,0,0.52],[-0.85,2.2,0,0.42]], k: 0.05 },
        { limb: [[-1.17,0,0,0.17],[-1.05,1.1,0,0.24]], k: 0.05 },
        { limb: [[-0.53,0,0,0.17],[-0.6499999999999999,1.1,0,0.24]], k: 0.05 },
        { ball: [-0.85,3.05,0], r: [0.34,0.4,0.2], k: 0.03 },
        { limb: [[0.95,1.1,0,0.52],[0.95,2.2,0,0.42]], k: 0.05 },
        { limb: [[0.6299999999999999,0,0,0.17],[0.75,1.1,0,0.24]], k: 0.05 },
        { limb: [[1.27,0,0,0.17],[1.15,1.1,0,0.24]], k: 0.05 },
        { ball: [0.95,3.05,0], r: [0.34,0.4,0.2], k: 0.03 }
      ]
    },
    { t: 'box', at: [56.8,0.05,-27.5], size: [30,5.9,0.3], color: '27313a', deg: -90, slot: 'glass' },
    {
      t: 'boxes',
      color: '1f2426',
      at: [[57.02,0.05,-13.5,0.12,5.9,0.12,-90],[57.02,0.05,-16.6,0.12,5.9,0.12,-90],[57.02,0.05,-19.7,0.12,5.9,0.12,-90],[57.02,0.05,-22.8,0.12,5.9,0.12,-90],[57.02,0.05,-25.9,0.12,5.9,0.12,-90],[57.02,0.05,-29,0.12,5.9,0.12,-90],[57.02,0.05,-32.1,0.12,5.9,0.12,-90],[57.02,0.05,-35.2,0.12,5.9,0.12,-90],[57.02,0.05,-38.3,0.12,5.9,0.12,-90],[57.02,0.05,-41.4,0.12,5.9,0.12,-90]],
      near: 1
    },
    { t: 'box', at: [57.6,0,-40.5], size: [9,6,1.3], color: '665c54', deg: -90, slot: 'wall' },
    { t: 'box', at: [62.6,0,-35.5], size: [15,2.6,0.6], color: '665c54', deg: -90, slot: 'wall' },
    { t: 'box', at: [65.6,0,-12.8], size: [8,2.2,0.6], color: '665c54', deg: -90, slot: 'wall' },
    { t: 'boxes', color: '665c54', at: [[62.8,0,-26.6,1.1,6,1.1,-90]] },
    { t: 'box', at: [64,3.3,-26.4], size: [5.4,0.45,1.3], color: '4b4642', deg: -90, near: 1 },
    {
      t: 'boxes',
      color: 'a9a298',
      at: [[58,0.05,-22,5,0.45,3,-90],[59.9,0.05,-22,5,0.28,1.4,-90]],
      slot: 'base',
      near: 1
    },
    { t: 'sign', text: 'PHOENIX ART MUSEUM', at: [62.98,-34.4], deg: -90, y: 1.6, h: 0.42, w: 6, color: 'd8d2c6' },
    { t: 'box', at: [62.6,6.05,-27.5], size: [42,0.12,19], color: 'efece5', deg: -90 },
    { t: 'box', at: [62.6,6.17,-27.5], size: [42.5,0.5,19.5], color: '55534f', deg: -90, slot: 'roof' },
    { t: 'box', at: [61.2,6.67,-27.5], size: [34,0.45,13], color: '6d6a65', deg: -90, slot: 'roof' },
    {
      t: 'boxes',
      color: '3a3a3a',
      at: [[71,0,-7.6,0.45,6.1,0.45,-90],[71,0,-47.4,0.45,6.1,0.45,-90],[71,0,-27.5,0.45,6.1,0.45,-90]]
    },
    {
      t: 'boxes',
      color: 'fffaf0',
      at: [[60.8,6.03,-10.5,0.34,0.04,0.34,-90],[60.8,6.03,-16.1,0.34,0.04,0.34,-90],[60.8,6.03,-21.7,0.34,0.04,0.34,-90],[60.8,6.03,-27.3,0.34,0.04,0.34,-90],[60.8,6.03,-32.9,0.34,0.04,0.34,-90],[60.8,6.03,-38.5,0.34,0.04,0.34,-90],[60.8,6.03,-44.1,0.34,0.04,0.34,-90],[65,6.03,-10.5,0.34,0.04,0.34,-90],[65,6.03,-16.1,0.34,0.04,0.34,-90],[65,6.03,-21.7,0.34,0.04,0.34,-90],[65,6.03,-27.3,0.34,0.04,0.34,-90],[65,6.03,-32.9,0.34,0.04,0.34,-90],[65,6.03,-38.5,0.34,0.04,0.34,-90],[65,6.03,-44.1,0.34,0.04,0.34,-90],[69.2,6.03,-10.5,0.34,0.04,0.34,-90],[69.2,6.03,-16.1,0.34,0.04,0.34,-90],[69.2,6.03,-21.7,0.34,0.04,0.34,-90],[69.2,6.03,-27.3,0.34,0.04,0.34,-90],[69.2,6.03,-32.9,0.34,0.04,0.34,-90],[69.2,6.03,-38.5,0.34,0.04,0.34,-90],[69.2,6.03,-44.1,0.34,0.04,0.34,-90]],
      near: 2
    },
    { t: 'wall', path: [[74.6,-17],[102.6,-17],[102.6,-37],[74.6,-37]], h: 0.85, thick: 0.5, color: '5a5450' },
    { t: 'box', at: [88.6,0,-27], size: [19.4,0.4,27.4], color: '7d9457', deg: -90, slot: 'roof2' },
    {
      t: 'boxes',
      color: '7a6267',
      at: [[29.5,0,-92.5,15,3.1,0.45,180],[17.5,0,-92.5,9,1.05,0.45,180],[17.5,2.45,-92.5,9,0.65,0.45,180],[11.5,0,-92.5,3,3.1,0.45,180]],
      slot: 'wall'
    },
    { t: 'sign', text: 'PHOENIX ART MUSEUM', at: [30,-92.74], deg: 180, y: 1.35, h: 1.15, w: 12.4, color: '2f2829' },
    {
      t: 'rods',
      color: 'a63a33',
      lines: [
        [[19,0,-88.1],[19,2.9,-88.1],0.06],
        [[18.25,0,-88.1],[18.25,2.9,-88.1],0.06],
        [[17.5,0,-88.1],[17.5,2.9,-88.1],0.06],
        [[16.75,0,-88.1],[16.75,2.9,-88.1],0.06],
        [[16,0,-88.1],[16,2.9,-88.1],0.06],
        [[15.25,0,-88.1],[15.25,2.9,-88.1],0.06],
        [[14.5,0,-88.1],[14.5,2.9,-88.1],0.06]
      ],
      near: 1
    },
    {
      t: 'rods',
      color: 'a63a33',
      lines: [
        [[19.4,2.9,-88.1],[14,2.9,-88.1],0.12],
        [[19.4,1.5,-88.1],[14,1.5,-88.1],0.09],
        [[19.4,0,-88.1],[19.4,2.9,-88.1],0.14],
        [[14,0,-88.1],[14,2.9,-88.1],0.14],
        [[19.4,2.9,-88.1],[17.6,0.4,-85.5],0.16],
        [[14,2.9,-88.1],[16.4,0.4,-85.5],0.16]
      ]
    },
    { t: 'statue', at: [82,-40], deg: 180, kind: 'rider', h: 3.2, color: '6b4a38' }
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
