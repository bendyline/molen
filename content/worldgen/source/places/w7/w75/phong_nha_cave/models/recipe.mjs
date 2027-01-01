// Phong Nha Cave: Phong Nha Cave: the river runs out of a wide low opening at the foot of a tall grey limestone cliff with forest on its ledges and top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'phong_nha_cave',
  title: 'Phong Nha Cave',
  anchor: [106.28307504,17.5813664],
  heading: 150,
  description: 'Phong Nha Cave: the river runs out of a wide low opening at the foot of a tall grey limestone cliff with forest on its ledges and top.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -46,
    z: -82.4,
    step: 6,
    nx: 17,
    h: [30.6,32.2,33.4,34.2,34.6,34.6,34.4,34.3,34.3,34.1,33.9,33.8,33.6,33.6,33.8,34.2,34.6,28.9,30.4,31.7,32.8,33.5,33.2,33,32.9,32.5,32.3,32.3,32.1,31.8,31.7,31.8,31.9,32,27.2,28.8,30.2,31.4,31.7,31.6,31.5,31.1,30.6,30.2,30.1,29.9,29.8,29.6,29.5,29.5,29.6,25.5,27.2,28.9,29.8,29.9,29.9,29.8,29.1,28.4,28,27.7,27.4,27.2,27.1,27.1,27.1,27.1,23.7,25.4,27.1,27.9,28.2,28.3,27.8,26.8,26.1,25.5,25.1,24.8,24.6,24.5,24.5,24.5,24.5,21.8,23.4,24.6,25.3,26,26.7,25.5,24.4,23.5,23,22.6,22.2,21.9,21.9,21.8,21.8,21.7,19.7,21.2,22,22.7,23.4,23.4,22.7,21.8,20.9,20.4,20,19.6,19.4,19.2,19.2,19.1,18.9,17,18.1,19.2,20,20.6,20.2,19.7,18.9,18.4,17.9,17.5,17.1,17,16.8,16.6,16.3,16.1,13.9,14.9,16,17,17.5,17.3,16.8,16.3,15.8,15.4,14.9,14.7,14.6,14.4,14.2,13.7,13.3,10.7,11.8,12.8,13.7,14.2,14.3,14.2,13.8,13.3,12.8,12.5,12.3,12.2,12,11.6,11.2,10.8,7,8.4,9.6,10.5,11.1,11.5,11.4,11.1,10.8,10.3,10.1,10,9.8,9.5,9.1,8.7,8.3,3.2,4.4,5.9,7.4,8.4,8.9,8.6,8.3,8,7.9,7.8,7.6,7.5,6.9,6.4,6.1,5.4,-0.9,0.3,2,3.6,5.1,6,5.7,5.5,5.2,5,5.1,5.3,4.8,4.2,3.6,3.2,2.1,-5.7,-3.6,-1.9,-0.2,1.3,2,2.5,2.6,2.3,2,1.9,1.9,1.7,1.4,0.8,-0.5,-1.9,-11.3,-8.8,-6,-3.9,-2.7,-1.9,-1.3,-1,-1.1,-1.2,-1.4,-1.7,-2.1,-2.3,-2.9,-4.7,-6.3,-16.9,-14.5,-11.8,-9.1,-6.7,-5.6,-4.8,-5,-5.2,-5.2,-5.1,-5.5,-5.9,-6.2,-8.1,-10,-11.3,-22.7,-20.3,-17.8,-15.1,-12.5,-10.2,-8.7,-9.3,-9.6,-9.7,-10.2,-10.2,-9.8,-11.1,-13.8,-15.9,-17.6,-29.8,-26.9,-23.7,-20.9,-18.2,-15.7,-15.1,-14.5,-14.1,-14.9,-15.8,-16.1,-15.9,-17.8,-19.9,-22.4,-25.2,-37.7,-35.2,-31.3,-26.9,-23.7,-22.4,-22,-21.4,-20.7,-21.2,-22,-22.6,-24,-26.2,-28.1,-29.7,-33.5,-46.4,-43.6,-40,-35.9,-31.6,-29.2,-28.9,-28.5,-29.1,-30,-30.2,-30,-32.5,-34.8,-36.9,-39.5,-42.8]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: '8f918a', wall: '52663c' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '52663c',
      toward: [0,1],
      w: 26,
      h: 10,
      wide: 84,
      high: 38,
      arch: 2.2,
      stain: '5f625c',
      ledges: 0.55,
      seed: 7,
      stream: { w: 20, color: '5a6e55', out: 26 }
    }
  ],
  bury: 1.28
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
