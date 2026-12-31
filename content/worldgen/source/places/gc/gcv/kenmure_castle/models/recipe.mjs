// Kenmure Castle: Kenmure Castle: a roofless L-shaped house of grey weathered harling, with rows of empty square windows in three and four storeys, broken gables with many chimney stubs on one wing and a taller square tower block at the end of the other.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kenmure_castle',
  title: 'Kenmure Castle',
  anchor: [-4.1384298,55.06331678],
  heading: 18,
  description: 'Kenmure Castle: a roofless L-shaped house of grey weathered harling, with rows of empty square windows in three and four storeys, broken gables with many chimney stubs on one wing and a taller square tower block at the end of the other.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '86817a', trim: '9a948a', base: '736e68' },
  mat: { wall: 'stucco', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-20,-6],[-2,-6]],
      h: [13,13.6],
      color: '86817a',
      thick: 1.4,
      ragged: 0.05,
      step: 1.5,
      holes: [
        { edge: 0, at: 2.4000000000000004, sill: 10.6, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 0, at: 5.7, sill: 10.6, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 0, at: 9, sill: 10.6, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 0, at: 12.3, sill: 10.6, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 0, at: 15.6, sill: 10.6, w: 1, h: 1.5, head: 'flat', n: 1 }
      ]
    },
    { t: 'box', at: [-17.6,7.8,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-14.3,7.8,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-11,7.8,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-7.7,7.8,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-4.4,7.8,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-17.6,4.4,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-14.3,4.4,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-11,4.4,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-7.7,4.4,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-4.4,4.4,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-17.6,1,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-14.3,1,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-11,1,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-7.7,1,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    { t: 'box', at: [-4.4,1,-6], size: [1,1.5,1.54], color: '26231e', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'wall',
      path: [[-20,-15],[-20,-6]],
      h: [12.6,13],
      color: '736e68',
      thick: 1.4,
      ragged: 0.06,
      step: 1.5,
      holes: [
        { edge: 0, at: 2.8, sill: 8.6, w: 1.1, h: 1.6, head: 'flat', n: 1 },
        { edge: 0, at: 6.2, sill: 8.6, w: 1.1, h: 1.6, head: 'flat', n: 1 }
      ]
    },
    { t: 'box', at: [-20,5,-12.2], size: [1.1,1.6,1.54], color: '26231e', deg: 90, slot: 'trim', near: 1 },
    { t: 'box', at: [-20,5,-8.8], size: [1.1,1.6,1.54], color: '26231e', deg: 90, slot: 'trim', near: 1 },
    { t: 'box', at: [-20,1.2,-12.2], size: [1.1,1.6,1.54], color: '26231e', deg: 90, slot: 'trim', near: 1 },
    { t: 'box', at: [-20,1.2,-8.8], size: [1.1,1.6,1.54], color: '26231e', deg: 90, slot: 'trim', near: 1 },
    {
      t: 'wall',
      path: [[-2,-15],[-20,-15]],
      h: [13,12],
      color: '736e68',
      thick: 1.4,
      ragged: 0.1,
      step: 1.5,
      holes: [
        { edge: 0, at: 3, sill: 8.6, w: 1.1, h: 1.6, head: 'flat', n: 1 },
        { edge: 0, at: 7, sill: 8.6, w: 1.1, h: 1.6, head: 'flat', n: 1 },
        { edge: 0, at: 11, sill: 8.6, w: 1.1, h: 1.6, head: 'flat', n: 1 },
        { edge: 0, at: 15, sill: 8.6, w: 1.1, h: 1.6, head: 'flat', n: 1 }
      ]
    },
    { t: 'box', at: [-5,5,-15], size: [1.1,1.6,1.54], color: '26231e', deg: 180, slot: 'trim', near: 1 },
    { t: 'box', at: [-9,5,-15], size: [1.1,1.6,1.54], color: '26231e', deg: 180, slot: 'trim', near: 1 },
    { t: 'box', at: [-13,5,-15], size: [1.1,1.6,1.54], color: '26231e', deg: 180, slot: 'trim', near: 1 },
    { t: 'box', at: [-17,5,-15], size: [1.1,1.6,1.54], color: '26231e', deg: 180, slot: 'trim', near: 1 },
    { t: 'box', at: [-5,1.2,-15], size: [1.1,1.6,1.54], color: '26231e', deg: 180, slot: 'trim', near: 1 },
    { t: 'box', at: [-9,1.2,-15], size: [1.1,1.6,1.54], color: '26231e', deg: 180, slot: 'trim', near: 1 },
    { t: 'box', at: [-13,1.2,-15], size: [1.1,1.6,1.54], color: '26231e', deg: 180, slot: 'trim', near: 1 },
    { t: 'box', at: [-17,1.2,-15], size: [1.1,1.6,1.54], color: '26231e', deg: 180, slot: 'trim', near: 1 },
    {
      t: 'sheet',
      slot: 'wall',
      color: '86817a',
      faces: [
        [[-18.5,12,-5.48],[-14.5,12,-5.48],[-15.9,16,-5.48],[-17.1,16,-5.48]],
        [[-17.1,16,-6.54],[-15.9,16,-6.54],[-14.5,12,-6.54],[-18.5,12,-6.54]],
        [[-18.5,12,-5.48],[-18.5,12,-6.54],[-14.5,12,-6.54],[-14.5,12,-5.48]],
        [[-14.5,12,-5.48],[-14.5,12,-6.54],[-15.9,16,-6.54],[-15.9,16,-5.48]],
        [[-15.9,16,-5.48],[-15.9,16,-6.54],[-17.1,16,-6.54],[-17.1,16,-5.48]],
        [[-17.1,16,-5.48],[-17.1,16,-6.54],[-18.5,12,-6.54],[-18.5,12,-5.48]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '86817a',
      faces: [
        [[-12.5,12,-5.48],[-8.5,12,-5.48],[-9.9,15,-5.48],[-11.1,15,-5.48]],
        [[-11.1,15,-6.54],[-9.9,15,-6.54],[-8.5,12,-6.54],[-12.5,12,-6.54]],
        [[-12.5,12,-5.48],[-12.5,12,-6.54],[-8.5,12,-6.54],[-8.5,12,-5.48]],
        [[-8.5,12,-5.48],[-8.5,12,-6.54],[-9.9,15,-6.54],[-9.9,15,-5.48]],
        [[-9.9,15,-5.48],[-9.9,15,-6.54],[-11.1,15,-6.54],[-11.1,15,-5.48]],
        [[-11.1,15,-5.48],[-11.1,15,-6.54],[-12.5,12,-6.54],[-12.5,12,-5.48]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '86817a',
      faces: [
        [[-7,12,-5.48],[-3,12,-5.48],[-4.4,15.6,-5.48],[-5.6,15.6,-5.48]],
        [[-5.6,15.6,-6.54],[-4.4,15.6,-6.54],[-3,12,-6.54],[-7,12,-6.54]],
        [[-7,12,-5.48],[-7,12,-6.54],[-3,12,-6.54],[-3,12,-5.48]],
        [[-3,12,-5.48],[-3,12,-6.54],[-4.4,15.6,-6.54],[-4.4,15.6,-5.48]],
        [[-4.4,15.6,-5.48],[-4.4,15.6,-6.54],[-5.6,15.6,-6.54],[-5.6,15.6,-5.48]],
        [[-5.6,15.6,-5.48],[-5.6,15.6,-6.54],[-7,12,-6.54],[-7,12,-5.48]]
      ]
    },
    {
      t: 'chimneys',
      at: [[-16.5,-6,18,1.5,0.9],[-10.5,-6,17,1.5,0.9],[-5,-6,17.6,1.5,0.9],[-19.6,-10.5,16.5,0.9,1.6]],
      color: '736e68'
    },
    {
      t: 'wall',
      path: [[-2,-6],[5,12]],
      h: [11.6,11.4],
      color: '86817a',
      thick: 1.4,
      ragged: 0.05,
      step: 1.5,
      holes: [
        { edge: 0, at: 2.456603957913983, sill: 7.8, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 0, at: 6.056603957913984, sill: 7.8, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 0, at: 9.656603957913983, sill: 7.8, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 0, at: 13.256603957913983, sill: 7.8, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 0, at: 16.856603957913983, sill: 7.8, w: 1, h: 1.5, head: 'flat', n: 1 }
      ]
    },
    { t: 'box', at: [-1.11,4.4,-3.71], size: [1,1.5,1.54], color: '26231e', deg: 68.75, slot: 'trim', near: 1 },
    { t: 'box', at: [0.2,4.4,-0.36], size: [1,1.5,1.54], color: '26231e', deg: 68.75, slot: 'trim', near: 1 },
    { t: 'box', at: [1.5,4.4,3], size: [1,1.5,1.54], color: '26231e', deg: 68.75, slot: 'trim', near: 1 },
    { t: 'box', at: [2.8,4.4,6.36], size: [1,1.5,1.54], color: '26231e', deg: 68.75, slot: 'trim', near: 1 },
    { t: 'box', at: [4.11,4.4,9.71], size: [1,1.5,1.54], color: '26231e', deg: 68.75, slot: 'trim', near: 1 },
    { t: 'box', at: [-1.11,1,-3.71], size: [1,1.5,1.54], color: '26231e', deg: 68.75, slot: 'trim', near: 1 },
    { t: 'box', at: [0.2,1,-0.36], size: [1,1.5,1.54], color: '26231e', deg: 68.75, slot: 'trim', near: 1 },
    { t: 'box', at: [1.5,1,3], size: [1,1.5,1.54], color: '26231e', deg: 68.75, slot: 'trim', near: 1 },
    { t: 'box', at: [2.8,1,6.36], size: [1,1.5,1.54], color: '26231e', deg: 68.75, slot: 'trim', near: 1 },
    { t: 'box', at: [4.11,1,9.71], size: [1,1.5,1.54], color: '26231e', deg: 68.75, slot: 'trim', near: 1 },
    {
      t: 'wall',
      path: [[13,9],[6,-9]],
      h: [11,11.8],
      color: '736e68',
      thick: 1.4,
      ragged: 0.08,
      step: 1.5,
      holes: [
        { edge: 0, at: 3.6566039579139833, sill: 8, w: 1.1, h: 1.6, head: 'flat', n: 1 },
        { edge: 0, at: 7.656603957913983, sill: 8, w: 1.1, h: 1.6, head: 'flat', n: 1 },
        { edge: 0, at: 11.656603957913983, sill: 8, w: 1.1, h: 1.6, head: 'flat', n: 1 },
        { edge: 0, at: 15.656603957913983, sill: 8, w: 1.1, h: 1.6, head: 'flat', n: 1 }
      ]
    },
    { t: 'box', at: [11.67,4.6,5.59], size: [1.1,1.6,1.54], color: '26231e', deg: -111.25, slot: 'trim', near: 1 },
    { t: 'box', at: [10.22,4.6,1.86], size: [1.1,1.6,1.54], color: '26231e', deg: -111.25, slot: 'trim', near: 1 },
    { t: 'box', at: [8.78,4.6,-1.86], size: [1.1,1.6,1.54], color: '26231e', deg: -111.25, slot: 'trim', near: 1 },
    { t: 'box', at: [7.33,4.6,-5.59], size: [1.1,1.6,1.54], color: '26231e', deg: -111.25, slot: 'trim', near: 1 },
    { t: 'box', at: [11.67,1.2,5.59], size: [1.1,1.6,1.54], color: '26231e', deg: -111.25, slot: 'trim', near: 1 },
    { t: 'box', at: [10.22,1.2,1.86], size: [1.1,1.6,1.54], color: '26231e', deg: -111.25, slot: 'trim', near: 1 },
    { t: 'box', at: [8.78,1.2,-1.86], size: [1.1,1.6,1.54], color: '26231e', deg: -111.25, slot: 'trim', near: 1 },
    { t: 'box', at: [7.33,1.2,-5.59], size: [1.1,1.6,1.54], color: '26231e', deg: -111.25, slot: 'trim', near: 1 },
    { t: 'wall', path: [[6,-9],[-2,-15]], h: [11.8,12.6], color: '736e68', thick: 1.4, ragged: 0.1, step: 1.5 },
    {
      t: 'wall',
      path: [[3.4,11],[13.4,7],[16.4,14.6],[6.4,18.6],[3.4,11]],
      h: [14.4,14.6,14.8,14.6,14.4],
      color: '86817a',
      thick: 1.3,
      ragged: 0.025,
      step: 1.5,
      holes: [
        { edge: 2, at: 3.3851648071345037, sill: 11.4, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 2, at: 7.385164807134504, sill: 11.4, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 1, at: 2.585339643163099, sill: 11.4, w: 0.9, h: 1.3, head: 'flat', n: 1 },
        { edge: 1, at: 5.585339643163099, sill: 11.4, w: 0.9, h: 1.3, head: 'flat', n: 1 },
        { edge: 3, at: 2.3853396431630998, sill: 11.2, w: 1, h: 1.5, head: 'flat', n: 1 },
        { edge: 3, at: 5.7853396431631, sill: 11.2, w: 1, h: 1.5, head: 'flat', n: 1 }
      ]
    },
    { t: 'box', at: [13.26,8.4,15.86], size: [1,1.5,1.44], color: '26231e', deg: 158.2, slot: 'trim', near: 1 },
    { t: 'box', at: [9.54,8.4,17.34], size: [1,1.5,1.44], color: '26231e', deg: 158.2, slot: 'trim', near: 1 },
    { t: 'box', at: [14.35,8.4,9.4], size: [0.9,1.3,1.44], color: '26231e', deg: 68.46, slot: 'trim', near: 1 },
    { t: 'box', at: [15.45,8.4,12.2], size: [0.9,1.3,1.44], color: '26231e', deg: 68.46, slot: 'trim', near: 1 },
    { t: 'box', at: [5.52,8,16.38], size: [1,1.5,1.44], color: '26231e', deg: -111.54, slot: 'trim', near: 1 },
    { t: 'box', at: [4.28,8,13.22], size: [1,1.5,1.44], color: '26231e', deg: -111.54, slot: 'trim', near: 1 },
    { t: 'box', at: [13.26,4.8,15.86], size: [1,1.5,1.44], color: '26231e', deg: 158.2, slot: 'trim', near: 1 },
    { t: 'box', at: [9.54,4.8,17.34], size: [1,1.5,1.44], color: '26231e', deg: 158.2, slot: 'trim', near: 1 },
    { t: 'box', at: [14.35,4.8,9.4], size: [0.9,1.3,1.44], color: '26231e', deg: 68.46, slot: 'trim', near: 1 },
    { t: 'box', at: [15.45,4.8,12.2], size: [0.9,1.3,1.44], color: '26231e', deg: 68.46, slot: 'trim', near: 1 },
    { t: 'box', at: [5.52,4.6,16.38], size: [1,1.5,1.44], color: '26231e', deg: -111.54, slot: 'trim', near: 1 },
    { t: 'box', at: [4.28,4.6,13.22], size: [1,1.5,1.44], color: '26231e', deg: -111.54, slot: 'trim', near: 1 },
    { t: 'box', at: [13.26,1.2,15.86], size: [1,1.5,1.44], color: '26231e', deg: 158.2, slot: 'trim', near: 1 },
    { t: 'box', at: [9.54,1.2,17.34], size: [1,1.5,1.44], color: '26231e', deg: 158.2, slot: 'trim', near: 1 },
    { t: 'box', at: [5.52,1,16.38], size: [1,1.5,1.44], color: '26231e', deg: -111.54, slot: 'trim', near: 1 },
    { t: 'box', at: [4.28,1,13.22], size: [1,1.5,1.44], color: '26231e', deg: -111.54, slot: 'trim', near: 1 },
    { t: 'prism', of: { rect: [6.4,12.4,4.2,4.4,21.8] }, y: 14, h: 3.6, inset: 0, slot: 'wall', color: '86817a' },
    { t: 'box', at: [6.4,17.6,12.4], size: [4.6,0.3,4.8], color: '736e68', deg: -21.8 },
    { t: 'box', at: [5.56,15.2,14.49], size: [0.9,1.1,0.3], color: '1f1d1a', deg: 22, slot: 'trim' }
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
