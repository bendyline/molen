// Athlumney Castle: Athlumney Castle in Navan: the roofless grey limestone shell of a long three-storey house with a row of steep stepped gables and large square mullioned openings, joined to a taller square tower house with broken turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'athlumney_castle',
  title: 'Athlumney Castle',
  anchor: [-6.6750348,53.6502561],
  heading: 31,
  description: 'Athlumney Castle in Navan: the roofless grey limestone shell of a long three-storey house with a row of steep stepped gables and large square mullioned openings, joined to a taller square tower house with broken turrets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9a968a', base: '7b766a', trim: 'a29c8d' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[0.3,-5],[0.3,-10.4]],
      h: 8.6,
      thick: 1.1,
      ragged: 0.03,
      step: 1.8,
      holes: [
        { edge: 0, n: 2, bay: 2.4, sill: 4.6, w: 1.3, h: 1.6, head: 'flat' },
        { edge: 0, n: 1, sill: 1.4, w: 1.4, h: 1.5, head: 'flat' }
      ]
    },
    { t: 'box', at: [0.5,4.6,-8.9], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.5,4.6,-6.5], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.5,1.4,-7.7], size: [0.12,1.5,1.4], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.3,8.3,-7.7], size: [1.04,1.1,4.7], color: '9a968a', deg: 0 },
    { t: 'box', at: [0.3,9.4,-7.7], size: [1.04,1,3.5], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [0.3,10.4,-7.7], size: [1.04,1.1,2.3], color: '9a968a', deg: 0 },
    { t: 'box', at: [0.3,11.5,-7.7], size: [1.04,0.9,1.1], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [0.8400000000000001,8.9,-7.7], size: [0.08,1.2,0.9], color: '35322c', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[0.3,0.40000000000000036],[0.3,-5]],
      h: 8.6,
      thick: 1.1,
      ragged: 0.03,
      step: 1.8,
      holes: [
        { edge: 0, n: 2, bay: 2.4, sill: 4.6, w: 1.3, h: 1.6, head: 'flat' },
        { edge: 0, n: 1, sill: 1.4, w: 1.4, h: 1.5, head: 'flat' }
      ]
    },
    { t: 'box', at: [0.5,4.6,-3.5], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.5,4.6,-1.0999999999999999], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.5,1.4,-2.3], size: [0.12,1.5,1.4], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.3,8.3,-2.3], size: [1.04,1.1,4.7], color: '9a968a', deg: 0 },
    { t: 'box', at: [0.3,9.4,-2.3], size: [1.04,1,3.5], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [0.3,10.4,-2.3], size: [1.04,0.9,2.3], color: '9a968a', deg: 0 },
    { t: 'box', at: [0.3,11.3,-2.3], size: [1.04,0.9,1.1], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [0.8400000000000001,8.9,-2.3], size: [0.08,1.2,0.9], color: '35322c', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[0.3,5.800000000000001],[0.3,0.40000000000000036]],
      h: 8.6,
      thick: 1.1,
      ragged: 0.03,
      step: 1.8,
      holes: [
        { edge: 0, n: 2, bay: 2.4, sill: 4.6, w: 1.3, h: 1.6, head: 'flat' },
        { edge: 0, n: 1, sill: 1.4, w: 1.4, h: 1.5, head: 'flat' }
      ]
    },
    { t: 'box', at: [0.5,4.6,1.9000000000000006], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.5,4.6,4.300000000000001], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.5,1.4,3.1000000000000005], size: [0.12,1.5,1.4], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.3,8.3,3.1000000000000005], size: [1.04,1.1,4.7], color: '9a968a', deg: 0 },
    { t: 'box', at: [0.3,9.4,3.1000000000000005], size: [1.04,1,3.5], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [0.3,10.4,3.1000000000000005], size: [1.04,1.1,2.3], color: '9a968a', deg: 0 },
    { t: 'box', at: [0.3,11.5,3.1000000000000005], size: [1.04,0.9,1.1], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [0.8400000000000001,8.9,3.1000000000000005], size: [0.08,1.2,0.9], color: '35322c', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[0.3,11.200000000000003],[0.3,5.8000000000000025]],
      h: 8.6,
      thick: 1.1,
      ragged: 0.03,
      step: 1.8,
      holes: [
        { edge: 0, n: 2, bay: 2.4, sill: 4.6, w: 1.3, h: 1.6, head: 'flat' },
        { edge: 0, n: 1, sill: 1.4, w: 1.4, h: 1.5, head: 'flat' }
      ]
    },
    { t: 'box', at: [0.5,4.6,7.300000000000003], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.5,4.6,9.700000000000003], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.5,1.4,8.500000000000004], size: [0.12,1.5,1.4], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.3,8.3,8.500000000000004], size: [1.04,1.1,4.7], color: '9a968a', deg: 0 },
    { t: 'box', at: [0.3,9.4,8.500000000000004], size: [1.04,1,3.5], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [0.3,10.4,8.500000000000004], size: [1.04,0.9,2.3], color: '9a968a', deg: 0 },
    { t: 'box', at: [0.3,11.3,8.500000000000004], size: [1.04,0.9,1.1], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [0.8400000000000001,8.9,8.500000000000004], size: [0.08,1.2,0.9], color: '35322c', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[0.3,16.6],[0.3,11.200000000000001]],
      h: 8.6,
      thick: 1.1,
      ragged: 0.03,
      step: 1.8,
      holes: [
        { edge: 0, n: 2, bay: 2.4, sill: 4.6, w: 1.3, h: 1.6, head: 'flat' },
        { edge: 0, n: 1, sill: 1.4, w: 1.4, h: 1.5, head: 'flat' }
      ]
    },
    { t: 'box', at: [0.5,4.6,12.700000000000003], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.5,4.6,15.100000000000001], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.5,1.4,13.900000000000002], size: [0.12,1.5,1.4], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [0.3,8.3,13.900000000000002], size: [1.04,1.1,4.7], color: '9a968a', deg: 0 },
    { t: 'box', at: [0.3,9.4,13.900000000000002], size: [1.04,1,3.5], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [0.3,10.4,13.900000000000002], size: [1.04,1.1,2.3], color: '9a968a', deg: 0 },
    { t: 'box', at: [0.3,11.5,13.900000000000002], size: [1.04,0.9,1.1], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [0.8400000000000001,8.9,13.900000000000002], size: [0.08,1.2,0.9], color: '35322c', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[-8.2,-10.4],[-8.2,-5]],
      h: 8.6,
      thick: 1.1,
      ragged: 0.03,
      step: 1.8,
      holes: [
        { edge: 0, n: 2, bay: 2.4, sill: 4.6, w: 1.3, h: 1.6, head: 'flat' },
        { edge: 0, n: 1, sill: 1.4, w: 1.4, h: 1.5, head: 'flat' }
      ]
    },
    { t: 'box', at: [-8.399999999999999,4.6,-8.9], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.399999999999999,4.6,-6.5], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.399999999999999,1.4,-7.7], size: [0.12,1.5,1.4], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.2,8.3,-7.7], size: [1.04,1.1,4.7], color: '9a968a', deg: 0 },
    { t: 'box', at: [-8.2,9.4,-7.7], size: [1.04,1,3.5], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [-8.2,10.4,-7.7], size: [1.04,1.1,2.3], color: '9a968a', deg: 0 },
    { t: 'box', at: [-8.2,11.5,-7.7], size: [1.04,0.9,1.1], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [-8.739999999999998,8.9,-7.7], size: [0.08,1.2,0.9], color: '35322c', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[-8.2,-5],[-8.2,0.40000000000000036]],
      h: 8.6,
      thick: 1.1,
      ragged: 0.03,
      step: 1.8,
      holes: [
        { edge: 0, n: 2, bay: 2.4, sill: 4.6, w: 1.3, h: 1.6, head: 'flat' },
        { edge: 0, n: 1, sill: 1.4, w: 1.4, h: 1.5, head: 'flat' }
      ]
    },
    { t: 'box', at: [-8.399999999999999,4.6,-3.5], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-8.399999999999999,4.6,-1.0999999999999999],
      size: [0.12,1.6,1.3],
      color: '35322c',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-8.399999999999999,1.4,-2.3], size: [0.12,1.5,1.4], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.2,8.3,-2.3], size: [1.04,1.1,4.7], color: '9a968a', deg: 0 },
    { t: 'box', at: [-8.2,9.4,-2.3], size: [1.04,1,3.5], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [-8.2,10.4,-2.3], size: [1.04,0.9,2.3], color: '9a968a', deg: 0 },
    { t: 'box', at: [-8.2,11.3,-2.3], size: [1.04,0.9,1.1], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [-8.739999999999998,8.9,-2.3], size: [0.08,1.2,0.9], color: '35322c', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[-8.2,0.40000000000000036],[-8.2,5.800000000000001]],
      h: 8.6,
      thick: 1.1,
      ragged: 0.03,
      step: 1.8,
      holes: [
        { edge: 0, n: 2, bay: 2.4, sill: 4.6, w: 1.3, h: 1.6, head: 'flat' },
        { edge: 0, n: 1, sill: 1.4, w: 1.4, h: 1.5, head: 'flat' }
      ]
    },
    { t: 'box', at: [-8.399999999999999,4.6,1.9000000000000006], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.399999999999999,4.6,4.300000000000001], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.399999999999999,1.4,3.1000000000000005], size: [0.12,1.5,1.4], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.2,8.3,3.1000000000000005], size: [1.04,1.1,4.7], color: '9a968a', deg: 0 },
    { t: 'box', at: [-8.2,9.4,3.1000000000000005], size: [1.04,1,3.5], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [-8.2,10.4,3.1000000000000005], size: [1.04,1.1,2.3], color: '9a968a', deg: 0 },
    { t: 'box', at: [-8.2,11.5,3.1000000000000005], size: [1.04,0.9,1.1], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [-8.739999999999998,8.9,3.1000000000000005], size: [0.08,1.2,0.9], color: '35322c', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[-8.2,5.8000000000000025],[-8.2,11.200000000000003]],
      h: 8.6,
      thick: 1.1,
      ragged: 0.03,
      step: 1.8,
      holes: [
        { edge: 0, n: 2, bay: 2.4, sill: 4.6, w: 1.3, h: 1.6, head: 'flat' },
        { edge: 0, n: 1, sill: 1.4, w: 1.4, h: 1.5, head: 'flat' }
      ]
    },
    { t: 'box', at: [-8.399999999999999,4.6,7.300000000000003], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.399999999999999,4.6,9.700000000000003], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.399999999999999,1.4,8.500000000000004], size: [0.12,1.5,1.4], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.2,8.3,8.500000000000004], size: [1.04,1.1,4.7], color: '9a968a', deg: 0 },
    { t: 'box', at: [-8.2,9.4,8.500000000000004], size: [1.04,1,3.5], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [-8.2,10.4,8.500000000000004], size: [1.04,0.9,2.3], color: '9a968a', deg: 0 },
    { t: 'box', at: [-8.2,11.3,8.500000000000004], size: [1.04,0.9,1.1], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [-8.739999999999998,8.9,8.500000000000004], size: [0.08,1.2,0.9], color: '35322c', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[-8.2,11.200000000000001],[-8.2,16.6]],
      h: 8.6,
      thick: 1.1,
      ragged: 0.03,
      step: 1.8,
      holes: [
        { edge: 0, n: 2, bay: 2.4, sill: 4.6, w: 1.3, h: 1.6, head: 'flat' },
        { edge: 0, n: 1, sill: 1.4, w: 1.4, h: 1.5, head: 'flat' }
      ]
    },
    { t: 'box', at: [-8.399999999999999,4.6,12.700000000000003], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.399999999999999,4.6,15.100000000000001], size: [0.12,1.6,1.3], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.399999999999999,1.4,13.900000000000002], size: [0.12,1.5,1.4], color: '35322c', deg: 0, near: 1 },
    { t: 'box', at: [-8.2,8.3,13.900000000000002], size: [1.04,1.1,4.7], color: '9a968a', deg: 0 },
    { t: 'box', at: [-8.2,9.4,13.900000000000002], size: [1.04,1,3.5], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [-8.2,10.4,13.900000000000002], size: [1.04,1.1,2.3], color: '9a968a', deg: 0 },
    { t: 'box', at: [-8.2,11.5,13.900000000000002], size: [1.04,0.9,1.1], color: '9a968a', deg: 0, near: 1 },
    { t: 'box', at: [-8.739999999999998,8.9,13.900000000000002], size: [0.08,1.2,0.9], color: '35322c', deg: 0, near: 1 },
    { t: 'wall', path: [[-8.3,16.4],[0.6,16.4]], h: [9,9], thick: 1.1, ragged: 0.05 },
    { t: 'wall', path: [[-8.5,-10.4],[0.4,-10.6]], h: [9.4,9], thick: 1.1, ragged: 0.1 },
    {
      t: 'wall',
      path: [[0.6,-6.8],[8,-6.8],[8,-17],[0.6,-17],[0.6,-6.8]],
      h: [14.6,15.4,14.2,13.6,14.6],
      thick: 1.4,
      ragged: 0.09,
      step: 1.3,
      holes: [
        { edge: 0, n: 1, sill: 5.4, w: 1, h: 1.3, head: 'flat' },
        { edge: 0, n: 1, sill: 10, w: 0.8, h: 1.1, head: 'flat' },
        { edge: 1, n: 2, bay: 3.6, sill: 7.6, w: 1, h: 1.6, head: 'flat' },
        { edge: 1, n: 1, sill: 0.2, w: 1.2, h: 2, head: 'flat' },
        { edge: 2, n: 1, sill: 9, w: 1, h: 1.4, head: 'flat' },
        { edge: 3, n: 1, sill: 6, w: 1.6, h: 2.2, head: 'flat' }
      ]
    },
    { t: 'wall', path: [[6.4,-16.6],[8.2,-16.6]], h: 18.6, thick: 2, ragged: 0.06, step: 0.7 },
    { t: 'wall', path: [[6.4,-7.2],[8.2,-7.2]], h: 17.4, thick: 2, ragged: 0.08, step: 0.7 },
    { t: 'wall', path: [[0.4,-17],[2.6,-17]], h: 17, thick: 1.8, ragged: 0.1, step: 0.7 },
    { t: 'box', at: [-4,8.8,16.4], size: [1.2,4,1.4], color: '9a968a', deg: 0 },
    { t: 'box', at: [-4,9,-10.5], size: [1.2,3,1.4], color: '9a968a', deg: 0 },
    { t: 'wall', path: [[8,-17],[17,-17],[17,-2]], h: 2.4, thick: 0.8, ragged: 0.3, color: '858073' }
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
