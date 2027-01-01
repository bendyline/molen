// Agbokim Waterfalls: Agbokim Waterfalls: a thick central fall with thinner ones on either side, off a green ledge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'agbokim_waterfalls',
  title: 'Agbokim Waterfalls',
  anchor: [8.912777777777778,5.906944444444445],
  heading: 0,
  description: 'Agbokim Waterfalls: a thick central fall with thinner ones on either side, off a green ledge.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -49,
    z: -98,
    step: 6,
    nx: 21,
    h: [22.9,23.3,23.6,23.9,24.1,24.3,24.5,24.5,24.5,24.5,24.4,24.4,24.3,24.1,23.9,23.7,23.6,23.7,23.8,24,24.5,23.3,23.6,23.9,24.2,24.3,24.4,24.5,24.5,24.5,24.5,24.4,24.2,24,23.9,23.8,23.6,23.7,23.9,24,24.2,24.5,23.6,23.9,24.2,24.4,24.5,24.5,24.5,24.5,24.5,24.5,24.3,24,23.8,23.7,23.6,23.6,23.7,24,24.3,24.4,24.5,23.2,23.4,23.7,23.8,23.8,23.8,23.8,23.8,23.7,23.6,23.4,23.2,23,23,23.1,23.3,23.5,23.8,24.1,24.3,24.4,22.6,22.7,22.8,22.9,22.9,22.9,22.9,22.7,22.6,22.4,22.2,22.1,22,22.2,22.5,22.9,23.2,23.5,23.8,24.1,24.2,21.9,21.9,22,22,22,22,22,21.7,21.4,21.1,21.1,21,21,21.3,21.9,22.4,22.8,23.2,23.5,23.8,24.1,21.2,21.1,21,20.9,20.7,20.5,20.4,20,19.6,19.2,19.3,19.4,19.5,20,20.7,21.3,21.9,22.3,22.8,23.2,23.5,20.4,20.1,19.8,19.5,19.1,18.6,18.2,17.7,17.2,16.7,16.9,17.2,17.5,18.2,18.9,19.7,20.4,21,21.7,22.3,22.7,19.7,19.2,18.7,18.1,17.4,16.7,15.9,15.4,14.8,14.2,14.6,15.1,15.6,16.3,17.2,18.1,18.9,19.8,20.6,21.3,21.9,18.9,18.2,17.5,16.7,15.7,14.7,13.7,13.1,12.5,11.8,12.3,12.9,13.5,14.4,15.3,16.2,17.1,18.1,19.1,19.9,20.6,17.9,17,16.1,15.1,13.9,12.7,11.5,10.9,10.3,9.6,10.1,10.7,11.3,12.2,13.1,14,14.9,15.9,16.9,17.8,18.7,16.9,15.8,14.7,13.5,12.1,10.7,9.3,8.7,8,7.4,7.9,8.5,9.1,9.9,10.9,11.8,12.7,13.7,14.6,15.7,16.8,15.9,14.6,13.3,12,10.4,8.8,7.3,6.6,6,5.3,5.7,6.3,6.9,7.7,8.6,9.5,10.4,11.4,12.4,13.5,14.8,14.9,13.4,11.9,10.4,8.9,7.5,6,5.3,4.5,3.8,4,4.4,4.8,5.4,6.2,7,8,9.1,10.1,11.3,12.7,13.8,12.1,10.4,8.8,7.5,6.1,4.8,3.9,3,2.2,2.2,2.4,2.6,3.2,3.9,4.6,5.5,6.7,7.9,9.1,10.6,12.8,10.9,9,7.3,6,4.8,3.5,2.6,1.6,0.6,0.5,0.5,0.5,0.9,1.5,2.2,3.1,4.4,5.6,7,8.6,11.2,9.4,7.7,6,5,3.9,2.9,1.7,0.6,-0.6,-0.9,-1.1,-1.4,-0.9,-0.2,0.5,1.6,3,4.3,5.8,7.3,9.7,8,6.3,4.8,4,3.1,2.2,0.8,-0.5,-1.8,-2.4,-2.8,-3.2,-2.7,-1.9,-1.1,0.1,1.5,3,4.5,6.1,8.1,6.6,5,3.6,2.9,2.2,1.5,0,-1.5,-3.1,-3.8,-4.4,-5,-4.5,-3.6,-2.7,-1.5,0.1,1.7,3.3,4.8,6.6,5.1,3.6,2.3,1.8,1.2,0.6,-0.8,-2.1,-3.5,-4.3,-4.9,-5.5,-5,-4,-3,-1.7,-0.1,1.5,3.1,4.6,5.1,3.7,2.3,1.1,0.6,0.2,-0.3,-1.5,-2.7,-3.9,-4.6,-5.2,-5.8,-5.3,-4.1,-3,-1.7,-0.1,1.5,3,4.4,3.6,2.2,0.9,-0.2,-0.5,-0.9,-1.2,-2.2,-3.2,-4.2,-4.9,-5.6,-6.2,-5.5,-4.3,-3.1,-1.7,-0.1,1.5,3,4.3,1.8,0.6,-0.6,-1.7,-1.9,-2.1,-2.3,-3.1,-3.8,-4.6,-5,-5.3,-5.7,-4.9,-3.7,-2.4,-1,0.5,2,3.4,4.6,-0.1,-1.2,-2.3,-3.2,-3.3,-3.4,-3.6,-4,-4.5,-4.9,-4.9,-4.9,-4.8,-4,-2.7,-1.4,-0.1,1.3,2.7,4,5.1]
  }
};

const design = {
  tone: { base: '5b5546', wall: '3f4f34', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '3f4f34',
      detail: 2.6,
      t: 'falls',
      top: [10,-80],
      foot: [10,14],
      w: 34,
      wide: 110,
      spread: 1.12,
      split: [[-0.72,-0.55],[0.36,0.5]]
    },
    { t: 'rock', at: [37.5,18.1], w: 3.3, d: 2.5, h: 1.5, deg: 84, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-11.4,32.2], w: 6.3, d: 4.7, h: 2.9, deg: 59, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [33.7,9.4], w: 5.9, d: 4.4, h: 2.7, deg: 50, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-17.7,20], w: 4.7, d: 3.5, h: 2.2, deg: 4, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [35.3,8.4], w: 4.3, d: 3.2, h: 2, deg: 167, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-12.7,29.8], w: 6.5, d: 4.8, h: 3, deg: 53, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [34.3,18.5], w: 7.1, d: 5.3, h: 3.3, deg: 136, shape: 'boulder', seed: 7, near: 1 }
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
