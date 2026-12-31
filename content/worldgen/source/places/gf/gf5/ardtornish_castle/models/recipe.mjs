// Ardtornish Castle: Ardtornish Castle on its knoll above the Sound of Mull: a roofless hall of thick dark rubble, with broken walls, a high end gable with a window opening and grassy stumps of masonry.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ardtornish_castle',
  title: 'Ardtornish Castle',
  anchor: [-5.7536213,56.51913579],
  heading: 23.19859051,
  description: 'Ardtornish Castle on its knoll above the Sound of Mull: a roofless hall of thick dark rubble, with broken walls, a high end gable with a window opening and grassy stumps of masonry.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '6e6659', base: '645d52', trim: '7a7265' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'wall', path: [[-10.6,6.2],[-10.6,2.2]], h: [6.6,9], thick: 3, ragged: 0.12, step: 1 },
    { t: 'wall', path: [[-10.6,-2],[-10.6,-6.6]], h: [8.6,6.4], thick: 3, ragged: 0.12, step: 1 },
    { t: 'wall', path: [[-10.6,2.3],[-10.6,-2.1]], h: 4.6, thick: 2.6 },
    { t: 'box', at: [-10.6,6.7,0.1], size: [2.4,0.5,4.6], color: '6e6659', deg: 0 },
    { t: 'box', at: [-10.6,4.6,-1.05], size: [2.4,2.1,1.49], color: '6e6659', deg: 0 },
    { t: 'box', at: [-10.6,4.6,1.25], size: [2.4,2.1,1.45], color: '6e6659', deg: 0 },
    {
      t: 'wall',
      path: [[-10.6,-6.6],[-4,-6.8],[2,-6.8],[12.4,-7]],
      h: [6.4,5.4,6.8,4.2],
      thick: 2.4,
      ragged: 0.2,
      step: 1.4
    },
    { t: 'wall', path: [[12.4,-7],[13,-0.5],[11.4,6.2]], h: [4.2,3,3.6], thick: 1.8, ragged: 0.3, step: 1.3 },
    {
      t: 'wall',
      path: [[11.4,6.2],[1,6.3],[-4,6.4],[-10.6,6.2]],
      h: [3.6,5,5.8,6.6],
      thick: 2,
      ragged: 0.22,
      step: 1.4,
      holes: [{"edge":1,"at":2.5,"n":1,"sill":2.6,"h":1.1,"w":0.9,"head":"flat"}]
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
