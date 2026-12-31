// St. John's Episcopal Church (Fayetteville, North Carolina): St. John’s Episcopal Church on Green Street, Fayetteville: a white stuccoed church with two square front towers, each crowned by a tall dark spire between four dark pinnacles, a battlemented wall between them and a pedimented centre bay with pointed arches over two doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_john_s_episcopal_church_fayetteville_north_carolina',
  title: 'St. John\'s Episcopal Church (Fayetteville, North Carolina)',
  anchor: [-78.8770665,35.05501881],
  heading: 105.9453959,
  description: 'St. John’s Episcopal Church on Green Street, Fayetteville: a white stuccoed church with two square front towers, each crowned by a tall dark spire between four dark pinnacles, a battlemented wall between them and a pedimented centre bay with pointed arches over two doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e3da', roof: '57585c', trim: 'efece4', base: 'a8a296', glass: '2c303a', door: '4a2a20' },
  mat: { wall: 'stucco', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.15,-0.3,13.6,23,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.4, h: 5, sillAt: 0.2, frame: 'd8d5cc', glass: '2c303a' },
      faces: { "0": 'blank' },
      base: { h: 0.6, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.4, gableColor: 'e6e3da' }
    },
    {
      of: { apse: [-0.15,-11.8,3.2,-90,3,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'd8d5cc', glass: '2c303a' },
      cornice: 'simple',
      roof: { type: 'cone', rise: 2.2 }
    },
    {
      of: { rect: [-4.9,11.3,4.3,4.3,0] },
      y: 0.02,
      h: 13,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [4.6,11.3,4.3,4.3,0] },
      y: 0.02,
      h: 13,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-0.15,11.8,5.2,2.2,0] },
      y: 0.04,
      h: 11,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.55, gap: 0.5, h: 0.6 } }
    },
    {
      of: { rect: [-0.15,13.4,6.4,1.6,0] },
      y: 0.06,
      h: 8.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.25, gableColor: 'e6e3da' }
    }
  ],
  parts: [
    { t: 'turned', at: [-4.9,11.3], layers: [[13.4,0.85],[15,0.612],[19.8,0.03]], color: '3a3a40', n: 6 },
    { t: 'finial', at: [-4.9,11.3], y: 19.7, h: 1.1, kind: 'cross', color: '2a2a2e' },
    {
      t: 'turned',
      at: [-6.65,9.55],
      layers: [[13.4,0.42],[14.325000000000001,0.3024],[17.1,0.03]],
      color: '3a3a40',
      n: 6
    },
    {
      t: 'turned',
      at: [-6.65,13.05],
      layers: [[13.4,0.42],[14.325000000000001,0.3024],[17.1,0.03]],
      color: '3a3a40',
      n: 6
    },
    {
      t: 'turned',
      at: [-3.1500000000000004,9.55],
      layers: [[13.4,0.42],[14.325000000000001,0.3024],[17.1,0.03]],
      color: '3a3a40',
      n: 6
    },
    {
      t: 'turned',
      at: [-3.1500000000000004,13.05],
      layers: [[13.4,0.42],[14.325000000000001,0.3024],[17.1,0.03]],
      color: '3a3a40',
      n: 6
    },
    { t: 'window', at: [-4.9,13.5], deg: 0, y: 3.4, w: 1.7, h: 3.6, head: 'pointed', frame: 'd8d5cc' },
    { t: 'rose', at: [-4.9,13.52], deg: 0, y: 10.6, r: 0.7, petals: 4 },
    { t: 'turned', at: [4.6,11.3], layers: [[13.4,0.85],[15,0.612],[19.8,0.03]], color: '3a3a40', n: 6 },
    { t: 'finial', at: [4.6,11.3], y: 19.7, h: 1.1, kind: 'cross', color: '2a2a2e' },
    {
      t: 'turned',
      at: [2.8499999999999996,9.55],
      layers: [[13.4,0.42],[14.325000000000001,0.3024],[17.1,0.03]],
      color: '3a3a40',
      n: 6
    },
    {
      t: 'turned',
      at: [2.8499999999999996,13.05],
      layers: [[13.4,0.42],[14.325000000000001,0.3024],[17.1,0.03]],
      color: '3a3a40',
      n: 6
    },
    {
      t: 'turned',
      at: [6.35,9.55],
      layers: [[13.4,0.42],[14.325000000000001,0.3024],[17.1,0.03]],
      color: '3a3a40',
      n: 6
    },
    {
      t: 'turned',
      at: [6.35,13.05],
      layers: [[13.4,0.42],[14.325000000000001,0.3024],[17.1,0.03]],
      color: '3a3a40',
      n: 6
    },
    { t: 'window', at: [4.6,13.5], deg: 0, y: 3.4, w: 1.7, h: 3.6, head: 'pointed', frame: 'd8d5cc' },
    { t: 'rose', at: [4.6,13.52], deg: 0, y: 10.6, r: 0.7, petals: 4 },
    { t: 'door', at: [-1.55,14.24], deg: 0, w: 1.75, h: 4.3, head: 'flat' },
    { t: 'window', at: [-1.55,14.22], deg: 0, y: 4.7, w: 1.75, h: 2.1, head: 'pointed', frame: '6a5a50' },
    { t: 'door', at: [1.25,14.24], deg: 0, w: 1.75, h: 4.3, head: 'flat' },
    { t: 'window', at: [1.25,14.22], deg: 0, y: 4.7, w: 1.75, h: 2.1, head: 'pointed', frame: '6a5a50' },
    { t: 'steps', at: [-0.15,15], deg: 0, w: 5.8, h: 0.6, n: 3, out: 0.4, color: 'b6b0a4' }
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
