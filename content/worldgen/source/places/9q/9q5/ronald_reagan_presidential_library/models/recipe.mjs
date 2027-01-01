// Ronald Reagan Presidential Library: The Ronald Reagan Presidential Library above Simi Valley: low cream stucco wings with red tile roofs in Spanish mission style round an open courtyard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ronald_reagan_presidential_library',
  title: 'Ronald Reagan Presidential Library',
  anchor: [-118.8199152,34.25965638],
  heading: 86.424,
  description: 'The Ronald Reagan Presidential Library above Simi Valley: low cream stucco wings with red tile roofs in Spanish mission style round an open courtyard.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -68.9,
    z: -56.7,
    step: 6,
    nx: 25,
    h: [-8.2,-7.4,-6.7,-6.1,-5.5,-5,-4.8,-4.6,-4.3,-3.9,-3.5,-2.7,-1.9,-1,0.1,1.2,1.9,2.4,2.9,2.7,2.6,2.4,2.1,1.9,2,-7.6,-6.7,-5.8,-5.1,-4.5,-4,-3.7,-3.5,-3.2,-2.9,-2.6,-1.8,-1,0,1.2,2.3,2.9,3.4,3.8,3.6,3.3,3.1,2.7,2.4,2.5,-7,-6,-5.1,-4.3,-3.6,-3.1,-2.8,-2.6,-2.4,-2.2,-1.8,-1.1,-0.3,0.6,1.7,2.7,3.4,3.9,4.3,4.1,3.9,3.6,3.2,2.9,2.9,-6.4,-5.3,-4.3,-3.5,-2.7,-2.2,-2,-1.7,-1.6,-1.4,-1.1,-0.4,0.3,1.1,2,2.9,3.4,4,4.3,4.2,4,3.7,3.4,3.1,3.1,-6.1,-5.1,-4.1,-3.3,-2.4,-1.9,-1.6,-1.2,-1,-0.8,-0.5,0.1,0.8,1.5,2.2,3,3.5,4,4.3,4.2,4.2,3.9,3.6,3.3,3.2,-5.9,-4.9,-3.9,-3.2,-2.4,-1.8,-1.4,-1,-0.8,-0.5,-0.2,0.4,0.9,1.5,2,2.6,3.1,3.6,4,4,4.1,3.9,3.7,3.4,3.3,-5.7,-4.8,-3.8,-3.1,-2.3,-1.8,-1.3,-0.8,-0.5,-0.2,0.2,0.6,1,1.4,1.9,2.3,2.8,3.2,3.6,3.8,4,3.8,3.7,3.5,3.2,-5.7,-4.8,-4,-3.2,-2.5,-1.9,-1.4,-1,-0.6,-0.3,0.1,0.5,0.9,1.3,1.6,2,2.4,2.8,3.2,3.5,3.8,3.8,3.7,3.5,3.1,-5.7,-4.9,-4.1,-3.4,-2.7,-2.1,-1.6,-1.1,-0.8,-0.4,-0.1,0.3,0.6,0.9,1.2,1.6,1.9,2.3,2.6,2.9,3.2,3.2,3.2,3,2.7,-5.8,-5,-4.3,-3.6,-2.8,-2.3,-1.8,-1.3,-0.9,-0.6,-0.3,0.1,0.4,0.6,0.9,1.2,1.5,1.8,2.1,2.4,2.7,2.7,2.7,2.6,2.3,-5.9,-5.1,-4.4,-3.7,-3,-2.5,-2,-1.5,-1.2,-0.9,-0.6,-0.4,-0.1,0.1,0.3,0.6,0.9,1.2,1.5,1.7,2,2,2.1,2,1.8,-6,-5.2,-4.5,-3.8,-3.1,-2.6,-2.1,-1.7,-1.5,-1.2,-1,-0.8,-0.6,-0.5,-0.3,-0.1,0.2,0.5,0.7,1,1.2,1.2,1.2,1.1,0.9,-6.4,-5.6,-4.9,-4.2,-3.5,-3.1,-2.6,-2.2,-1.9,-1.7,-1.5,-1.3,-1.2,-1.1,-0.9,-0.7,-0.5,-0.3,-0.1,0.2,0.3,0.3,0.3,0.3,0.1,-6.7,-6,-5.4,-4.7,-4,-3.6,-3.1,-2.8,-2.5,-2.2,-2.1,-2,-1.8,-1.7,-1.6,-1.5,-1.2,-1,-0.8,-0.5,-0.4,-0.4,-0.4,-0.6,-0.7,-7.1,-6.5,-5.9,-5.2,-4.6,-4.1,-3.7,-3.3,-3.1,-2.8,-2.7,-2.6,-2.5,-2.4,-2.4,-2.2,-2,-1.8,-1.5,-1.2,-1.1,-1.1,-1.2,-1.3,-1.5,-7.6,-7,-6.5,-5.9,-5.4,-5,-4.5,-4.2,-3.9,-3.6,-3.5,-3.3,-3.2,-3.2,-3.1,-2.9,-2.7,-2.5,-2.2,-1.9,-1.8,-1.9,-1.9,-2.1,-2.4,-8.1,-7.6,-7.1,-6.6,-6.2,-5.8,-5.4,-5,-4.7,-4.5,-4.3,-4.2,-4,-4,-3.9,-3.7,-3.4,-3.2,-2.9,-2.7,-2.6,-2.6,-2.6,-2.8,-3,-8.7,-8.2,-7.8,-7.4,-6.9,-6.6,-6.2,-5.9,-5.6,-5.3,-5.2,-5,-4.8,-4.7,-4.6,-4.4,-4.1,-3.8,-3.6,-3.4,-3.3,-3.3,-3.3,-3.5,-3.6,-9.4,-8.9,-8.5,-8.1,-7.7,-7.3,-7,-6.7,-6.4,-6.2,-6,-5.8,-5.7,-5.6,-5.5,-5.2,-5,-4.7,-4.5,-4.2,-4.1,-4.1,-4.1,-4.1,-4.2,-10,-9.6,-9.2,-8.8,-8.4,-8.1,-7.7,-7.5,-7.3,-7,-6.9,-6.7,-6.6,-6.5,-6.3,-6.1,-5.9,-5.6,-5.4,-5.1,-5,-4.9,-4.8,-4.8,-4.8,-10.7,-10.3,-9.9,-9.6,-9.2,-8.9,-8.5,-8.3,-8.1,-7.9,-7.7,-7.6,-7.4,-7.3,-7.2,-7,-6.7,-6.5,-6.3,-6.1,-5.9,-5.7,-5.6,-5.5,-5.4]
  }
};

const design = {
  front: 3,
  tone: { wall: 'e6dcc6', trim: 'f0e9da', roof: 'a9523a', base: 'b9ab92', glass: '39464c', door: '5a3a26' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-33.25,-33.2,54.5,32,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.8, h: 0.55, surround: 'arch', glass: '39464c' },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.7 }
    },
    {
      of: { rect: [26.3,-45.9,65.4,12.200000000000003,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.8, h: 0.55, surround: 'arch', glass: '39464c' },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.7 }
    },
    {
      of: { rect: [48.5,-13.5,21,53,0] },
      h: 5.7,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.8, h: 0.55, surround: 'arch', glass: '39464c' },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.7 }
    },
    {
      of: { rect: [29.099999999999998,18.8,71,28.4,0] },
      h: 5.5,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.8, h: 0.55, surround: 'arch', glass: '39464c' },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.7 }
    },
    {
      of: { rect: [-20.4,13,29.2,62,0] },
      h: 5.9,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.8, h: 0.55, surround: 'arch', glass: '39464c' },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.7 }
    },
    {
      of: { rect: [-49,31.7,30,41.4,0] },
      h: 5.3,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.8, h: 0.55, surround: 'arch', glass: '39464c' },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.7 }
    },
    {
      of: { rect: [-24.05,47.8,20.300000000000004,9.600000000000001,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.8, h: 0.55, surround: 'arch', glass: '39464c' },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.7 }
    },
    {
      of: { rect: [-21,31,17,17,0] },
      y: 0.02,
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 2.4, h: 0.4, surround: 'arch', glass: '39464c', sillAt: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.8 }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 1, edges: [0], depth: 2.6, h: 3.8, bay: 3.6, r: 0.24, color: 'f0e9da', roofColor: 'a9523a' },
    { t: 'colonnade', mass: 3, edges: [2], depth: 2.6, h: 3.8, bay: 3.6, r: 0.24, color: 'f0e9da', roofColor: 'a9523a' },
    { t: 'arcade', mass: 2, edges: [3], depth: 2.6, h: 4, bay: 3.8, w: 2.8, roofColor: 'a9523a' },
    { t: 'front', mass: 7, edge: 0, w: 11, h: 3.6, shape: 'mission', thick: 0.6, out: 0.15, color: 'e6dcc6' },
    { t: 'door', mass: 7, edge: 0, w: 3.2, h: 4.6, head: 'round' },
    {
      t: 'portal',
      mass: 3,
      edge: 0,
      w: 8,
      h: 5,
      d: 2.4,
      doorW: 3.4,
      doorH: 4,
      head: 'round',
      rise: 1.6,
      roofColor: 'a9523a'
    },
    { t: 'chimneys', at: [[-40,-33,10,1.4,1.4],[-48,32,9.6,1.4,1.4],[48,-20,10,1.4,1.4]], color: 'e6dcc6', near: 1 }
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
