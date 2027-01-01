// The Office That Became a Mosque: Cut Meutia Mosque in Menteng, Jakarta, once a Dutch architects' office: a square white building with pointed openings below, stepped red hipped roofs, a tall central lantern of windows and a slim white minaret with a brick-red stripe at the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cut_meutia_mosque',
  title: 'The Office That Became a Mosque',
  anchor: [106.83340987,-6.18730584],
  heading: 154.44003483,
  description: 'Cut Meutia Mosque in Menteng, Jakarta, once a Dutch architects\' office: a square white building with pointed openings below, stepped red hipped roofs, a tall central lantern of windows and a slim white minaret with a brick-red stripe at the street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[14.76,-12.22],[9.84,-12.27],[10.06,-14.8],[-2.03,-14.98],[-1.85,-12.59],[-10.75,-12.58],[-10.66,-7.93],[-14.64,-7.86],[-14.7,3.97],[-10.72,3.9],[-10.98,12],[-4.2,12.28],[-4.29,14.53],[7.39,14.85],[7.48,12.6],[14.4,12.62]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'e6e2d8', trim: 'd8d2c4', roof: '8e4636', base: '9c968a', glass: '2f3a40', door: '3a302a' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.5, h: 0.3, sillAt: 0.55, frame: 'b8b4a8' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [0.4,-0.2,22,22,0] },
      y: 6,
      h: 2.6,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.5, h: 0.42, sillAt: 0.5, frame: 'b8b4a8' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 1.4, top: 11.6 }
    },
    {
      of: { rect: [0.4,-0.2,11.5,11.5,0] },
      y: 10.6,
      h: 3.8,
      floors: 1,
      face: { style: 'georgian', bay: 2.3, w: 1.3, h: 0.6, frame: 'f0ece2', surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 1.3 }
    }
  ],
  parts: [
    { t: 'arcade', mass: 0, edge: 7, depth: 0.7, h: 5.6, bay: 3.9, w: 2.6, open: 4.6, head: 'pointed', thick: 0.4 },
    { t: 'door', mass: 0, edge: 7, w: 2.4, h: 4, head: 'pointed', color: '3f6a50' },
    { t: 'box', at: [-19,0,-6.4], size: [2.4,24,2.4], color: 'e6e2d8' },
    {
      t: 'boxes',
      at: [[-20.23,6,-6.4,0.06,16.5,0.9],[-17.77,6,-6.4,0.06,16.5,0.9],[-19,6,-7.63,0.9,16.5,0.06],[-19,6,-5.17,0.9,16.5,0.06]],
      color: 'a45a40'
    },
    { t: 'box', at: [-19,24,-6.4], size: [3.5,0.5,3.5], color: 'e6e2d8' },
    { t: 'box', at: [-19,24.5,-6.4], size: [1.6,1.4,1.6], color: 'e6e2d8' },
    { t: 'box', at: [-19,25.9,-6.4], size: [2.4,0.35,2.4], color: 'e6e2d8' },
    { t: 'finial', at: [-19,-6.4], y: 26.2, kind: 'crescent', h: 1.6, color: 'b0903c' }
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
