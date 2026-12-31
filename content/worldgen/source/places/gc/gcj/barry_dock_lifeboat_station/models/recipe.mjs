// Barry Dock Lifeboat Station: Barry Dock Lifeboat Station: a navy blue boarded shed with a pale metal gable roof and a navy crew bungalow under a brown tiled roof, white trim and a tall flagstaff with the RNLI flag.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barry_dock_lifeboat_station',
  title: 'Barry Dock Lifeboat Station',
  anchor: [-3.2619365,51.3932878],
  heading: -70.017,
  description: 'Barry Dock Lifeboat Station: a navy blue boarded shed with a pale metal gable roof and a navy crew bungalow under a brown tiled roof, white trim and a tall flagstaff with the RNLI flag.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[3.22,-2.15],[3.18,-3.33],[-2.59,-3.41],[-2.56,-2.23],[-5.57,-2.33],[-5.47,3.39],[5.67,3.5],[5.81,-2.1]] },
    { ring: [[-1.45,-13.34],[-9.34,-13.25],[-9.35,-5.11],[-1.57,-4.96]] }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: '2f3d55', trim: 'e6e6e0', roof: 'b9bcbd', roof2: '8a6a4e', base: '6f6d68', glass: '33424c', door: '24304a' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam', roof2: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      h: 3.4,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 1, h: 1.1, sillAt: 0.45 },
      faces: { "4": 'blank', "6": 'blank' },
      base: { h: 0.25, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, over: 0.35, dir: 0, gableColor: '2f3d55', verge: 'board' }
    },
    {
      of: 'plan:1',
      h: 2.8,
      floors: 1,
      y: 0.01,
      face: { style: 'cottage', bay: 2.6, w: 1.2, h: 1.2, sillAt: 0.35, frame: 'e6e6e0', trim: 'e6e6e0' },
      base: { h: 0.25, out: 0.05 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.45, slot: 'roof2', color: '8a6a4e' }
    }
  ],
  parts: [
    { t: 'door', edge: 4, u: 0.5, w: 4, h: 3, color: '24304a', surround: 'flat' },
    { t: 'door', edge: 6, u: 0.25, w: 1, h: 2.2 },
    { t: 'sign', edge: 6, u: 0.62, y: 2.2, h: 0.42, w: 2.6, text: 'RNLI\nLIFEBOATS', color: '1d3a6a', board: 'e6e6e0' },
    {
      t: 'rods',
      lines: [[[6.8,0,-5.5],[6.8,11.5,-5.5],0.09],[[6.8,8.6,-6.6],[6.8,8.6,-4.4],0.04]],
      color: 'e2e2dc',
      slot: 'paint'
    },
    { t: 'boxes', at: [[6.84,9.4,-4.55,0.04,1.2,1.9]], color: 'b8303a', slot: 'paint' },
    {
      t: 'boxes',
      at: [[6.87,9.9,-4.55,0.03,0.22,1.9],[6.87,9.4,-4.55,0.03,1.2,0.22]],
      color: 'e6e6e0',
      slot: 'paint',
      near: 1
    },
    { t: 'wall', path: [[8,-10],[8,-2.8]], h: 1.9, thick: 0.08, color: '3a3f44', near: 1 },
    { t: 'wall', path: [[8,0],[8,5]], h: 1.9, thick: 0.08, color: '3a3f44', near: 1 }
  ],
  bury: 1.36
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
