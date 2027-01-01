// Royal Tombs of the Goryeo Dynasty: A Goryeo royal tomb at Kaesong: a high round grass mound on a ring of carved stone slabs, circled by a stone railing with posts, watched by stone sheep and tigers, with a stone table, a lantern and standing officials in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_tombs_of_the_goryeo_dynasty',
  title: 'Royal Tombs of the Goryeo Dynasty',
  anchor: [126.50564249,37.98511678],
  heading: 0,
  description: 'A Goryeo royal tomb at Kaesong: a high round grass mound on a ring of carved stone slabs, circled by a stone railing with posts, watched by stone sheep and tigers, with a stone table, a lantern and standing officials in front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -12.6,
    z: -13.6,
    step: 6,
    nx: 6,
    h: [-0.1,0.4,1.1,1.8,2.3,2.8,-0.5,0.1,0.8,1.5,1.9,2.4,-0.9,-0.4,0.1,0.7,1.3,2,-1.3,-0.9,-0.6,0,0.7,1.5,-1.7,-1.4,-1,-0.5,0.3,1.1,-2.1,-1.8,-1.4,-0.8,0,0.8,-2.7,-2.3,-1.9,-1.3,-0.5,0.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a7a292', roof: '6d7a3c', base: '918c7d', roof2: '6d7a3c' },
  mat: { wall: 'stone_granite', roof: 'thatch', base: 'stone_granite' },
  masses: [
    {
      of: { circle: [0,0,6.4,12,15] },
      h: 1.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.35 },
      cornice: 'simple',
      corniceScale: 1.6,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      color: '6d7a3c',
      layers: [[1.2,6.050000000000001],[2.4,5.7],[3.4,4.800000000000001],[4.2,3.5000000000000004],[4.7,2],[4.9,0.1]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8b3a3',
      at: [[0,0,6.42,0.55,1.45,0.35,0],[3.21,0,5.56,0.55,1.45,0.35,-30],[5.56,0,3.21,0.55,1.45,0.35,-60],[6.42,0,0,0.55,1.45,0.35,90],[5.56,0,-3.21,0.55,1.45,0.35,-120],[3.21,0,-5.56,0.55,1.45,0.35,-150],[0,0,-6.42,0.55,1.45,0.35,180],[-3.21,0,-5.56,0.55,1.45,0.35,-210],[-5.56,0,-3.21,0.55,1.45,0.35,-240],[-6.42,0,0,0.55,1.45,0.35,270],[-5.56,0,3.21,0.55,1.45,0.35,-300],[-3.21,0,5.56,0.55,1.45,0.35,-330]]
    },
    {
      t: 'boxes',
      color: 'a7a292',
      at: [[1.99,0,7.44,0.3,1.25,0.3,-15],[5.44,0,5.44,0.3,1.25,0.3,-45],[7.44,0,1.99,0.3,1.25,0.3,-75],[7.44,0,-1.99,0.3,1.25,0.3,-105],[5.44,0,-5.44,0.3,1.25,0.3,-135],[1.99,0,-7.44,0.3,1.25,0.3,-165],[-1.99,0,-7.44,0.3,1.25,0.3,-195],[-5.44,0,-5.44,0.3,1.25,0.3,-225],[-7.44,0,-1.99,0.3,1.25,0.3,-255],[-7.44,0,1.99,0.3,1.25,0.3,-285],[-5.44,0,5.44,0.3,1.25,0.3,-315],[-1.99,0,7.44,0.3,1.25,0.3,-345]]
    },
    {
      t: 'rods',
      near: 1,
      color: 'b8b3a3',
      lines: [
        [[1.99,0.85,7.44],[5.44,0.85,5.44],0.1],
        [[5.44,0.85,5.44],[7.44,0.85,1.99],0.1],
        [[7.44,0.85,1.99],[7.44,0.85,-1.99],0.1],
        [[7.44,0.85,-1.99],[5.44,0.85,-5.44],0.1],
        [[5.44,0.85,-5.44],[1.99,0.85,-7.44],0.1],
        [[1.99,0.85,-7.44],[-1.99,0.85,-7.44],0.1],
        [[-1.99,0.85,-7.44],[-5.44,0.85,-5.44],0.1],
        [[-5.44,0.85,-5.44],[-7.44,0.85,-1.99],0.1],
        [[-7.44,0.85,-1.99],[-7.44,0.85,1.99],0.1],
        [[-7.44,0.85,1.99],[-5.44,0.85,5.44],0.1],
        [[-5.44,0.85,5.44],[-1.99,0.85,7.44],0.1],
        [[-1.99,0.85,7.44],[1.99,0.85,7.44],0.1]
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [7.88,3.68],
      y: 0,
      h: 1.15,
      tall: 1.15,
      deg: 65,
      color: 'a7a292',
      shapes: [
        { box: [0,0.07,0], size: [0.6,0.14,1.3], round: 0.02 },
        { limb: [[-0.18,0.14,0.4,0.09],[-0.18,0.55,0.4,0.12]], k: 0.03 },
        { limb: [[0.18,0.14,0.4,0.09],[0.18,0.55,0.4,0.12]], k: 0.03 },
        { limb: [[-0.18,0.14,-0.4,0.09],[-0.18,0.55,-0.4,0.12]], k: 0.03 },
        { limb: [[0.18,0.14,-0.4,0.09],[0.18,0.55,-0.4,0.12]], k: 0.03 },
        { ball: [0,0.65,0], r: [0.28,0.27,0.55], k: 0.05 },
        { limb: [[0,0.7,0.35,0.2],[0,0.95,0.56,0.14]], k: 0.06 },
        { ball: [0,0.98,0.66], r: [0.14,0.15,0.2], k: 0.04 },
        { ball: [0.16,0.98,0.58], r: [0.07,0.12,0.06], mirror: true }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [7.88,-3.68],
      y: 0,
      h: 1.15,
      tall: 1.15,
      deg: 115,
      color: '918c7d',
      shapes: [
        { box: [0,0.07,0], size: [0.6,0.14,1.3], round: 0.02 },
        { limb: [[-0.18,0.14,0.4,0.09],[-0.18,0.55,0.4,0.12]], k: 0.03 },
        { limb: [[0.18,0.14,0.4,0.09],[0.18,0.55,0.4,0.12]], k: 0.03 },
        { limb: [[-0.18,0.14,-0.4,0.09],[-0.18,0.55,-0.4,0.12]], k: 0.03 },
        { limb: [[0.18,0.14,-0.4,0.09],[0.18,0.55,-0.4,0.12]], k: 0.03 },
        { ball: [0,0.65,0], r: [0.28,0.27,0.55], k: 0.05 },
        { limb: [[0,0.7,0.35,0.2],[0,0.95,0.56,0.14]], k: 0.06 },
        { ball: [0,0.98,0.66], r: [0.14,0.15,0.2], k: 0.04 },
        { limb: [[0,0.7,-0.5,0.07],[0.22,0.35,-0.55,0.06]] }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [0,-8.7],
      y: 0,
      h: 1.15,
      tall: 1.15,
      deg: 180,
      color: 'a7a292',
      shapes: [
        { box: [0,0.07,0], size: [0.6,0.14,1.3], round: 0.02 },
        { limb: [[-0.18,0.14,0.4,0.09],[-0.18,0.55,0.4,0.12]], k: 0.03 },
        { limb: [[0.18,0.14,0.4,0.09],[0.18,0.55,0.4,0.12]], k: 0.03 },
        { limb: [[-0.18,0.14,-0.4,0.09],[-0.18,0.55,-0.4,0.12]], k: 0.03 },
        { limb: [[0.18,0.14,-0.4,0.09],[0.18,0.55,-0.4,0.12]], k: 0.03 },
        { ball: [0,0.65,0], r: [0.28,0.27,0.55], k: 0.05 },
        { limb: [[0,0.7,0.35,0.2],[0,0.95,0.56,0.14]], k: 0.06 },
        { ball: [0,0.98,0.66], r: [0.14,0.15,0.2], k: 0.04 },
        { ball: [0.16,0.98,0.58], r: [0.07,0.12,0.06], mirror: true }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [-7.88,-3.68],
      y: 0,
      h: 1.15,
      tall: 1.15,
      deg: 245,
      color: '918c7d',
      shapes: [
        { box: [0,0.07,0], size: [0.6,0.14,1.3], round: 0.02 },
        { limb: [[-0.18,0.14,0.4,0.09],[-0.18,0.55,0.4,0.12]], k: 0.03 },
        { limb: [[0.18,0.14,0.4,0.09],[0.18,0.55,0.4,0.12]], k: 0.03 },
        { limb: [[-0.18,0.14,-0.4,0.09],[-0.18,0.55,-0.4,0.12]], k: 0.03 },
        { limb: [[0.18,0.14,-0.4,0.09],[0.18,0.55,-0.4,0.12]], k: 0.03 },
        { ball: [0,0.65,0], r: [0.28,0.27,0.55], k: 0.05 },
        { limb: [[0,0.7,0.35,0.2],[0,0.95,0.56,0.14]], k: 0.06 },
        { ball: [0,0.98,0.66], r: [0.14,0.15,0.2], k: 0.04 },
        { limb: [[0,0.7,-0.5,0.07],[0.22,0.35,-0.55,0.06]] }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [-7.88,3.68],
      y: 0,
      h: 1.15,
      tall: 1.15,
      deg: 295,
      color: 'a7a292',
      shapes: [
        { box: [0,0.07,0], size: [0.6,0.14,1.3], round: 0.02 },
        { limb: [[-0.18,0.14,0.4,0.09],[-0.18,0.55,0.4,0.12]], k: 0.03 },
        { limb: [[0.18,0.14,0.4,0.09],[0.18,0.55,0.4,0.12]], k: 0.03 },
        { limb: [[-0.18,0.14,-0.4,0.09],[-0.18,0.55,-0.4,0.12]], k: 0.03 },
        { limb: [[0.18,0.14,-0.4,0.09],[0.18,0.55,-0.4,0.12]], k: 0.03 },
        { ball: [0,0.65,0], r: [0.28,0.27,0.55], k: 0.05 },
        { limb: [[0,0.7,0.35,0.2],[0,0.95,0.56,0.14]], k: 0.06 },
        { ball: [0,0.98,0.66], r: [0.14,0.15,0.2], k: 0.04 },
        { ball: [0.16,0.98,0.58], r: [0.07,0.12,0.06], mirror: true }
      ]
    },
    { t: 'box', at: [-1.2,0,9.4], size: [0.5,0.45,0.8], color: '918c7d' },
    { t: 'box', at: [1.2,0,9.4], size: [0.5,0.45,0.8], color: '918c7d' },
    { t: 'box', at: [0,0.45,9.4], size: [3.2,0.3,1.3], color: 'b8b3a3' },
    { t: 'box', at: [0,0,11.6], size: [1.1,0.35,1.1], color: '918c7d' },
    { t: 'box', at: [0,0.35,11.6], size: [0.55,1,0.55], color: 'a7a292' },
    { t: 'box', at: [0,1.35,11.6], size: [0.95,0.2,0.95], color: 'b8b3a3' },
    { t: 'box', at: [0,1.55,11.6], size: [0.65,0.6,0.65], color: 'a7a292' },
    { t: 'turned', at: [0,11.6], color: '918c7d', layers: [[2.15,0.85],[2.3,0.7],[2.65,0.15],[2.85,0.14],[2.95,0.02]] },
    {
      t: 'statue',
      at: [-3.4,12.2],
      deg: -90,
      h: 2.2,
      pedestal: [0,0],
      kind: 'person',
      pose: 'stand',
      wear: 'robe',
      hat: 'mitre',
      arms: 'pray',
      color: 'b8b3a3'
    },
    {
      t: 'statue',
      at: [3.4,12.2],
      deg: 90,
      h: 2.2,
      pedestal: [0,0],
      kind: 'person',
      pose: 'stand',
      wear: 'robe',
      hat: 'mitre',
      arms: 'pray',
      color: 'b8b3a3'
    },
    {
      t: 'statue',
      at: [-3.4,15],
      deg: -90,
      h: 2.2,
      pedestal: [0,0],
      kind: 'person',
      pose: 'stand',
      wear: 'robe',
      hat: 'mitre',
      arms: 'pray',
      color: 'b8b3a3'
    },
    {
      t: 'statue',
      at: [3.4,15],
      deg: 90,
      h: 2.2,
      pedestal: [0,0],
      kind: 'person',
      pose: 'stand',
      wear: 'robe',
      hat: 'mitre',
      arms: 'pray',
      color: 'b8b3a3'
    },
    { t: 'wall', path: [[-7.5,17],[-2,17]], thick: 0.5, h: 0.55, color: '918c7d' },
    { t: 'wall', path: [[2,17],[7.5,17]], thick: 0.5, h: 0.55, color: '918c7d' }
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
