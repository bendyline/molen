// Presidential Palace, Naypyidaw: The palace compound in Naypyidaw as connected ranges of three storeys with red tiled hip roofs, following the mapped fingers and the curved bay.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'presidential_palace_naypyidaw',
  title: 'Presidential Palace, Naypyidaw',
  anchor: [96.11832474,19.76768415],
  heading: -18.435,
  description: 'The palace compound in Naypyidaw as connected ranges of three storeys with red tiled hip roofs, following the mapped fingers and the curved bay.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -112.3,
    z: -92.9,
    step: 10,
    nx: 24,
    h: [-3,-3,-3.5,-4.3,-5.4,-6.7,-7.5,-8.2,-8.9,-9.6,-9.8,-10,-10.2,-10.6,-10.6,-10.6,-10.7,-10.7,-10.3,-9.9,-9.6,-9.5,-9.1,-9.5,-3,-3,-3.4,-4,-5.2,-6.3,-6.8,-7.6,-8.4,-9,-9.2,-9.3,-9.3,-9.5,-9.9,-9.8,-9.6,-9.5,-9.4,-9.3,-9,-9.1,-9,-9.3,-3,-3.1,-3.2,-3.8,-4.8,-5.6,-5.9,-6.6,-7.5,-7.9,-8.1,-8.2,-8.2,-8.1,-8.2,-8.2,-8.2,-8.3,-8.3,-8.4,-8.5,-8.7,-8.8,-9,-2.9,-3,-3,-3.4,-4.1,-4.9,-5.4,-5.9,-6.6,-6.4,-6.4,-6.5,-6.4,-6.3,-6.3,-6.4,-6.6,-6.9,-7.1,-7.4,-7.9,-8.2,-8.3,-8.5,-3.1,-3,-3,-3.2,-3.7,-4.4,-5,-5.2,-5.4,-5.2,-5,-4.9,-4.4,-4,-4,-4.2,-4.9,-5.6,-5.6,-5.7,-6.3,-6.8,-7.5,-7.9,-3.6,-3.5,-3.3,-3.1,-3.3,-4,-4.4,-4.6,-4.3,-4,-3.8,-3.7,-3,-2.3,-2.1,-2,-3.2,-4,-4.2,-4.4,-4.8,-5.4,-6.2,-6.8,-4,-3.9,-3.8,-3.6,-3.5,-3.7,-3.8,-4,-3.2,-2.7,-2.6,-2.4,-1.7,-1.1,-0.9,-1.2,-2.1,-2.8,-3,-3.4,-3.7,-4.3,-5,-5.6,-4,-4,-4,-3.9,-3.4,-3.1,-2.9,-2.7,-2.2,-1.6,-1.4,-1.1,-0.7,-0.4,-0.1,-0.4,-1.2,-2.3,-3,-3,-3,-3,-3.6,-4.4,-4,-4,-4,-3.7,-3.2,-2.7,-2.1,-1.6,-1.3,-1,-0.6,-0.4,0,0,-0.1,-0.9,-1.7,-2.5,-3.1,-3,-3,-3,-3.4,-3.9,-4.1,-4,-4,-3.6,-3.1,-2.5,-2,-1.5,-1,-0.4,0,-0.1,-0.2,-0.6,-1,-1.7,-2.5,-3.4,-3.6,-3.4,-3.4,-3.2,-3.9,-4.7,-4.2,-4,-3.9,-3.4,-2.9,-2.3,-1.8,-1.3,-0.8,-0.2,-0.2,-0.3,-0.9,-1.7,-2.4,-3.1,-3.8,-4.5,-4.2,-3.9,-4.2,-4.3,-4.8,-5.4,-4.6,-4.1,-3.8,-3.4,-2.8,-2.1,-1.9,-1.6,-1.2,-0.5,-0.6,-0.9,-2.1,-3.1,-3.8,-4.5,-5.2,-5.7,-5.7,-5.5,-5.4,-5.5,-5.7,-6.1,-5.1,-4.4,-3.9,-3.8,-3.4,-2.9,-2.4,-2.1,-1.9,-1.6,-1.8,-2.3,-3.4,-4.5,-5.2,-5.7,-6.2,-6.7,-7.1,-7,-6.6,-6.4,-6.4,-6.9,-5.7,-5.3,-5,-4.6,-4.3,-3.7,-3,-2.6,-2.5,-2.6,-3,-3.6,-4.5,-5.4,-6.2,-6.7,-7.1,-7.4,-7.8,-7.6,-7.4,-7.3,-7.3,-8.1,-6.8,-6.4,-6,-5.7,-5.3,-4.6,-3.8,-3.3,-3,-3.3,-3.6,-4.5,-5.4,-6.2,-7.1,-7.4,-7.7,-7.9,-8.1,-8.1,-8.2,-8.3,-8.7,-9.4,-7.9,-7.5,-7.1,-6.6,-6.2,-5.5,-4.7,-4,-3.6,-4,-4.5,-5.3,-6.1,-6.7,-7.3,-7.9,-8.1,-8.1,-8.3,-8.6,-9.1,-9.4,-10.1,-10.8,-8.5,-8.3,-8,-7.2,-6.5,-5.8,-5.2,-4.6,-4.3,-4.7,-5.4,-6.3,-6.7,-7.1,-7.5,-8.1,-8.1,-8.1,-8.8,-9.3,-10.1,-10.8,-11.5,-12,-9,-8.8,-8.3,-7.6,-6.9,-6.2,-5.8,-5.4,-5.3,-5.4,-6.3,-7.1,-7.5,-7.8,-7.9,-8.2,-8.3,-8.5,-9.4,-10.2,-11.1,-12,-12.9,-13.2,-9.2,-9.3,-8.7,-8,-7.3,-6.6,-6.4,-6.3,-6.1,-6.2,-7.2,-8,-8.5,-8.5,-8.2,-8.7,-9.3,-9.7,-10.2,-11.1,-12,-13.2,-14.3,-14.7]
  }
};

const design = {
  tone: { wall: 'e8d9b4', trim: 'f6efdc', base: 'c4b492', roof: 'a84d38', glass: '37444c', door: '6a4a2a' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[12.51,-4.11],[-16.4,-62.34],[-45.51,-47.89],[-16.6,10.34]] },
      h: 13,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 27, over: 1.2 }
    },
    {
      of: { ring: [[66.43,-33.1],[38.27,-87.21],[10.77,-72.9],[38.93,-18.79]] },
      h: 14,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 27, over: 1.2 }
    },
    {
      of: { ring: [[110.07,-25.99],[96.68,-51.71],[66.53,-36.01],[79.92,-10.29]] },
      h: 12,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 27, over: 1.2 }
    },
    {
      of: { ring: [[105.71,35.34],[78.93,-16.1],[47.89,0.06],[74.67,51.5]] },
      h: 14,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 27, over: 1.2 }
    },
    {
      of: { ring: [[50.42,64.58],[18.91,7.73],[-10.82,24.22],[20.69,81.07]] },
      h: 13,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 27, over: 1.2 }
    },
    {
      of: { ring: [[-17.09,69.55],[-33.45,35.25],[-56.91,46.45],[-40.55,80.75]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 27, over: 1.2 }
    },
    {
      of: { ring: [[-47.23,22.97],[-67.4,-18.37],[-90.77,-6.97],[-70.6,34.37]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 27, over: 1.2 }
    },
    {
      of: { ring: [[-69.72,61.55],[-81.12,38.18],[-106.28,50.45],[-94.88,73.82]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 27, over: 1.2 }
    },
    {
      of: { ring: [[39.21,-17.89],[12.02,-5.21],[18.79,9.29],[45.98,-3.39]] },
      h: 17,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 27, over: 1.2 },
      y: 0
    },
    {
      of: { ring: [[16.09,-7.66],[-32.85,15.16],[-26.09,29.66],[22.85,6.84]] },
      h: 17,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 27, over: 1.2 }
    },
    {
      of: { ring: [[-34.83,21.2],[-71.08,38.11],[-65.17,50.8],[-28.92,33.89]] },
      h: 10,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 27, over: 1.2 }
    },
    {
      of: { circle: [-37.5,-57,8.5,16] },
      h: 13,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      base: { h: 1.4, out: 0.3 },
      cornice: 'classical',
      roof: { type: 'cone', rise: 4.5, over: 1 }
    },
    {
      of: { ring: [[16.11,-8.7],[0.7,-1.51],[7.89,13.9],[23.3,6.71]] },
      y: 17,
      h: 5,
      floors: 1,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.52, sillAt: 0.24, surround: 'flat', trim: 'f6efdc', glass: '37444c' },
      cornice: 'classical',
      roof: { type: 'flared', pitch: 36, over: 2 }
    }
  ],
  parts: [{"t":"finial","at":[12,2.6],"y":27.5,"h":4,"kind":"spire","color":"d9a93e"}],
  bury: 1.36
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
