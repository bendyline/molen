// Kuwana Castle: The Banryu turret of Kuwana Castle, rebuilt in 2003 at the river mouth where the castle guarded the crossing of the Tokaido road: two white plastered storeys over bands of dark boards, under gray tiled roofs with raised corners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kuwana_castle',
  title: 'Kuwana Castle',
  anchor: [136.6975406,35.067882],
  heading: -0.583991,
  description: 'The Banryu turret of Kuwana Castle, rebuilt in 2003 at the river mouth where the castle guarded the crossing of the Tokaido road: two white plastered storeys over bands of dark boards, under gray tiled roofs with raised corners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.19,4.82],[6.15,4.88],[6.19,-4.82],[-6.35,-4.73]]}], parts: [] };

const design = {
  front: 0,
  deg: 0,
  bury: 1.5,
  tone: { wall: 'f2f2ee', trim: 'f4f4f0', roof: '6d7276', base: '8f8a7e', glass: '3a2f28', door: 'c9cac6', wall2: '4f3a2c' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_granite', wall2: 'wood_vertical' },
  masses: [
    {
      of: 'plan',
      h: 0.7,
      floors: 1,
      slot: 'base',
      grow: 0.35,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: '9b968a' }
    },
    {
      of: 'plan',
      y: 0.7,
      h: 1.35,
      floors: 1,
      slot: 'wall2',
      grow: 0.1,
      face: 'blank',
      cornice: 'none',
      pilasters: { bay: 0.95, w: 0.12, d: 0.06, caps: false, under: 0.06, color: '33251c' },
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      y: 0.7,
      h: 4.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flared', rise: 3.2, top: 1.3, over: 1.3, lift: 0.22, trim: 'f4f4f0' }
    },
    {
      of: { rect: [0,0.05,9.3,6.8,0] },
      y: 5.6,
      h: 1.55,
      floors: 1,
      slot: 'wall2',
      grow: 0.1,
      face: 'blank',
      cornice: 'none',
      pilasters: { bay: 0.95, w: 0.12, d: 0.06, caps: false, under: 0.06, color: '33251c' },
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,0.05,9.3,6.8,0] },
      y: 5.6,
      h: 4.1,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: {
        type: 'irimoya',
        rise: 3.5,
        over: 1.3,
        lift: 0.25,
        gablet: 0.66,
        trim: 'f4f4f0',
        gableColor: 'f2f2ee',
        crest: '5a5f63'
      }
    }
  ],
  parts: [
    { t: 'relief', near: 1, mass: 4, edge: 0, u: 0.25, y: 1.7, w: 0.8, h: 1.1, d: 0.05, slot: 'glass', color: '3a2f28' },
    { t: 'relief', near: 1, mass: 4, edge: 0, u: 0.75, y: 1.7, w: 0.8, h: 1.1, d: 0.05, slot: 'glass', color: '3a2f28' },
    { t: 'relief', near: 1, mass: 4, edge: 2, u: 0.25, y: 1.7, w: 0.8, h: 1.1, d: 0.05, slot: 'glass', color: '3a2f28' },
    { t: 'relief', near: 1, mass: 4, edge: 2, u: 0.75, y: 1.7, w: 0.8, h: 1.1, d: 0.05, slot: 'glass', color: '3a2f28' },
    { t: 'relief', near: 1, mass: 4, edge: 1, y: 1.7, w: 0.8, h: 1.1, d: 0.05, slot: 'glass', color: '3a2f28' },
    { t: 'relief', near: 1, mass: 4, edge: 3, y: 1.7, w: 0.8, h: 1.1, d: 0.05, slot: 'glass', color: '3a2f28' },
    { t: 'relief', near: 1, mass: 2, edge: 0, x: 2.4, y: 0.1, w: 1.5, h: 2.2, d: 0.22, slot: 'door', color: 'c9cac6' },
    { t: 'relief', near: 1, mass: 2, edge: 1, y: 0.1, w: 1.5, h: 2.2, d: 0.22, slot: 'door', color: 'c9cac6' },
    {
      t: 'turned',
      near: 1,
      at: [-3.35,0.05],
      slot: 'roof',
      color: '5a5f63',
      n: 6,
      layers: [[13,0.22],[13.5,0.3],[13.9,0.16],[14.3,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.35,0.05],
      slot: 'roof',
      color: '5a5f63',
      n: 6,
      layers: [[13,0.22],[13.5,0.3],[13.9,0.16],[14.3,0.04]]
    },
    {
      t: 'rods',
      near: 2,
      slot: 'wall2',
      color: '2f2620',
      lines: [
        [[-13,1.5,8.4],[2.5,1.5,8.4],0.07],
        [[-13,0.5,8.4],[2.5,0.5,8.4],0.07],
        [[-13,-0.6,8.4],[-13,1.75,8.4],0.1],
        [[-12.38,-0.6,8.4],[-12.38,1.75,8.4],0.1],
        [[-11.76,-0.6,8.4],[-11.76,1.75,8.4],0.1],
        [[-11.14,-0.6,8.4],[-11.14,1.75,8.4],0.1],
        [[-10.52,-0.6,8.4],[-10.52,1.75,8.4],0.1],
        [[-9.9,-0.6,8.4],[-9.9,1.75,8.4],0.1],
        [[-9.280000000000001,-0.6,8.4],[-9.280000000000001,1.75,8.4],0.1],
        [[-8.66,-0.6,8.4],[-8.66,1.75,8.4],0.1],
        [[-8.04,-0.6,8.4],[-8.04,1.75,8.4],0.1],
        [[-7.42,-0.6,8.4],[-7.42,1.75,8.4],0.1],
        [[-6.8,-0.6,8.4],[-6.8,1.75,8.4],0.1],
        [[-6.18,-0.6,8.4],[-6.18,1.75,8.4],0.1],
        [[-5.5600000000000005,-0.6,8.4],[-5.5600000000000005,1.75,8.4],0.1],
        [[-4.9399999999999995,-0.6,8.4],[-4.9399999999999995,1.75,8.4],0.1],
        [[-4.32,-0.6,8.4],[-4.32,1.75,8.4],0.1],
        [[-3.6999999999999993,-0.6,8.4],[-3.6999999999999993,1.75,8.4],0.1],
        [[-3.08,-0.6,8.4],[-3.08,1.75,8.4],0.1],
        [[-2.460000000000001,-0.6,8.4],[-2.460000000000001,1.75,8.4],0.1],
        [[-1.8399999999999999,-0.6,8.4],[-1.8399999999999999,1.75,8.4],0.1],
        [[-1.2200000000000006,-0.6,8.4],[-1.2200000000000006,1.75,8.4],0.1],
        [[-0.5999999999999996,-0.6,8.4],[-0.5999999999999996,1.75,8.4],0.1],
        [[0.019999999999999574,-0.6,8.4],[0.019999999999999574,1.75,8.4],0.1],
        [[0.6400000000000006,-0.6,8.4],[0.6400000000000006,1.75,8.4],0.1],
        [[1.2599999999999998,-0.6,8.4],[1.2599999999999998,1.75,8.4],0.1],
        [[1.879999999999999,-0.6,8.4],[1.879999999999999,1.75,8.4],0.1],
        [[2.5,-0.6,8.4],[2.5,1.75,8.4],0.1]
      ]
    }
  ],
  eastern: 'jp'
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
