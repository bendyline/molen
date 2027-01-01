// Wressle Castle: Wressle Castle: the surviving south range of the Percy castle, a long wall of pale cream limestone with traceried window openings between two taller square towers with battered feet, parapets and tall chimney turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wressle_castle',
  title: 'Wressle Castle',
  anchor: [-0.9288958,53.775509],
  heading: 0.324631,
  description: 'Wressle Castle: the surviving south range of the Percy castle, a long wall of pale cream limestone with traceried window openings between two taller square towers with battered feet, parapets and tall chimney turrets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a79c83', trim: 'b5ab93', base: '948a73' },
  mat: { wall: 'stone_ashlar', trim: 'stone_limestone', base: 'stone_ashlar' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-24,5.4],[-11,5.4],[-11,-7],[-24,-7],[-24,5.4]],
      h: 14.6,
      color: 'a79c83',
      thick: 1.4,
      ragged: 0.015,
      step: 2.5,
      holes: [
        { edge: 0, at: 5.15, sill: 12.4, w: 0.8, h: 1.4, head: 'round', n: 1 },
        { edge: 0, at: 6.550000000000001, sill: 12.4, w: 0.8, h: 1.4, head: 'round', n: 1 },
        { edge: 3, at: 4.7, sill: 8.6, w: 0.9, h: 2, head: 'pointed', n: 1 },
        { edge: 3, at: 7.7, sill: 8.6, w: 0.9, h: 2, head: 'pointed', n: 1 },
        { edge: 2, at: 9.1, sill: 8.4, w: 1, h: 2, head: 'flat', n: 1 },
        { edge: 0, at: 2.9900000000000007, sill: 8.2, w: 1, h: 2.4, head: 'pointed', n: 1 },
        { edge: 0, at: 8.709999999999999, sill: 8.2, w: 1, h: 2.4, head: 'pointed', n: 1 },
        { edge: 0, at: 10.01, sill: 8.2, w: 1, h: 2.4, head: 'pointed', n: 1 },
        { edge: 1, at: 8.432, sill: 8, w: 1, h: 2.4, head: 'pointed', n: 1 },
        { edge: 2, at: 3.9, sill: 4, w: 1, h: 2, head: 'flat', n: 1 },
        { edge: 1, at: 4.34, sill: 3.4, w: 1, h: 2.6, head: 'pointed', n: 1 },
        { edge: 3, at: 6.2, sill: 3.4, w: 1, h: 2.6, head: 'pointed', n: 1 }
      ]
    },
    { t: 'box', at: [-19.71,8.2,5.4], size: [1,2.4,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-21.11,3.2,5.4], size: [1.2,2.8,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-19.61,3.2,5.4], size: [1.2,2.8,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-14.64,3.2,5.4], size: [1.2,2.8,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'wall',
      path: [[12,5.4],[24,5.4],[24,-7],[12,-7],[12,5.4]],
      h: 15.6,
      color: 'a79c83',
      thick: 1.4,
      ragged: 0.015,
      step: 2.5,
      holes: [
        { edge: 0, at: 4.7, sill: 12.4, w: 0.8, h: 1.4, head: 'round', n: 1 },
        { edge: 0, at: 6.1000000000000005, sill: 12.4, w: 0.8, h: 1.4, head: 'round', n: 1 },
        { edge: 3, at: 4.7, sill: 8.6, w: 0.9, h: 2, head: 'pointed', n: 1 },
        { edge: 3, at: 7.7, sill: 8.6, w: 0.9, h: 2, head: 'pointed', n: 1 },
        { edge: 2, at: 8.399999999999999, sill: 8.4, w: 1, h: 2, head: 'flat', n: 1 },
        { edge: 0, at: 2.7100000000000004, sill: 8.2, w: 1, h: 2.4, head: 'pointed', n: 1 },
        { edge: 0, at: 7.99, sill: 8.2, w: 1, h: 2.4, head: 'pointed', n: 1 },
        { edge: 0, at: 9.290000000000001, sill: 8.2, w: 1, h: 2.4, head: 'pointed', n: 1 },
        { edge: 1, at: 8.432, sill: 8, w: 1, h: 2.4, head: 'pointed', n: 1 },
        { edge: 2, at: 3.5999999999999996, sill: 4, w: 1, h: 2, head: 'flat', n: 1 },
        { edge: 1, at: 4.34, sill: 3.4, w: 1, h: 2.6, head: 'pointed', n: 1 },
        { edge: 3, at: 6.2, sill: 3.4, w: 1, h: 2.6, head: 'pointed', n: 1 }
      ]
    },
    { t: 'box', at: [16.01,8.2,5.4], size: [1,2.4,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [14.61,3.2,5.4], size: [1.2,2.8,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [16.11,3.2,5.4], size: [1.2,2.8,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [20.64,3.2,5.4], size: [1.2,2.8,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'wall',
      path: [[-11.4,3.6],[12.4,3.6]],
      h: 9.4,
      color: 'a79c83',
      thick: 1.4,
      ragged: 0.02,
      step: 1.5,
      holes: [
        { edge: 0, at: 22.134, sill: 6.2, w: 0.8, h: 0.9, head: 'flat', n: 1 },
        { edge: 0, at: 3.1480000000000006, sill: 3.6, w: 0.9, h: 2.5, head: 'pointed', n: 1 },
        { edge: 0, at: 7.048, sill: 3.6, w: 0.9, h: 2.5, head: 'pointed', n: 1 },
        { edge: 0, at: 10.948, sill: 3.6, w: 0.9, h: 2.5, head: 'pointed', n: 1 },
        { edge: 0, at: 14.848, sill: 3.6, w: 0.9, h: 2.5, head: 'pointed', n: 1 },
        { edge: 0, at: 18.748, sill: 3.6, w: 0.9, h: 2.5, head: 'pointed', n: 1 }
      ]
    },
    { t: 'box', at: [-8.25,0.8,3.6], size: [0.7,1,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-4.35,0.8,3.6], size: [0.7,1,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-0.45,0.8,3.6], size: [0.7,1,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [3.45,0.8,3.6], size: [0.7,1,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [7.35,0.8,3.6], size: [0.7,1,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'wall',
      path: [[-11.4,-5.6],[12.4,-5.6]],
      h: [8,7],
      color: '948a73',
      thick: 1.2,
      ragged: 0.2,
      step: 1.5,
      holes: [
        { edge: 0, at: 3.5, sill: 2.8, w: 1, h: 2.4, head: 'pointed', n: 1 },
        { edge: 0, at: 7.7, sill: 2.8, w: 1, h: 2.4, head: 'pointed', n: 1 },
        { edge: 0, at: 11.9, sill: 2.8, w: 1, h: 2.4, head: 'pointed', n: 1 },
        { edge: 0, at: 16.1, sill: 2.8, w: 1, h: 2.4, head: 'pointed', n: 1 },
        { edge: 0, at: 20.3, sill: 2.8, w: 1, h: 2.4, head: 'pointed', n: 1 }
      ]
    },
    { t: 'box', at: [-17.5,12.7,6.2], size: [13.6,0.3,0.25], color: 'b5ab93', deg: 0 },
    { t: 'box', at: [-17.5,14.45,6.15], size: [13.7,0.3,0.3], color: 'b5ab93', deg: 0 },
    { t: 'box', at: [-17.5,0,6.2], size: [13.799999999999999,1.5,0.3], color: '948a73', deg: 0 },
    { t: 'box', at: [18,13.7,6.2], size: [12.6,0.3,0.25], color: 'b5ab93', deg: 0 },
    { t: 'box', at: [18,15.45,6.15], size: [12.7,0.3,0.3], color: 'b5ab93', deg: 0 },
    { t: 'box', at: [18,0,6.2], size: [12.799999999999999,1.5,0.3], color: '948a73', deg: 0 },
    { t: 'box', at: [0.5,7.9,4.38], size: [22.6,0.25,0.2], color: 'b5ab93', deg: 0 },
    { t: 'prism', of: { rect: [11.4,4.6,2.6,2.6,0] }, y: 0, h: 12.6, inset: 0.1, slot: 'wall', color: 'a79c83' },
    { t: 'prism', of: { circle: [-12.6,4.4,1.25,8,22.5] }, y: 14.4, h: 3.6, inset: 0.1, slot: 'wall', color: 'a79c83' },
    { t: 'turned', at: [-12.6,4.4], slot: 'trim', color: 'b5ab93', layers: [[17.95,1.45],[18.45,1.45]] },
    { t: 'prism', of: { circle: [13.6,4.4,1.25,8,22.5] }, y: 15.4, h: 3.6, inset: 0.1, slot: 'wall', color: 'a79c83' },
    { t: 'turned', at: [13.6,4.4], slot: 'trim', color: 'b5ab93', layers: [[18.95,1.45],[19.45,1.45]] }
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
