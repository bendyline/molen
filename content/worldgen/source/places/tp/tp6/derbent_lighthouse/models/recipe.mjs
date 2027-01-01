// Derbent Lighthouse: Derbent Lighthouse: a slim white tower with three small blue-framed windows one above another, a railed round gallery and a white lantern drum with a dark red domed cap, standing by the old stone fortress wall above the town.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'derbent_lighthouse',
  title: 'Derbent Lighthouse',
  anchor: [48.2959979,42.06134],
  heading: 45,
  description: 'Derbent Lighthouse: a slim white tower with three small blue-framed windows one above another, a railed round gallery and a white lantern drum with a dark red domed cap, standing by the old stone fortress wall above the town.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -13.8,
    z: -15,
    step: 6,
    nx: 7,
    h: [-1.5,-1.5,-1.5,-1.5,-1.7,-2.1,-2.4,-0.9,-0.9,-0.9,-1,-1.2,-1.5,-2,-0.3,-0.3,-0.3,-0.3,-0.5,-0.9,-1.5,0.1,0.3,0.3,0.3,0.2,-0.3,-0.9,0.4,0.6,0.9,0.7,0.5,0.2,-0.4,0.6,0.9,1.1,1,0.7,0.4,-0.2,0.9,1.1,1.1,1.1,1,0.4,-0.2,1.1,1.1,1.1,1,0.7,0.4,-0.2,1.1,1.1,1,0.7,0.5,0.2,-0.2]
  }
};

const design = {
  tone: { wall: 'e8e6df', trim: 'e4e2da', roof: '96403a', base: 'a8977a', glass: '35485a', door: '4a5f74' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'metal_painted', base: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-9.4,22.3],[0,4.1],[5.2,6.8],[-5,26.7]] },
      h: 3.2,
      floors: 1,
      color: 'c7a878',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.3, color: '96403a' }
    },
    {
      of: { ring: [[3,0.2],[7.9,-10.6],[12.7,-8.2],[7.7,2.4]] },
      h: 3,
      floors: 1,
      color: 'b59f78',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 13.6,
      r: 2.7,
      top: 2.1,
      n: 8,
      curve: 0,
      color: 'eae8e1',
      door: { deg: 0, w: 1, h: 2.1 },
      windows: { n: 3, deg: 0, from: 4.6, to: 11, w: 0.65, h: 1.15, frame: '5b7896' },
      gallery: { out: 0.7, style: 'corbel', color: '6c706f', deck: 'e4e2da' },
      watch: { r: 1.55, h: 2.2, out: 0, color: 'eae8e1' },
      lantern: {
        r: 1.45,
        h: 1.3,
        sill: 0.3,
        n: 8,
        color: 'e4e2da',
        sillColor: 'e4e2da',
        roof: '96403a',
        top: 'dome',
        rise: 1,
        ball: 0.3,
        vane: true
      }
    },
    {
      t: 'turned',
      at: [0,0],
      n: 8,
      slot: 'trim',
      color: 'd8d6cf',
      layers: [[10,2.25],[10.02,2.45],[10.18,2.45],[10.2,2.25]]
    }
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
