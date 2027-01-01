// Elizabeth Harden Gilmore House: White Classical Revival house with a two-storey portico of four tall columns under a pediment, an upper balcony with a dark rail, a grey hip roof and a red chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'elizabeth_harden_gilmore_house',
  title: 'Elizabeth Harden Gilmore House',
  anchor: [-81.62709469,38.35085053],
  heading: 46.975,
  description: 'White Classical Revival house with a two-storey portico of four tall columns under a pediment, an upper balcony with a dark rail, a grey hip roof and a red chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e8e6de', trim: 'f6f4ee', roof: '55585e', base: '9a948a', glass: '3a4448', door: '7a9a80' },
  mat: { wall: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: { rect: [0.1,-1,20.4,13.6,0] },
      h: 8.4,
      floors: [4.3,4.1],
      face: { style: 'classical', bay: 3.4, w: 1.3, h: 0.6, sillAt: 0.2, frame: 'd8dcd8', trim: 'f4f2ec', surround: 'flat' },
      base: { h: 0.8, out: 0.12 },
      cornice: 'classical',
      dentils: true,
      roof: { type: 'hip', pitch: 34, over: 0.7 }
    }
  ],
  parts: [
    { t: 'portico', u: 0.56, w: 11.4, depth: 3.2, h: 8.2, n: 4, r: 0.45, order: 'doric', ped: 3, y: 0.2 },
    { t: 'balcony', u: 0.56, y: 4.3, w: 10.2, depth: 2.2, color: '33373a' },
    { t: 'door', u: 0.56, w: 1.6, h: 3, y: 0.8 },
    { t: 'window', u: 0.56, y: 10, w: 1.6, h: 0.9, head: 'round' },
    { t: 'chimneys', at: [[-7.5,-1,14.4,1,0.8]], color: '8e4436' }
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
