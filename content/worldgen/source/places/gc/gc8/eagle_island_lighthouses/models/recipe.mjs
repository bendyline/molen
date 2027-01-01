// Eagle Island lighthouses: The lighthouse station on Eagle Island off the Mullet peninsula: a short broad white tower with a red lantern at the western end of a compound of low white keepers’ houses and long stone walls on the crest of the rocky island.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'eagle_island_lighthouses',
  title: 'Eagle Island lighthouses',
  anchor: [-10.09287952,54.28370898],
  heading: 0,
  description: 'The lighthouse station on Eagle Island off the Mullet peninsula: a short broad white tower with a red lantern at the western end of a compound of low white keepers’ houses and long stone walls on the crest of the rocky island.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -7.7,
    z: -61.5,
    step: 6,
    nx: 21,
    h: [-26.3,-26,-25.1,-21.7,-18.9,-17.3,-14.9,-11.7,-10.1,-9.5,-9.3,-9.3,-8.3,-7.3,-6.3,-5.4,-5.4,-5.3,-4.8,-4.8,-5.3,-26.3,-26,-24.9,-20,-16.3,-15,-12.8,-9.6,-7.8,-6.9,-6.5,-6.1,-5.4,-4.6,-3.9,-3.3,-3.3,-3.2,-3,-3.2,-3.7,-23.9,-23.5,-22.3,-17.2,-13.5,-12.4,-10.4,-7.4,-5.5,-4.3,-3.7,-3.2,-2.6,-2.1,-1.6,-1.3,-1.3,-1.3,-1.4,-1.7,-2.2,-14.9,-14.1,-13.2,-11.7,-10.3,-9.2,-7.5,-4.9,-3.1,-1.7,-1.2,-1,-0.5,0.1,0.2,0.3,0.3,0.2,-0.2,-0.6,-1.1,-9.4,-8.1,-7.1,-7.3,-7.1,-6,-4.5,-2.4,-0.7,0.8,1.1,1.1,1.5,2,2,1.9,1.8,1.6,1,0.4,-0.2,-8.9,-7,-5.4,-4.6,-3.8,-2.7,-1.3,0.4,1.8,3,3.3,3.3,3.4,3.5,3.5,3.4,3.1,2.6,2.1,1.3,0.4,-8.1,-5.8,-3.6,-2.3,-1.1,0.1,1.4,2.9,4,4.9,4,2.5,2,1.7,1.3,0.8,0,-0.8,-1.6,-2.5,-3.6,-7,-4.4,-2,-0.4,1.1,2.6,4,5.2,6,6.6,3.5,-0.8,-2,-2.8,-4.1,-5.4,-6.7,-8,-9.1,-10.2,-11.3,-5.9,-3.2,-0.7,1.2,2.9,4.3,5.6,6.9,7.6,7.9,3.9,-1.5,-3,-4.1,-5.6,-7.2,-8.6,-10,-11.2,-12.4,-13.6,-4.8,-2.1,0.5,2.6,4.3,5.5,6.9,8.4,9,9.1,4.7,-1.2,-2.8,-3.9,-5.4,-6.9,-8.3,-9.7,-11,-12.2,-13.3,-3.7,-1,1.5,3.4,5.1,6.5,7.9,9.2,9.7,9.7,5.2,-0.7,-2.4,-3.6,-5.1,-6.5,-7.9,-9.3,-10.5,-11.7,-12.8,-2.6,0.1,2.5,4.2,5.8,7.4,8.8,9.9,10.3,10.3,5.8,-0.3,-2.1,-3.3,-4.7,-6.1,-7.5,-8.8,-10.1,-11.3,-12.4,-2,0.6,3.1,4.7,6.3,7.6,8.7,9.5,8.4,6.1,3,-0.3,-1.7,-3,-4.3,-5.7,-7,-8.3,-9.5,-10.7,-11.8,-1.6,1.1,3.6,5.2,6.6,7.7,8.5,9,6.5,2.1,0.4,-0.3,-1.4,-2.7,-4,-5.3,-6.5,-7.7,-8.9,-10.1,-11.3,-1.6,0.7,3,4.6,6.1,7.1,8,8.5,6.1,1.7,0.2,-0.3,-1.3,-2.4,-3.7,-4.9,-6.1,-7.3,-8.4,-9.6,-10.8,-1.9,0.2,2.3,3.8,5,5.4,5.9,6.6,4.7,1.1,0,-0.4,-1.3,-2.2,-3.5,-4.7,-5.8,-6.9,-7.9,-9.1,-10.3,-3,-0.8,1.1,2.4,2.5,0.2,-0.5,0.6,0.6,-0.2,-0.6,-0.7,-1.5,-2.3,-3.4,-4.6,-5.6,-6.6,-7.6,-8.7,-9.9,-4,-2,-0.2,0.9,0.4,-3.4,-4.8,-3.4,-2.4,-1.5,-1.2,-1.3,-1.9,-2.5,-3.5,-4.6,-5.5,-6.5,-7.4,-8.5,-9.6]
  }
};

const design = {
  tone: { wall: 'eeede6', wall2: '948d80', trim: 'e8e6de', roof: '6b6a68', base: '8d867a', glass: '39454d', door: '5a4a40' },
  mat: { wall: 'stucco', wall2: 'stone_drywall', trim: 'stucco', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[4.1,10.1],[8.9,18.3],[28.8,6.8],[23.9,-1.6]] },
      h: 5.4,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 0.85, h: 0.46, lights: [2,2], surround: 'none' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 17, over: 0.2 }
    },
    {
      of: { ring: [[22.9,22.6],[26.5,28.9],[38.4,21.9],[34.7,15.8]] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.85, h: 0.42, lights: [2,2], surround: 'none' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 18, over: 0.2 }
    },
    {
      of: { ring: [[68,-4.2],[71.7,2.8],[78.1,-0.6],[74.3,-7.5]] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.8, h: 0.4 },
      roof: { type: 'gable', pitch: 25, over: 0.15 }
    },
    {
      of: { circle: [15,24.6,2.6,12] },
      h: 2.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0.3],
      h: 8.2,
      r: 3.7,
      top: 3.1,
      curve: 0,
      color: 'f1f0e9',
      door: { deg: 90, w: 1, h: 2 },
      windows: { n: 2, deg: [0,270], from: 2.6, to: 5.6, w: 0.6, h: 0.9 },
      gallery: { out: 0.55, style: 'corbel', color: 'e4e2da', rail: 'iron' },
      lantern: { r: 1.8, h: 1.9, sill: 0.8, n: 12, color: 'a8382a', roof: 'a8382a', sillColor: 'a8382a', top: 'dome', rise: 1.3 }
    },
    {
      t: 'wall',
      path: [[0,-3.6],[22,-8],[46,-12],[68,-9],[100,-16]],
      h: 2.1,
      thick: 0.45,
      color: 'e4e2da',
      slot: 'trim'
    },
    {
      t: 'wall',
      path: [[-2,4.5],[2,14],[9,26],[22,31],[42,24],[68,6]],
      h: 1.5,
      thick: 0.45,
      color: '948d80',
      slot: 'wall2'
    },
    { t: 'chimneys', at: [[11,12,7.6,1.3,0.8,-30],[18,7.5,7.6,1.3,0.8,-30],[30,22,5.6,1.2,0.7,-30]], color: 'eeede6' },
    { t: 'turned', at: [104,-56], n: 10, slot: 'trim', color: 'd8d6ce', layers: [[0,1.6],[2.4,1.6],[2.6,0.1]] }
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
