// Marquette Castle: Two-storey brick country house with tall white sash windows, a slate hip roof and an octagonal brick tower with an onion cap rising behind the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'marquette_castle',
  title: 'Marquette Castle',
  anchor: [4.6678738,52.5209669],
  heading: 111,
  description: 'Two-storey brick country house with tall white sash windows, a slate hip roof and an octagonal brick tower with an onion cap rising behind the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[10.74,-19.6],[10.15,-8.47],[6.51,-8.83],[6.47,-8.42],[-9.88,-8.95],[-9.85,-9.36],[-11.46,-9.51],[-11.56,-7.73],[-16.51,-7.97],[-16.79,4.99],[-10.52,5.11],[-10.64,6.32],[-6.72,6.37],[-6.78,7.76],[-5.8,7.77],[-6.05,11.17],[-9.16,11.19],[-9.56,18.75],[14.79,19.32],[15.96,-1.95],[16.61,-19.52]]
    }
  ],
  parts: []
};

const design = {
  front: 18,
  ground: false,
  tone: { wall: '8a5540', trim: 'ece8dc', roof: '50545a', base: '6d5246', glass: '2e3640', door: '2f3a30' },
  mat: { wall: 'brick', roof: 'slate', base: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: [4.6,4],
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.3,
        h: 0.66,
        trim: 'ece8dc',
        frame: 'ece8dc',
        shutters: { color: '24272b', kind: 'louvre' }
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'ece8dc',
      roof: { type: 'hip', pitch: 42, over: 0.4, top: 5 }
    },
    {
      of: { circle: [4,-1,2.7,8,22.5] },
      y: 8,
      h: 11,
      floors: [8,3],
      face: { style: 'arched', bay: 3, w: 0.8, rows: { "0": 'blank' }, shutters: { color: '24272b', kind: 'louvre' } },
      base: false,
      courses: [1],
      cornice: 'simple',
      corniceColor: 'ece8dc',
      roof: { type: 'onion', rise: 4.2, color: '50545a', finial: 'spire' }
    }
  ],
  parts: [
    { t: 'door', edge: 18, x: 7, w: 1.8, h: 3, head: 'round' },
    { t: 'portal', edge: 18, x: 7, w: 4.2, h: 4.2, d: 0.6, doorW: 2, doorH: 3, rise: 0.8 },
    { t: 'chimneys', at: [[9,-10,15.4,0.9,0.9],[9,10,15.4,0.9,0.9],[-9,0,15,0.9,0.9]], color: '8a5540' }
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
