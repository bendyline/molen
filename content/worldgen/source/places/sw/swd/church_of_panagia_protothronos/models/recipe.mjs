// Church of Panagia Protothronos: Panagia Protothronos in Halki on Naxos: a low whitewashed church with a gabled west front carrying a three-arched bellcote, small flat-roofed bays, a low tile-capped dome and apses at the east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_panagia_protothronos',
  title: 'Church of Panagia Protothronos',
  anchor: [25.48290946,37.06294105],
  heading: 82.23483398,
  description: 'Panagia Protothronos in Halki on Naxos: a low whitewashed church with a gabled west front carrying a three-arched bellcote, small flat-roofed bays, a low tile-capped dome and apses at the east end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'f4f2ec', trim: 'ffffff', roof: 'ded8cc', base: 'e2ddd0', glass: '2c2622', door: '5a2c1c' },
  mat: { wall: 'plaster_lime', roof: 'plaster_lime', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0.1,3.4,11.6,17,0] },
      h: 5.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 17, dir: 90, over: 0.1, gableColor: 'f4f2ec' }
    },
    {
      of: { rect: [-0.2,-8,11.6,5.6,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: { apse: [0.3,-10.6,2.2,180,10,0.6] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'saucer', rise: 0.9 },
      y: 0.02
    },
    {
      of: { rect: [-3.6,-3.5,4.6,6,0] },
      h: 6.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: [[0,1],[0.34,1],[0.36,0.56],[0.5,0.46],[1,0.08]],
      w: 11.6,
      h: 5.4,
      thick: 0.6,
      out: 0.05,
      color: 'f4f2ec',
      finial: 'cross',
      finialH: 1.2,
      holes: [
        { x: 0, y: 3.3, w: 0.9, h: 1.7, head: 'round' },
        { x: -1.35, y: 3.1, w: 0.8, h: 1.4, head: 'round' },
        { x: 1.35, y: 3.1, w: 0.8, h: 1.4, head: 'round' }
      ]
    },
    { t: 'door', mass: 0, edge: 0, w: 1.3, h: 2.8, color: '3a2016', surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, y: 3.5, w: 0.8, h: 0.9, head: 'flat' },
    { t: 'window', mass: 0, edge: 0, x: 2.2, y: 2.6, w: 0.5, h: 0.7, head: 'round' },
    { t: 'door', mass: 0, edge: 1, u: 0.7, w: 1, h: 2.3 },
    {
      t: 'dome',
      at: [0.1,-3.5],
      y: 5.4,
      r: 2.7,
      drum: 2,
      rise: 1.7,
      n: 8,
      wins: 4,
      dome: 'c2764a',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1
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
