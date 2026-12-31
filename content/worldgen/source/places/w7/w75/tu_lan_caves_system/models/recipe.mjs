// Tú Làn Caves System: Tu Lan: the mouth of Ken Cave, a dark arch over a blue green pool in grey karst.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tu_lan_caves_system',
  title: 'Tú Làn Caves System',
  anchor: [106.085317,17.772008],
  heading: 172,
  description: 'Tu Lan: the mouth of Ken Cave, a dark arch over a blue green pool in grey karst.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.8,
    z: -18.4,
    step: 6,
    nx: 11,
    h: [-10.9,-9.5,-8.5,-7.6,-6.9,-6.3,-5.8,-3.8,-0.8,2,4.4,-9,-7.7,-6.6,-5.5,-4.5,-3.6,-2.8,-0.1,3.1,6.3,8.4,-7,-5.8,-4.6,-3.4,-2.1,-0.9,0.3,3.6,7.1,10.6,12.4,-5.2,-3.8,-2.5,-1.2,0.4,2,3.5,7.3,11.1,14.7,16.6,-2.9,-1.6,-0.3,1.1,3.1,4.9,7.1,11.1,15.1,18.8,20.9,0,1.4,2.8,4.4,6.5,8.4,11,15.1,19.1,22.8,25.2,3,4.5,5.9,7.8,10.1,12.3,15.2,19.1,23.1,26.8,29.9,6.4,7.7,9.1,11.3,13.7,16.1,19.3,23.1,27,31,34.9,10.7,11.9,13,15.1,17.5,19.9,23.3,27.1,30.9,35.3,40,15,15.9,16.9,19,21.3,23.6,27.2,31,34.8,39.6,44.6,19.6,20.1,20.8,22.9,25,27.2,31,34.8,38.6,44,49.3,25.4,25.5,25.9,27.7,29.5,31.6,35.3,39,42.8,48.4,54]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'aea694', wall: '51643b' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '51643b',
      toward: [-0.53,-0.85],
      w: 14,
      h: 9.4,
      wide: 42,
      high: 22,
      arch: 1.9,
      stain: '6c685e',
      ledges: 0.45,
      seed: 27,
      stream: { w: 11, color: '4f8b87', out: 14 }
    }
  ],
  bury: 1.44
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
