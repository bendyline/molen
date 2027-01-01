// The Peerless Building: The Peerless Building: a red brick commercial block with wide dark steel-framed windows between brick piers and stepped gables with painted lettering at the street corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'peerless_building',
  title: 'The Peerless Building',
  anchor: [-119.79991395,36.74061424],
  heading: 48.991,
  description: 'The Peerless Building: a red brick commercial block with wide dark steel-framed windows between brick piers and stepped gables with painted lettering at the street corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-30.4,-22.68],[-29.97,22.41],[30.58,22.42],[30.31,-22.85]]}], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'a9604a', trim: 'd8ccb4', roof: '77736c', base: '8c5444', glass: '25302f', door: '222a28' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.8,
      floors: 1,
      face: { style: 'modern', bay: 5, w: 3.7, h: 0.72, sillAt: 0.08, lights: [4,3], frame: '27302e' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'corbel',
      corniceScale: 0.9,
      pilasters: { bay: 5, w: 0.7, d: 0.2, color: 'a9604a', caps: false, under: -0.4 },
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      u: 0.83,
      w: 16,
      h: 4,
      y: 6.9,
      shape: [[0,1],[0.14,1],[0.14,0.86],[0.85,0.45],[1,0.45]],
      thick: 0.5,
      color: 'a9604a',
      finial: false
    },
    { t: 'relief', mass: 0, edge: 0, u: 0.83, y: 7.5, w: 9, h: 1.2, d: 0.18, color: 'e6dfcf' },
    { t: 'relief', mass: 0, edge: 0, u: 0.83, y: 6.6, w: 5.4, h: 0.6, d: 0.34, color: 'd9cfba' },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      u: 0.12,
      w: 16,
      h: 4,
      y: 6.9,
      shape: [[0,1],[0.14,1],[0.14,0.86],[0.85,0.45],[1,0.45]],
      thick: 0.5,
      color: 'a9604a',
      finial: false
    },
    { t: 'relief', mass: 0, edge: 1, u: 0.12, y: 7.5, w: 9, h: 1.2, d: 0.18, color: 'e6dfcf' },
    { t: 'relief', mass: 0, edge: 1, u: 0.12, y: 6.6, w: 5.4, h: 0.6, d: 0.34, color: 'd9cfba' },
    { t: 'box', at: [-10,6.8,-6], size: [3.4,1.4,2.6], color: 'b6b4ae', slot: 'wall', deg: 0 },
    { t: 'box', at: [5,6.8,6], size: [3.4,1.4,2.6], color: 'b6b4ae', slot: 'wall', deg: 0 },
    { t: 'box', at: [18,6.8,-8], size: [3.4,1.4,2.6], color: 'b6b4ae', slot: 'wall', deg: 0 },
    { t: 'box', at: [-18,6.8,10], size: [3.4,1.4,2.6], color: 'b6b4ae', slot: 'wall', deg: 0 }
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
