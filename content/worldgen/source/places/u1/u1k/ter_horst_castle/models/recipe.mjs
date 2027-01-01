// Ter Horst Castle: Tall square moated manor house with a pale facade, a pediment on the entrance front, a steep hipped slate roof with tall chimneys and a small cupola on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ter_horst_castle',
  title: 'Ter Horst Castle',
  anchor: [6.0293422,52.1244355],
  heading: 71,
  description: 'Tall square moated manor house with a pale facade, a pediment on the entrance front, a steep hipped slate roof with tall chimneys and a small cupola on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[5.82,9.12],[5.93,3.14],[8.83,3.18],[8.99,-6.85],[4.93,-6.89],[4.95,-9.21],[-8.96,-9.34],[-9.08,9.02]] }
  ],
  parts: []
};

const design = {
  front: 6,
  tone: { wall: 'ddd5c0', roof: '50555e', trim: 'efeade', base: '9a8f80', glass: '303a42', door: '4a3a2c' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stone_limestone', base: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 12.4,
      floors: [4.4,4.4,3.4],
      face: { style: 'classical', bay: 3.2, w: 1.2, h: 0.6, surround: 'lintel', frame: 'f2efe6' },
      base: { h: 1.6, out: 0.16 },
      courses: [1],
      quoins: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 46, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'front',
      edge: 6,
      shape: 'triangle',
      w: 7.4,
      h: 2.8,
      thick: 0.6,
      out: 0.25,
      holes: [{"x":0,"y":0.8,"w":0.9,"h":0.9,"head":"round"}]
    },
    { t: 'door', edge: 6, y: 1.6, w: 1.8, h: 3, hood: 'pediment', steps: 7 },
    {
      t: 'cupola',
      at: [0,0],
      y: 19,
      r: 1.3,
      n: 8,
      drum: 2,
      rise: 1.4,
      shape: 'bell',
      columns: 8,
      color: 'e8e4da',
      dome: '50555e'
    },
    { t: 'finial', at: [0,22.3,0], h: 1.6, style: 'spire' },
    {
      t: 'chimneys',
      at: [[-3.4,-5.4,19.4,1.1,0.8],[3.4,-5.4,19.4,1.1,0.8],[-3.4,5.4,19.4,1.1,0.8],[3.4,5.4,19.4,1.1,0.8]]
    },
    { t: 'dormers', edge: 6, n: 3, w: 1, h: 1.1, in: 1, roof: 'hip' }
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
